# Neshan location concept · نشانِ نشان

What if the location pin of [Neshan](https://neshan.org), the Iranian map app, came alive? It wears the logo as a hat, fills up with a moving relief map, travels from Tehran over Mount Damavand to the Caspian Sea, celebrates, and falls asleep on the way home. A 17-second loop, drawn live in the browser.

**Live:** https://neshan-location-concept.vercel.app

<a href="https://neshan-location-concept.vercel.app"><img src="docs/demo.webp" alt="A location pin with Neshan's logo as a hat travels across a 3D map from Tehran to the Caspian Sea, celebrates, and sleeps on the way home at night" width="100%"></a>

## How it works

Plain HTML, JavaScript and WebGL 2. No libraries, no 3D models, no build step.

- `src/scene.glsl` draws the pin, the hat, the ground and the light. Every shape is a formula (a distance function).
- `src/map.js` draws the map from real coordinates, in day and night colours.
- `src/motion.js` holds the timing: eased targets followed by springs.

## Run it

```bash
node tools/serve.mjs
```

Then open http://localhost:5198. With ffmpeg installed, `/?export`, `/?export=post` and `/?export=story` there render the loop as a video (1080×1080, 1080×1350, 1080×1920).

## Credits

An unofficial design concept. The Neshan name and logo belong to their owner, and the map is simplified by hand, not Neshan's data. The live page uses the Ravi font (licensed, not included in this repo); a clone falls back to a system font.

Design experiment by [Hamzeh](https://hamzeh.framer.ai/?utm_source=neshan-location-concept&utm_medium=referral) · Built with Claude.
