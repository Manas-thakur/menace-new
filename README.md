# Manas Thakur — portfolio

Personal site for **Manas Kumar Thakur**, AI Engineer — *"I build AI systems that can think through a task, use tools, and finish the job."*

**Live:** [tensorman.me](https://www.tensorman.me) (also [menace-new.vercel.app](https://menace-new.vercel.app)) — deployed on Vercel from this repo's `main` branch.

Designed as a festival programme in the spirit of [Rendezvous '26](https://rendezvous-iitd.org/) (IIT Delhi's "riot of fusions"): full-screen **drawers** that pin and stack as you scroll, each in its own colour world, dressed in Indian print ephemera — vinyl, stamps, tickets, newsprint, railway boards. The fusion here is personal: **Delhi × Daegu × Palo Alto**. Every illustration is original, hand-built SVG/CSS; no reference assets are reused.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # static site in dist/
npm run preview    # serve the production build
npm run typecheck
```

Pushing to `main` redeploys the live site on Vercel (framework preset: Vite, build `npm run build`, output `dist`). `dist/` also works on any other static host; for a GitHub Pages *project* page served from a sub-path, set `base: '/<repo>/'` in `vite.config.ts`.

## Edit the content

All facts live in **`src/data/profile.ts`** — roles, projects, press clippings, numbers, stack, links. Sections read from it, so updating a job or adding a project is a data change, not a design change.

- **Portrait:** put a photo in `public/` (e.g. `public/portrait.jpg`) and set `portrait = '/portrait.jpg'` in `profile.ts`; it appears inside the commemorative stamp in a gold-and-maroon duotone. Left empty, the stamp shows an illustrated MT monogram (and no request is made for a missing file).
- **Résumé:** the nav links to the live PDF at `manas-thakur.github.io/Resume`, so it stays current when the résumé repo updates.
- **Photos (Darkroom):** the 36 photographs (a full 36-exposure roll) come from [@menace_thakur](https://www.instagram.com/menace_thakur/). To change the selection, put the originals in a folder, edit the list at the top of `scripts/photos.mjs` (slug, file, alt text, caption, place), and run `node scripts/photos.mjs <folder>`. It writes three WebP sizes per photo to `public/photos/` and regenerates `src/data/photos.ts`, including each frame's colour palette, hue and saturation for the colour wheel (measured in OKLab; an optional hue range lets you say which colour tells a frame's story, e.g. red flowers on green leaves). Captions are Manas's own words from the posts; dates are decoded from the post IDs.
- **Social card:** `public/og.jpg` (1200×630). `.env.production` sets `VITE_SITE_URL=https://www.tensorman.me` so LinkedIn and X get an absolute image URL; change it there if the site moves to another domain.

## The drawers

| # | Drawer | Idea | Signature motion |
|---|---|---|---|
| 0 | Cover — *Side A* | मानस is the mind, the same word as the lake Mānasarovar: so the home page is a pond. Squishkit's Lily pond, full bleed, in its doodle look, with one quiet plate: the name, the line, the way in | Koi glide under the pads, a frog sits, dragonflies hover; touch the water and Bashō's old pond surfaces |
| — | Desktop & dock | The cover is a desktop with the pond as its wallpaper: a menu bar across the top (monogram, menus, a live Delhi clock, wifi, battery), folder and file icons down the right that open the sections and the résumé, and a trash (in a row under a status bar on phones); on bigger screens widgets: now playing on Spotify, his live GitHub (contribution graph, the year's total, his latest push), and a little stack of instant prints of his photographs that turns every few seconds or on a click (see Spotify and Live widget below); and the navbar as its dock on the bottom edge: each section a coloured app tile | With a mouse, drag the icons and windows anywhere on the desktop (a drag isn't a click); the trash rattles and says it's empty; rest on a dock tile and it rises and grows with its name above it; the dock scrolls up with the page and, as it pins at the top, its tiles fold into the word navbar (and back on the way down); circular-reveal menu on phones |
| 1 | About | Laptop-lid sticker wall + "Think. Use tools. Finish the job." | Stickers slap on; draggable |
| 2 | Press — *The Build Log* | Real newspaper clippings of wins and milestones: yellowed newsprint with scissor-cut edges, the page's running head, a serif headline and deck, a dateline, and his own photos from his posts on X printed in halftone (in `public/press`), each linked back to its post | Clippings pop in, tape sticks; a coffee cat sips a latte |
| 3 | Work — *Side A* | One screen, the other side of Contact's record: a tracklist with a track for every place he's worked, A1 (where it began) to now, beside the selected track's sleeve: the place's own logo (in `public/logos`, from its official site; a lettered badge where there is none), the role, the dates and what was done | Pick a track (or walk the list with the arrow keys) and the record slides out of its sleeve and spins; A1's sleeve carries the "where it began" stamp (deep cut 05) |
| 4 | Projects — *Tune in* | A vintage radio; each project is a station | Drag the tuning knob (or use arrows) to lock a station |
| 5 | Stack — *Sticker sheet* | The tools he reaches for as a sheet of stickers taped over the scene, beside the title set like Projects': a die-cut sticker with its real mark for every tool with a brand (from Simple Icons, CC0; `node scripts/stack-logos.mjs` regenerates `src/data/stackLogos.ts`), a coloured word sticker for every idea, grouped under printed labels | The sheet is laid down and the stickers go on one by one; rest on one and it lifts |
| 6 | Photos — *Darkroom* | A 36-exposure roll of Manas's photographs round a colour wheel: hue around it, saturation out from the grey centre | Spin the wheel; rest on a frame to preview it; open it in the viewer |
| 7 | Contact — *Side B* | Greeting in नमस्ते / 안녕하세요 / Hello, live clocks | Record spins; greeting flips |

## The pond

मानस is Sanskrit for the mind, and the same word as the lake Mānasarovar: so the home page is a pond. It is **Squishkit**'s *Lily pond* scene (https://squishkit.vercel.app/site/scenes.html#pond, MIT), full bleed, in its doodle look (wax crayon on warm paper, a wobbly pencil line): koi gliding under the pads, water lilies, a frog, dragonflies and ripples (`src/sections/PondHome/`). Over it, a note pinned to the page: a taped card with the name (a highlighter swipe under it), the line and the sections, a sticky note for right now and the time in Delhi, and pencil marks in the margin.

Rest on the name and it turns to मानस. Touch the water and Bashō's old pond surfaces (deep cut 02).

The pond isn't only the cover: it sits fixed behind the whole site, and every drawer floats over it with no background of its own. It drifts as the page scrolls (what floats on it moves past, slower than the page) and the day goes by down the page: morning on the cover, golden by the photographs, night at Side B, with the moon in the water and fireflies.

Squishkit's scene code is vendored in `src/vendor/squishkit` (MIT; what is changed is listed in `LICENSE.md` there). It loads after the first paint in its own chunk and holds still while the tab is hidden; with reduced motion it doesn't drift.

## Themes

The world behind the site is a theme (`src/themes`): which Squishkit scene, in which look, whether it drifts and has a day, what the cover's note says and the poem its scene holds when touched (deep cut 02), and the navbar's mark. The pond (`src/themes/pond.tsx`) is the first. To add one, write a `Theme` (`src/themes/types.ts`) and list it in `THEMES` in `src/themes/index.tsx`; `?theme=<id>` wears it. The drawers don't change: they float over any scene.

Where one section ends and the next begins, a ripple runs across the water: a lotus on a little pad blooms in the middle of a ring, and the waves roll out from it and die away toward the edges (drawn in `src/components/primitives/Drawer.tsx`).

Past the cover, the scene softens behind a veil, a blur and a wash of the theme's colour, so the drawers read over it. The veil keeps looking at the scene and is only as strong as it needs to be: light over a dark pond or a night sky, stronger over snow or a bright meadow. The drawers' words are set in light inks for it.

To see the drawers over any other scene, add `?scene=<name>` (`meadow`, `starry`, `snowy`, `lavender`, `sunset`, `bamboo`, `rainy`, `beach`, `autumn`, `storm`, `tulips`…). `npm run check:themes` (with `npm run dev` running) walks the whole site over a dozen scenes at a desktop and a phone size and fails on errors, sideways scroll, a scene that didn't draw, or any words that don't read: for every word on screen it finds what is really behind it (the component's own surface, or the scene's pixels under it with the veil over them) and measures the contrast, 4.5 : 1 or 3 : 1 for large text. Screenshots go to `shots/themes`.

## Saved cover: the pixel rooftop

The previous cover, a Delhi chhat drawn live in pixel art with a cat, a dog, sparrows, pigeons and a kid flying a kite, is kept whole at **`/?only=rooftop`** (`src/sections/Rooftop/`).

## Saved cover: the arch window onto Delhi

The previous cover is kept whole at **`/?only=arch`** (`src/sections/Hero/`).

The arch is a window, and what it shows is Humayun's Tomb across its garden under the sky over Delhi at this moment. The tomb is drawn to the building's real proportions, measured off straight-on photographs of the west front: the seventeen-cell plinth, the iwans and their marble inlay, the jali windows, the four kiosks and the double dome with its finial (`src/sections/Hero/painting/`). It is painted the way the rest of the site is printed, in the house inks: every face in one of three flat tones, shadows with hard edges, halftone low in the sky.

`src/lib/delhiSky.ts` works out where the sun really is over the city, its height and its bearing, and the phase of tonight's moon, and the painting is lit from there. The window looks west, so:

- **Dawn:** the sun rises behind you; the stone takes the first gold under a violet-to-saffron sky.
- **Day:** cobalt overhead; the light falls on the faces it really reaches, and reaches into each arch as far as the sun's height allows.
- **Dusk:** the house sunset: a banded poster sun goes down behind the dome, at the bearing it really sets on that day, and the tomb stands against it in maroon with a rim of light on the dome.
- **Night:** stars, tonight's moon drawn in its real phase, the tomb floodlit gold from the lawn the way it is, and a *tukkal* (the paper lantern flown on kite strings on Uttarayan nights) glowing on the kite's string.

Three gauraiya live on the cover: house sparrows, Delhi's state bird and one the city is slowly losing. They perch on what is already there (the name, the gateway's rosettes, the ticket's edge, the record), blink, peck, hop and look round; come slowly and they turn to look at you, rush them and they fly to another perch. Tap one and it chirps in a bubble: चीं-चीं, 짹짹, chirp. They sing most at dawn, and when the window shows Delhi's night they sleep where they sit (`src/sections/Hero/Sparrows.tsx`).

The ticket's clock carries the same sky (☀ ◐ ☾), and screen readers are told what is in the window.

## Deep cuts

*Side A is what I show. Side B is what I mean.* Seven messages are pressed into the record, each bound to an object already in the design and revealed by looking closely (hover and rest, focus, or tap):

| # | Cut | Where | What it says |
|---|---|---|---|
| 01 | मानस | the name in the hero | Manas is Sanskrit for *the mind* — he builds the other kind |
| 02 | The old pond | the water on the cover (touch it) | Bashō: the old pond, a frog jumps in, the sound of the water |
| 03 | Slowly | the coffee cat in The Build Log | Kabir: धीरे धीरे रे मना… |
| 04 | The quiet frequency | the radio, at 108.0 (the end of the dial) | Bhagavad Gita 2.47 |
| 05 | One step | the stamp on track A1's sleeve in Work | Korean proverb 천 리 길도 한 걸음부터 |
| 06 | Dead wax | Side B's run-out groove | etched like a mastering engineer's signature |
| 07 | Hidden track | Side B's centre hole | Manas's own caption, as the closing words |

The ticket on the cover is a punch card for them, like a Delhi bus ticket: each cut a visitor finds is punched clean through it, chad and all.

Every line lives in **`src/data/deep.ts`** — originals in their own script with a free translation, and a source. Rewrite them there. A visitor's finds are remembered in their own browser (`localStorage`, key `tensorman:deep-cuts`); the **Liner notes** (from the cover's *Deep cuts* line, the footer, or the "deep cut found" notice) list what they've found and hint at the rest. Developers get one more in the browser console.

