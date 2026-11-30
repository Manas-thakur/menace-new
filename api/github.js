/* GET /api/github — Manas's GitHub at a glance, for the desktop's GitHub widget.
 *
 * A Vercel serverless function, needing no keys: the contribution calendar is read from his public profile's
 * contributions page (each day's level and count), and his latest push from the public events feed, with that
 * commit's message. Cached at the edge for 10 minutes. If GITHUB_TOKEN is set in Vercel, API calls use it (a higher
 * rate limit); it isn't needed. */

const USER = 'Manas-thakur';
const WEEKS = 20;
const UA = { 'User-Agent': 'tensorman.me-desktop-widget' };

/** the calendar from the contributions page: days oldest first, each { date, level 0-4, count } */
async function calendar() {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, { headers: UA });
  if (!res.ok) throw new Error(`contributions ${res.status}`);
  const html = await res.text();
  const counts = new Map();
  for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>(No|\d[\d,]*) contributions?/g)) {
    counts.set(m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, '')));
  }
  const days = [];
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-\d+-\d+)"\s+data-level="(\d)"/g)) {
    days.push({ date: m[1], level: Number(m[3]), count: counts.get(m[2]) ?? 0 });
  }
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  const total = Number((html.match(/([\d,]+)\s+contributions?\s+in the last year/) ?? [])[1]?.replace(/,/g, '') ?? NaN);
  return { days, total: Number.isFinite(total) ? total : days.reduce((n, d) => n + d.count, 0) };
}

/** the latest push: repo, branch, when, and the head commit's message */
async function latestPush() {
  const headers = { ...UA, Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/users/${USER}/events/public?per_page=30`, { headers });
  if (!res.ok) return null;
  const push = (await res.json()).find((e) => e.type === 'PushEvent');
  if (!push) return null;
  const repo = push.repo.name;
  const branch = (push.payload?.ref ?? '').replace('refs/heads/', '');
  let message = '';
  if (push.payload?.head) {
    const c = await fetch(`https://api.github.com/repos/${repo}/commits/${push.payload.head}`, { headers });
    if (c.ok) message = ((await c.json()).commit?.message ?? '').split('\n')[0];
  }
  return { repo: repo.split('/')[1], branch, at: push.created_at, message, url: `https://github.com/${repo}` };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const [cal, push] = await Promise.all([calendar(), latestPush().catch(() => null)]);
    // the last WEEKS weeks, ending on the latest day, starting on a Sunday as GitHub's grid does
    const end = cal.days.length;
    let start = Math.max(0, end - WEEKS * 7);
    while (start < end && new Date(`${cal.days[start].date}T00:00:00Z`).getUTCDay() !== 0) start++;
    const body = {
      user: USER,
      url: `https://github.com/${USER}`,
      total: cal.total,
      days: cal.days.slice(start).map((d) => [d.date, d.level, d.count]),
      push,
    };
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    return res.status(200).end(JSON.stringify(body));
  } catch (err) {
    console.error('github:', err instanceof Error ? err.message : err);
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    return res.status(502).end(JSON.stringify({ error: true }));
  }
}
