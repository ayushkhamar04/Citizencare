export const BLOG_POSTS = [
  {
    slug: 'how-ai-routes-your-complaint',
    title: 'How AI routes your complaint to the right department',
    category: 'Product',
    date: '2026-06-02',
    readMinutes: 4,
    excerpt:
      'A look at how CivicFix reads a photo of a pothole or a garbage pile and figures out which department should see it — and what happens when the AI isn\'t confident.',
    body: `Every complaint starts with a photo. When you upload one, CivicFix sends it to
an image-classification model trained to recognize the ten categories we
track: potholes, garbage, water leakage, broken streetlights, drainage,
illegal construction, fallen trees, stray animals, traffic signals, and a
catch-all "Other" bucket.

The model returns a category and a confidence score. If that confidence
clears our threshold, the complaint is filed automatically and routed to the
matching department — a pothole goes to the Road Department, a water leak to
Water Supply, and so on. If the model isn't confident, we don't guess: the
complaint falls back to manual category selection, and you pick from the
same ten options.

Either way, routing happens before the complaint is even saved, so your
report reaches the right desk within seconds of submission — not after a
human sorts a queue.`,
  },
  {
    slug: 'why-duplicate-detection-matters',
    title: 'Why we detect duplicate complaints (and why that\'s a good thing)',
    category: 'Product',
    date: '2026-05-18',
    readMinutes: 3,
    excerpt:
      'If ten people report the same pothole, departments shouldn\'t have to triage ten separate tickets. Here\'s how CivicFix merges signal instead of noise.',
    body: `Popular intersections and busy streets tend to generate the same complaint
from multiple citizens. Without deduplication, a department's queue fills up
with near-identical tickets for the same pothole or the same overflowing
garbage bin — which makes it harder, not easier, to prioritize real problems.

CivicFix checks new complaints against existing open ones in the same
category within about 50 meters. If a match is found, you're told a similar
report already exists and given the option to add your support to it instead
of filing a duplicate. The original complaint's support count goes up, which
departments can use as a real signal of how many people are affected — a
much better prioritization tool than raw ticket volume.`,
  },
  {
    slug: 'reading-the-public-dashboard',
    title: 'A citizen\'s guide to reading the public dashboard',
    category: 'Guide',
    date: '2026-04-30',
    readMinutes: 3,
    excerpt:
      'No login required: here\'s what the counters, the map, and the department performance table actually tell you about your city.',
    body: `The public dashboard is intentionally available without an account, because
transparency shouldn't require a login. Four numbers sit at the top: total
complaints, pending, in progress, and resolved — a real-time snapshot of the
system's workload.

Below that, the map plots every public complaint as a colored marker: red
for pending, amber for in progress, green for resolved. Zoom into your
neighborhood to see what's been reported nearby.

The department performance table is the most useful part for accountability:
it shows each department's total complaints, how many they've resolved, and
their average resolution time in hours. If a department's average keeps
climbing, that's worth asking a City Council representative about.`,
  },
];

export function getPostBySlug(slug) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}