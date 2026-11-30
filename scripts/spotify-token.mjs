/* One-time: get the Spotify refresh token the now-playing widget's server function needs (api/now-playing.js).
 *
 * 1. Make an app at https://developer.spotify.com/dashboard, and add this Redirect URI to it exactly:
 *      http://127.0.0.1:8888/callback
 * 2. In your own terminal:   node scripts/spotify-token.mjs
 *    It asks for the app's Client ID and Client secret (or reads SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET if set).
 * 3. Open the link it prints, allow it, and it prints your refresh token. Put all three in Vercel
 *    (Project → Settings → Environment Variables) as SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN.
 *
 * It asks only to read what you're playing and what you played last. Nothing is saved anywhere by this script. */
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const ask = async (q) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(q)).trim();
  rl.close();
  return answer;
};
const id = process.env.SPOTIFY_CLIENT_ID || (await ask('Client ID: '));
const secret = process.env.SPOTIFY_CLIENT_SECRET || (await ask('Client secret: '));
if (!id || !secret) {
  console.error('Both the Client ID and the Client secret are needed (Spotify dashboard → your app → Settings).');
  process.exit(1);
}

const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = 'user-read-currently-playing user-read-recently-played';
const state = randomBytes(12).toString('hex');

const authorize = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  client_id: id,
  response_type: 'code',
  redirect_uri: REDIRECT,
  scope: SCOPES,
  state,
})}`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', REDIRECT);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }
  if (url.searchParams.get('state') !== state || !url.searchParams.get('code')) {
    res.writeHead(400, { 'Content-Type': 'text/plain' }).end('That did not come from this login. Run the script again.');
    return;
  }
  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: REDIRECT }),
  });
  const data = await tokenRes.json();
  if (!tokenRes.ok || !data.refresh_token) {
    res.writeHead(500, { 'Content-Type': 'text/plain' }).end('Spotify said no. See the terminal.');
    console.error('Spotify answered:', data);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Done. Your refresh token is in the terminal; you can close this tab.');
    console.log('\nSPOTIFY_REFRESH_TOKEN=' + data.refresh_token + '\n');
    console.log('Add it to Vercel with SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET, then redeploy.');
  }
  server.close();
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Open this link, log in to Spotify and allow it:\n\n' + authorize + '\n');
});