## Saved cover: मानसरोवर, the lake of the mind

An alternative first page, kept whole in **`src/sections/Lake/`** and viewable at [`/?only=lake`](https://www.tensorman.me/?only=lake) (add `&nointro` to skip its dawn). It isn't on the live page and is loaded as its own chunk, only on that URL.

*Manas* is Sanskrit for the mind, and Mānasarovar, under Mount Kailash, is the lake of the mind. The page is a dawn painting on an album margin: the name stands on the water and its reflection is exact; the water ripples under the visitor's hand. Keep still and the lake goes to glass, the reflection turns into मानस ठाकुर, and Patañjali's योगश्चित्तवृत्तिनिरोधः (Yoga Sūtra 1.2) rises through it. A hamsa crosses the lake; stop it and it bows to drink — the swan that takes the milk and leaves the water.

- `scene.ts` paints the sky, stars, moon and Kailash's south face on canvas from the design tokens; `water.ts` mirrors it row by row with perspective ripples (30 fps while it breathes, nothing once still or off-screen).
- `Lake.tsx` lays the name, verse, plaque and margins over it; `Swan.tsx` and `Lotus.tsx` are the swan, lotus shore and lanterns; `verses.ts` holds its two messages.
- To make it the first page again: render `LakeCover` in place of `Hero` in `App.tsx`, add its fonts (Cormorant Garamond, Tiro Devanagari Sanskrit) to `index.html`, and move its verses into `data/deep.ts` as cuts 01 and 02 (commit `9241aa3` has that exact setup, plus its social card).

## Spotify: the desktop's now-playing widget

The now-playing window on the cover shows what Manas is listening to on Spotify: the song on now (or the last one played) with its cover, artists, album and year, its elapsed and total time by a live bar, a ×N tally when it's on repeat today, and the public playlist, artist or Liked Songs it's playing from in the title bar. Under a fold, "Before this" lists the three songs before it, and his profile (photo and name) sits beside it; the green logo opens the profile too. The songs link to Spotify. On phones the widget keeps to the song, its artists and its time, and on desktops under 56rem tall the fold is left out (it would run into the note); it opens by default from 62rem.

It comes from `api/now-playing.js`, a Vercel serverless function that keeps the keys on the server. It asks Spotify for the song playing, the last 20 plays and the profile side by side, reuses its access token for the hour, and remembers profile and playlist names while it stays warm; anything past the song itself is left out if Spotify won't give it (a private playlist's name is never shown). The answer is cached at the edge for 4 seconds. The page asks every 10 seconds while a song plays, again just after it should end, every 30 seconds when nothing plays, and at once when the tab comes back; it puts the song's position forward by the cached copy's `Age`, and drops an answer older than the one it shows, so the bar doesn't jump back.

