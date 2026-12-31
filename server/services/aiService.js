/**
 * Pluggable multimodal AI service for understanding citizen civic complaints.
 *
 * Default provider is Google Gemini (gemini-3.5-flash-lite) when GEMINI_API_KEY
 * is set, with OpenAI Vision kept as an optional fallback provider via
 * AI_PROVIDER=openai and OPENAI_API_KEY.
 *
 * All functions degrade gracefully: if no API key is set or a remote call
 * fails, they return a low-confidence fallback result instead of throwing, so
 * complaint submission never hard-fails because of AI downtime.
 */

const { CATEGORIES, CATEGORY_DEPARTMENT_MAP, PRIORITY } = require('../config/constants');

const VALID_PRIORITIES = Object.values(PRIORITY);
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

const FALLBACK_RESULT = {
  category: 'Other',
  confidence: 0,
  suggestedTitle: '',
  suggestedDescription: '',
  suggestedPriority: 'Medium',
  summary: '',
  department: CATEGORY_DEPARTMENT_MAP.Other,
  reasoning: '',
  isAiGenerated: false,
};

function buildAnalysisPrompt({ title = '', description = '', hasImage = false }) {
  const contextLines = [];
  if (title.trim()) contextLines.push(`Citizen-provided title: "${title.trim()}"`);
  if (description.trim()) contextLines.push(`Citizen-provided description: "${description.trim()}"`);
  if (hasImage) contextLines.push('A photo of the civic issue is attached.');

  const contextBlock =
    contextLines.length > 0
      ? contextLines.join('\n')
      : 'No text provided; rely strictly on the attached photo.';

  return `You are an AI intake assistant for CivicFix, a municipal civic issue reporting platform.
Your job is to carefully understand the citizen's problem from the attached photo and/or text description and return structured triage data.

Available categories (choose EXACTLY one):
${CATEGORIES.join(', ')}

Priority rules:
- Critical: immediate danger to life, exposed live electrical wires, major flooding, collapsed road/sinkhole, fallen tree blocking major road, broken traffic signal at busy intersection.
- High: serious safety hazard, large pothole, burst water pipe/major leakage, dark streetlight in unsafe area, severe drainage overflow.
- Medium: standard repair or cleanliness issue causing inconvenience (moderate garbage pile, small leak, minor pothole, non-urgent illegal construction).
- Low: minor cosmetic or non-urgent complaint.

Input from citizen:
${contextBlock}

Respond ONLY with strict valid JSON (no markdown fences, no commentary) in this exact shape:
{
  "category": "<exact match from available categories>",
  "confidence": <number between 0 and 1>,
  "suggestedTitle": "<clear concise title, max 70 chars>",
  "suggestedDescription": "<clear 1-2 sentence problem description for municipal officers>",
  "suggestedPriority": "<Low|Medium|High|Critical>",
  "summary": "<1 short sentence explaining in plain language what the citizen's problem is>",
  "reasoning": "<short 1-sentence reason for the category and priority choice>"
}`;
}

function normalizeParsedResult(parsed = {}) {
  const category = CATEGORIES.includes(parsed.category) ? parsed.category : 'Other';
  const rawConfidence = Number(parsed.confidence);
  const confidence = Number.isFinite(rawConfidence)
    ? Math.max(0, Math.min(1, Math.round(rawConfidence * 100) / 100))
    : 0;
  const suggestedPriority = VALID_PRIORITIES.includes(parsed.suggestedPriority)
    ? parsed.suggestedPriority
    : 'Medium';

  return {
    category,
    confidence,
    suggestedTitle: typeof parsed.suggestedTitle === 'string' ? parsed.suggestedTitle.trim() : '',
    suggestedDescription:
      typeof parsed.suggestedDescription === 'string' ? parsed.suggestedDescription.trim() : '',
    suggestedPriority,
    summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
    department: CATEGORY_DEPARTMENT_MAP[category] || CATEGORY_DEPARTMENT_MAP.Other,
    reasoning: typeof parsed.reasoning === 'string' ? parsed.reasoning.trim() : '',
    isAiGenerated: true,
  };
}

