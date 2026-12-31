const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, html }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn(`Email not sent (SMTP not configured). Would have sent "${subject}" to ${to}`);
    return;
  }

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || 'CivicFix <no-reply@civicfix.gov>',
      to,
      subject,
      html,
    });
  } catch (error) {
    // Email failures should never break the request that triggered them.
    console.error('Failed to send email:', error.message);
  }
}

// ---------------------------------------------------------------------------
// Branded HTML wrapper
// ---------------------------------------------------------------------------
// Every template below returns just its inner content; wrapLayout() adds a
// consistent header/footer so emails look like they came from one product
// instead of a pile of unstyled <p> tags. Keep inline styles only — most
// email clients strip <style> blocks or external stylesheets.

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

function wrapLayout({ preheader = '', body, ctaLabel, ctaUrl }) {
  return `
  <div style="display:none; max-height:0; overflow:hidden;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:32px 0; font-family: Arial, Helvetica, sans-serif;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:12px; overflow:hidden;">
          <tr>
            <td style="background:#123456; padding:20px 32px;">
              <span style="color:#ffffff; font-size:18px; font-weight:bold;">CivicFix</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${body}
              ${
                ctaLabel && ctaUrl
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                      <tr>
                        <td style="border-radius:8px; background:#18497a;">
                          <a href="${ctaUrl}" style="display:inline-block; padding:12px 22px; font-size:14px; font-weight:bold; color:#ffffff; text-decoration:none;">${ctaLabel}</a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px; background:#f8fafc; font-size:12px; color:#64748b;">
              You're receiving this because you have an account on CivicFix.
              Manage your notification preferences from your <a href="${CLIENT_URL}/profile" style="color:#18497a;">profile settings</a>.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;
}

const STATUS_COPY = {
  Assigned: 'An officer has accepted your complaint and it is now queued for action.',
  'In Progress': 'Work has started on your complaint.',
  Resolved: 'Your complaint has been marked resolved.',
  Rejected: 'Your complaint has been reviewed and marked as not actionable. See the note below for details.',
};

const templates = {
  // Sent immediately after a citizen submits a new complaint.
  complaintSubmitted: (complaint) => ({
    subject: `Complaint ${complaint.trackingId} submitted — we're on it`,
    html: wrapLayout({
      preheader: `Your complaint ${complaint.trackingId} has been received.`,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">Hi,</p>
        <p style="font-size:15px; color:#334155; line-height:1.6; margin:0 0 16px;">
          Thanks for reporting this — it helps make your neighborhood better. Here's what we've logged:
        </p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc; border-radius:8px; padding:16px; margin-bottom:16px;">
          <tr><td style="font-size:13px; color:#64748b; padding:4px 16px;">Tracking ID</td><td style="font-size:13px; font-weight:bold; color:#0b2038; padding:4px 16px;">${complaint.trackingId}</td></tr>
          <tr><td style="font-size:13px; color:#64748b; padding:4px 16px;">Title</td><td style="font-size:13px; color:#0b2038; padding:4px 16px;">${complaint.title}</td></tr>
          <tr><td style="font-size:13px; color:#64748b; padding:4px 16px;">Category</td><td style="font-size:13px; color:#0b2038; padding:4px 16px;">${complaint.category}</td></tr>
          ${
            complaint.department?.name
              ? `<tr><td style="font-size:13px; color:#64748b; padding:4px 16px;">Routed to</td><td style="font-size:13px; color:#0b2038; padding:4px 16px;">${complaint.department.name}</td></tr>`
              : ''
          }
        </table>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0;">
          You'll get another email as soon as an officer picks this up, and again once it's resolved.
          You can also check live progress any time using the tracking link below.
        </p>`,
      ctaLabel: 'Track this complaint',
      ctaUrl: `${CLIENT_URL}/complaints/${complaint.trackingId}`,
    }),
  }),

  // Sent whenever an officer changes status (Assigned / In Progress / Rejected).
  // Resolved has its own richer template below.
  statusUpdated: (complaint) => ({
    subject: `Complaint ${complaint.trackingId}: now ${complaint.status}`,
    html: wrapLayout({
      preheader: `Your complaint ${complaint.trackingId} is now ${complaint.status}.`,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">Update on your complaint</p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0 0 16px;">
          <strong>${complaint.title}</strong> (${complaint.trackingId}) is now
          <span style="display:inline-block; padding:2px 10px; border-radius:999px; background:#eef4fb; color:#18497a; font-weight:bold; font-size:13px;">${complaint.status}</span>
        </p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0;">
          ${STATUS_COPY[complaint.status] || 'Its status has changed — check the timeline for full details.'}
        </p>`,
      ctaLabel: 'View full timeline',
      ctaUrl: `${CLIENT_URL}/complaints/${complaint.trackingId}`,
    }),
  }),

  // Sent when an officer marks the complaint resolved. Encourages the
  // citizen to verify the fix and leave feedback — that's how the loop closes.
  complaintResolved: (complaint) => ({
    subject: `Good news — complaint ${complaint.trackingId} has been resolved`,
    html: wrapLayout({
      preheader: `Your complaint ${complaint.trackingId} has been marked resolved. Please verify.`,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">Your issue has been fixed \u{2705}</p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0 0 16px;">
          <strong>${complaint.title}</strong> (${complaint.trackingId}) has been marked
          <strong>Resolved</strong>${complaint.resolutionHours ? ` in about ${complaint.resolutionHours} hours` : ''}.
          ${
            complaint.repairPhotos?.length
              ? 'The crew uploaded repair photos — take a look and compare with your original report.'
              : ''
          }
        </p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0;">
          Please confirm the repair looks right to you. Verifying closes the loop and lets you rate
          the department's service — both help other citizens trust the process.
        </p>`,
      ctaLabel: 'Verify & leave feedback',
      ctaUrl: `${CLIENT_URL}/complaints/${complaint.trackingId}`,
    }),
  }),

  // Sent when an officer or admin posts a comment on the complaint.
  commentAdded: (complaint, commentText) => ({
    subject: `New update on complaint ${complaint.trackingId}`,
    html: wrapLayout({
      preheader: commentText,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">New note on your complaint</p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0 0 16px;">
          Regarding <strong>${complaint.title}</strong> (${complaint.trackingId}):
        </p>
        <blockquote style="margin:0 0 16px; padding:12px 16px; background:#f8fafc; border-left:3px solid #2f7dc4; font-size:14px; color:#0b2038;">
          ${commentText}
        </blockquote>`,
      ctaLabel: 'View complaint',
      ctaUrl: `${CLIENT_URL}/complaints/${complaint.trackingId}`,
    }),
  }),

  // Sent when a nearby, same-category complaint already exists — lets the
  // citizen add support instead of assuming nothing was reported.
  duplicateDetected: (complaint, existingTrackingId) => ({
    subject: `A similar issue may already be reported near you`,
    html: wrapLayout({
      preheader: `We found a similar open complaint near your report.`,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">Heads up</p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0 0 16px;">
          Your report <strong>${complaint.title}</strong> (${complaint.trackingId}) is close to an
          existing open complaint (${existingTrackingId}) in the same category. We've kept your
          report separate, but you can add your support to the existing one to help departments
          prioritize it.
        </p>`,
      ctaLabel: 'View the existing complaint',
      ctaUrl: `${CLIENT_URL}/complaints/${existingTrackingId}`,
    }),
  }),

  // Sent a short while after resolution if the citizen hasn't verified yet.
  feedbackRequest: (complaint) => ({
    subject: `How did we do on complaint ${complaint.trackingId}?`,
    html: wrapLayout({
      preheader: `Your feedback helps departments improve.`,
      body: `
        <p style="font-size:15px; color:#0b2038; margin:0 0 12px;">Got a minute?</p>
        <p style="font-size:14px; color:#334155; line-height:1.6; margin:0;">
          Your complaint <strong>${complaint.title}</strong> (${complaint.trackingId}) was marked
          resolved a little while ago. A quick rating helps departments know what's working — and
          helps other citizens trust the process.
        </p>`,
      ctaLabel: 'Rate the department',
      ctaUrl: `${CLIENT_URL}/complaints/${complaint.trackingId}`,
    }),
  }),
};

module.exports = { sendEmail, templates };