Until the keys are set, and in `npm run dev` (which doesn't run Vercel functions; use `vercel dev` to), the widget shows Side A instead.

To switch it on, once:

1. Make an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) (any name), choose **Web API**, and add this Redirect URI exactly: `http://127.0.0.1:8888/callback`.
2. In a terminal in this folder, with the app's Client ID and Client secret, run:
   `$env:SPOTIFY_CLIENT_ID="…"; $env:SPOTIFY_CLIENT_SECRET="…"; node scripts/spotify-token.mjs`
   Open the link it prints, allow it (it can only read what you're playing and played last), and it prints `SPOTIFY_REFRESH_TOKEN=…`.
3. In Vercel → the project → Settings → Environment Variables, add `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN`, then redeploy.

## Live widget: GitHub

**GitHub** (`api/github.js`) needs no keys: it reads the contribution calendar from the public profile page and the latest push from the public events feed, cached for 10 minutes. Optionally add a `GITHUB_TOKEN` in Vercel for a higher rate limit.

It, like Spotify, only runs on Vercel (or `vercel dev`), not in `npm run dev`.

## Structure

```
src/
  data/profile.ts          every fact on the site
  styles/tokens.css        the locked design tokens (OKLCH colour, type, space, motion)
  styles/base.css          reset, focus ring, reduced motion, grain
  styles/textures.css      mandala / jaali / halftone / feather / grain layers
  lib/                     GSAP setup, Lenis smooth scroll, drawer-aware scroll helpers
  components/primitives/   Drawer, Marquee, TornEdge, Tape, Stamp, Sticker, SVG filters
  sections/<Name>/         one folder per drawer, each self-contained
public/textures/           generated by scripts/textures.mjs
```

## Development helpers

- `?only=<id>` renders one drawer in isolation (`about`, `press`, `work`, `projects`, `stack`, `photos`, `contact`, or `top` for the hero). `?only=kit` shows the primitives; `?only=lake` shows the saved lake cover (below).
- `?nointro` skips the hero intro; `?sky=night` (or `dawn`, `day`, `dusk`) shows the window at another hour.
- `node scripts/shot.mjs <url> <out.png> [--w 2560 --h 1249 --full --reduced --frames 6 --every 250 --early]` takes headless screenshots with the system Chrome.
- `node scripts/tour.mjs <url> <dir> [--w 1440 --h 900 --reduced]` walks the real stacked page and captures every drawer pinned and every hand-off.
- `node scripts/a11y.mjs [url]` runs an axe-core audit of the whole page and prints the heading outline.
- `node scripts/textures.mjs` regenerates the texture tiles.

## Motion & accessibility

- GSAP (ScrollTrigger, SplitText, Draggable, Inertia, CustomEase) + Lenis. One signature entrance per drawer; decorative loops pause when their drawer is off-screen or covered.
- `prefers-reduced-motion: reduce` turns off smooth scroll, entrances and loops; everything renders in its final state.
- Real text everywhere (no type baked into images), one `h1`, one `h2` per drawer, a visible double focus ring on every control, keyboard-operable radio dial and disclosures.

## Credits

Visual language studied from Rendezvous '26, IIT Delhi — used as inspiration only. Type: Pirata One, Barlow Condensed, Dela Gothic One, Rye, Newsreader, Share Tech Mono, Yatra One, Black Han Sans (Google Fonts).
