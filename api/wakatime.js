/* GET /api/wakatime — how much Manas has coded this week, and in what, for the desktop's coding-time widget.
 *
 * A Vercel serverless function. It reads his last 7 days from WakaTime with his API key, which lives only in Vercel's
 * environment (WAKATIME_API_KEY; see README → Coding time) and never reaches the page. Cached at the edge for 30
 * minutes. Responds { configured: false } until the key is set, and the widget stays off the desktop meanwhile. */

const LANGS = 4;

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const key = process.env.WAKATIME_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).end(JSON.stringify({ configured: false }));
  }
  try {
    const r = await fetch('https://wakatime.com/api/v1/users/current/stats/last_7_days', {
      headers: { Authorization: `Basic ${Buffer.from(key).toString('base64')}` },
    });
    if (!r.ok) throw new Error(`wakatime ${r.status}`);
    const d = (await r.json()).data ?? {};
    const langs = (d.languages ?? [])
      .filter((l) => l.total_seconds > 60 && l.name !== 'Other')
      .slice(0, LANGS)
      .map((l) => ({ name: l.name, percent: Math.round(l.percent ?? 0), text: l.text }));
    const body = {
      configured: true,
      total: d.human_readable_total_including_other_language ?? d.human_readable_total ?? '',
      seconds: Math.round(d.total_seconds_including_other_language ?? d.total_seconds ?? 0),
      daily: d.human_readable_daily_average_including_other_language ?? d.human_readable_daily_average ?? '',
      languages: langs,
      ready: d.is_up_to_date !== false,
    };
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).end(JSON.stringify(body));
  } catch (err) {
    console.error('wakatime:', err instanceof Error ? err.message : err);
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    return res.status(502).end(JSON.stringify({ configured: true, error: true }));
  }
}
