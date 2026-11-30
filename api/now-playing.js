/* GET /api/now-playing — what Manas is listening to on Spotify, for the desktop's now-playing widget.
 *
 * A Vercel serverless function. It swaps a long-lived refresh token for a short access token, asks Spotify for the
 * song playing right now, and if nothing is, for the last one played. The keys live only in Vercel's environment
 * (SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN; see README → Spotify) and never reach the page.
 * The answer is cached at the edge for 30 seconds, so visitors don't each call Spotify.
 *
 * Responds { configured: false } until the keys are set, so the widget can keep its own content meanwhile. */

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';

/** the parts of a Spotify track the widget shows */
function shape(item) {
  if (!item || item.type !== 'track') return null;
  const art = [...(item.album?.images ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0)).find((i) => (i.width ?? 0) >= 120);
  return {
    title: item.name,
    artist: (item.artists ?? []).map((a) => a.name).join(', '),
    album: item.album?.name ?? '',
    art: art?.url ?? item.album?.images?.[0]?.url ?? null,
    url: item.external_urls?.spotify ?? null,
    durationMs: item.duration_ms ?? 0,
  };
}

async function accessToken(id, secret, refresh) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  return (await res.json()).access_token;
}

export default async function handler(req, res) {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!id || !secret || !refresh) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).end(JSON.stringify({ configured: false }));
  }

  try {
    const token = await accessToken(id, secret, refresh);
    const get = (path) => fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });

    let body = null;
    // playing right now? (204: nothing is)
    const now = await get('/me/player/currently-playing?additional_types=track');
    if (now.status === 200) {
      const data = await now.json();
      const track = shape(data.item);
      if (track) body = { configured: true, playing: Boolean(data.is_playing), progressMs: data.progress_ms ?? 0, track };
    }
    // nothing: the last song played
    if (!body) {
      const recent = await get('/me/player/recently-played?limit=1');
      if (recent.ok) {
        const item = (await recent.json()).items?.[0];
        const track = shape(item?.track);
        if (track) body = { configured: true, playing: false, playedAt: item.played_at, track };
      }
    }
    body ??= { configured: true, playing: false, track: null };

    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).end(JSON.stringify(body));
  } catch (err) {
    console.error('now-playing:', err instanceof Error ? err.message : err);
    res.setHeader('Cache-Control', 'public, s-maxage=15');
    return res.status(502).end(JSON.stringify({ configured: true, error: true }));
  }
}