function parseJsonResponse(rawText = '{}') {
  const cleaned = String(rawText).replace(/```json|```/gi, '').trim();
  const parsed = JSON.parse(cleaned);
  return normalizeParsedResult(parsed);
}

async function fetchImageAsBase64(imageUrl) {
  const res = await fetch(imageUrl);
  if (!res.ok) {
    throw new Error(`Could not fetch complaint image (${res.status})`);
  }
  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const mimeType = contentType.split(';')[0].trim() || 'image/jpeg';
  const arrayBuffer = await res.arrayBuffer();
  return {
    mimeType,
    data: Buffer.from(arrayBuffer).toString('base64'),
  };
}

async function callGemini({ imageUrl, imageBuffer, mimeType, title = '', description = '' }) {
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const apiKey = process.env.GEMINI_API_KEY;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  let inlineData = null;
  if (imageBuffer && imageBuffer.length > 0) {
    inlineData = {
      mimeType: mimeType || 'image/jpeg',
      data: imageBuffer.toString('base64'),
    };
  } else if (imageUrl) {
    inlineData = await fetchImageAsBase64(imageUrl);
  }

  const prompt = buildAnalysisPrompt({ title, description, hasImage: Boolean(inlineData) });
  const parts = [{ text: prompt }];
  if (inlineData) {
    parts.push({ inlineData });
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 240)}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '{}';
  return parseJsonResponse(raw);
}

async function callOpenAIVision({ imageUrl, title = '', description = '' }) {
  const prompt = buildAnalysisPrompt({ title, description, hasImage: Boolean(imageUrl) });
  const content = [{ type: 'text', text: prompt }];
  if (imageUrl) {
    content.push({ type: 'image_url', image_url: { url: imageUrl } });
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 400,
      messages: [{ role: 'user', content }],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content?.trim() || '{}';
  return parseJsonResponse(raw);
}

function getActiveProvider() {
  const configured = (process.env.AI_PROVIDER || '').toLowerCase().trim();
  if (configured === 'gemini' && process.env.GEMINI_API_KEY) return 'gemini';
  if (configured === 'openai' && process.env.OPENAI_API_KEY) return 'openai';
  if (process.env.GEMINI_API_KEY) return 'gemini';
  if (process.env.OPENAI_API_KEY) return 'openai';
  return null;
}

/**
 * Understands a citizen's complaint using an optional image (buffer or URL)
 * and/or text (title, description). Returns structured category, priority,
 * department, summary, reasoning, and starter copy.
 */
async function analyzeCitizenComplaint({ imageUrl, imageBuffer, mimeType, title = '', description = '' }) {
  const hasImage = Boolean((imageBuffer && imageBuffer.length > 0) || imageUrl);
  const hasText = Boolean((title && title.trim()) || (description && description.trim()));

  if (!hasImage && !hasText) {
    return FALLBACK_RESULT;
  }

  const provider = getActiveProvider();
  if (!provider) {
    return FALLBACK_RESULT;
  }

  try {
    if (provider === 'gemini') {
      return await callGemini({ imageUrl, imageBuffer, mimeType, title, description });
    }
    if (provider === 'openai') {
      return await callOpenAIVision({ imageUrl, title, description });
    }
    return FALLBACK_RESULT;
  } catch (error) {
    console.error('AI analysis failed, falling back to manual:', error.message);
    return FALLBACK_RESULT;
  }
}

/**
 * Backward-compatible wrapper used when classifying an uploaded complaint photo
 * (optionally enriched with the citizen's title/description).
 */
async function classifyComplaintImage(imageUrl, context = {}) {
  return analyzeCitizenComplaint({
    imageUrl,
    title: context.title || '',
    description: context.description || '',
  });
}

module.exports = {
  analyzeCitizenComplaint,
  classifyComplaintImage,
  getActiveProvider,
  FALLBACK_RESULT,
};
