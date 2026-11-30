/* GET /api/now-playing — what Manas is listening to on Spotify, for the desktop's now-playing widget.
 *
 * A Vercel serverless function. It swaps a long-lived refresh token for a short access token, asks Spotify for the
 * song playing right now (and the playlist, artist or Liked Songs it's playing from), his profile, and his last 20 plays: the
 * last one when nothing is playing, how often this song came up today, and the few songs before it. The keys live
 * only in Vercel's environment (SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN; see README →
 * Spotify) and never reach the page. The answer is cached at the edge for 4 seconds, so visitors don't each call
 * Spotify. Everything past the song itself is extra: if a call for it fails, the song still comes back.
 *
 * Responds { configured: false } until the keys are set, so the widget can keep its own content meanwhile. */

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';
const DAY = 24 * 60 * 60 * 1000;

/** the album art closest to `min` pixels wide, or the biggest there is */
function image(album, min) {
  const imgs = [...(album?.images ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return (imgs.find((i) => (i.width ?? 0) >= min) ?? imgs.at(-1))?.url ?? null;
}

/** the parts of a Spotify track the widget shows */
function shape(item) {
  if (!item || item.type !== 'track') return null;
  return {
    title: item.name,
    artist: (item.artists ?? []).map((a) => a.name).join(', '),
    album: item.album?.name ?? '',
    year: item.album?.release_date?.slice(0, 4) ?? null,
    art: image(item.album, 120),
    url: item.external_urls?.spotify ?? null,
    durationMs: item.duration_ms ?? 0,
  };
}

/** public playlists' names by id, kept while this function stays warm */
const playlists = new Map();

/** where a song is playing from, by name: a public playlist, one of its artists, or his Liked Songs. Null for an
 * album (the widget shows the album anyway), a private playlist, or one Spotify won't say the name of. */
async function from(context, item, get) {
  if (!context?.uri) return null;
  const url = context.external_urls?.spotify ?? null;
  if (context.uri.endsWith(':collection')) return { type: 'collection', name: 'Liked Songs', url: null };
  if (context.type === 'artist') {
    const artist = item?.artists?.find((a) => a.uri === context.uri);
    return artist ? { type: 'artist', name: artist.name, url } : null;
  }
  if (context.type !== 'playlist') return null;
  const id = context.uri.split(':').pop();
  if (!playlists.has(id)) {
    try {
      const res = await get(`/playlists/${encodeURIComponent(id)}?fields=name,public`);
      if (!res.ok && res.status !== 403 && res.status !== 404) return null; // rate-limited or down: ask again later
      const list = res.ok ? await res.json() : null;
      // only a public playlist's name; a private one stays his
      playlists.set(id, list?.public === true && list.name ? list.name : null);
    } catch {
      return null; // try again next time
    }
  }
  const name = playlists.get(id);
  return name ? { type: 'playlist', name, url } : null;
}

/** his Spotify profile (name, link, picture), asked for at most every 6 hours while this function stays warm; null
 * if Spotify won't say */
let profileCache = { at: 0, value: null };
async function me(get) {
  if (profileCache.value && Date.now() - profileCache.at < 6 * 60 * 60 * 1000) return profileCache.value;
  try {
    const res = await get('/me');
    if (!res.ok) return profileCache.value;
    const user = await res.json();
    const url = user.external_urls?.spotify;
    if (!url) return profileCache.value;
    const pics = [...(user.images ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
    const value = { name: user.display_name || 'Spotify', url, image: (pics.find((i) => (i.width ?? 0) >= 48) ?? pics.at(-1))?.url ?? null };
    profileCache = { at: Date.now(), value };
    return value;
  } catch {
    return profileCache.value;
  }
}

/** the access token, kept for its hour (less a minute) while this function stays warm */
let tokenCache = { token: null, until: 0 };
async function accessToken(id, secret, refresh) {
  if (tokenCache.token && Date.now() < tokenCache.until) return tokenCache.token;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const { access_token: token, expires_in: life = 3600 } = await res.json();
  tokenCache = { token, until: Date.now() + (life - 60) * 1000 };
  return token;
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

    // playing right now (204: nothing is), the last 20 plays, and his profile, side by side
    const [now, recent, profile] = await Promise.all([
      get('/me/player/currently-playing?additional_types=track'),
      get('/me/player/recently-played?limit=20').catch(() => null),
      me(get),
    ]);
    if (now.status === 401) {
      tokenCache = { token: null, until: 0 }; // revoked or expired early: a fresh one next time
      throw new Error('spotify 401');
    }
    // when Spotify said this: the page puts the song's position forward from here, and drops answers older than
    // one it already has (cached copies at another edge)
    const at = Date.now();
    const plays = recent?.ok ? ((await recent.json().catch(() => null))?.items ?? []).filter((p) => p?.track?.id) : [];

    let body = null;
    let current = null; // the Spotify track shown, and the context it played from
    if (now.status === 200) {
      const data = await now.json();
      const track = shape(data.item);
      if (track) {
        body = { configured: true, playing: Boolean(data.is_playing), progressMs: data.progress_ms ?? 0, track };
        current = { item: data.item, context: data.context };
      }
    }
    // nothing on: the last song played
    if (!body && plays[0]) {
      const track = shape(plays[0].track);
      if (track) {
        body = { configured: true, playing: false, playedAt: plays[0].played_at, track };
        current = { item: plays[0].track, context: plays[0].context };
      }
    }
    if (!body) body = { configured: true, playing: false, track: null };
    body.at = at;
    body.profile = profile;

    if (current) {
      body.context = await from(current.context, current.item, get).catch(() => null);
      // what came before it (past its own earlier plays, if it's on repeat), a song played twice in a row shown once;
      // and how often this one played today
      const before = body.playedAt ? plays.slice(1) : plays;
      let skip = 0;
      while (before[skip]?.track.id === current.item.id) skip++;
      const songs = [];
      for (const p of before.slice(skip)) {
        const last = songs.at(-1);
        if (last && last.id === p.track.id) last.times++;
        else if (songs.length < 3) songs.push({ id: p.track.id, times: 1, at: p.played_at, track: p.track });
        else break;
      }
      body.recent = songs.map((s) => ({
        title: s.track.name,
        artist: (s.track.artists ?? []).map((a) => a.name).join(', '),
        art: image(s.track.album, 60),
        url: s.track.external_urls?.spotify ?? null,
        playedAt: s.at,
        times: s.times,
      }));
      const today = before.filter((p) => p.track.id === current.item.id && Date.now() - new Date(p.played_at).getTime() < DAY).length;
      body.plays = today + 1;
    }

    // a few seconds at the edge, so a page polling while a song plays stays close to Spotify without every visitor
    // calling it; the page reads the copy's Age to keep the position right
    res.setHeader('Cache-Control', 'public, s-maxage=4, stale-while-revalidate=4');
    return res.status(200).end(JSON.stringify(body));
  } catch (err) {
    console.error('now-playing:', err instanceof Error ? err.message : err);
    res.setHeader('Cache-Control', 'public, s-maxage=5');
    return res.status(502).end(JSON.stringify({ configured: true, error: true }));
  }
}
