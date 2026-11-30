# Squishkit (vendored scenes)

The animated pond on the cover is **Squishkit**'s "Lily pond" scene (https://squishkit.vercel.app/site/scenes.html#pond),
copied from its published source (https://squishkit.vercel.app/src/) and trimmed for this site: only `scenes/` and the two
`core/` files it needs, with the scene and shader categories this site doesn't use, the 3D dioramas, fly-bys and cozy art set
unhooked (see the `// trimmed` lines in `scenes/scenes.js`, `scenes/shaders.js`, `scenes/index.js` and `scenes/art.js`).
Nothing else is changed.

Squishkit states that it is released under the MIT License:

MIT License

Copyright (c) 2026 Squishkit

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of
the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.

One scene is changed on purpose: the Lily pond's shader (`pond` in `scenes/shaders-nature.js`) is seen from 10% further up, and a pad with a lily has its notch on the far side from the flower, edged dark like the rim. Nothing else is changed. (The CPU fallback in `scenes/scenes-nature.js`, drawn only without WebGL, is left as it was.)

Also changed for this site: the pond drifts as the page scrolls (uS) and its light goes from morning to golden to night with a moon and fireflies (uO), both set by the page; `scenes/index.js` lets a page steer a scene's drift and orbit (driftTo, orbitTo), and `scenes/gl.js` passes them on through the look pass.
