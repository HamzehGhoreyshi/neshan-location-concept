First read ~/Desktop/AI/ai-os/AGENTS.md

# AGENTS.md — neshan-location-concept

## First
This project belongs to Hamzeh's AI OS.
Read `~/Desktop/AI/ai-os/AGENTS.md` and follow its session routine.
Project summary lives in: `~/Desktop/AI/ai-os/10_context/projects/neshan-location-concept.md`

## This project
- What it is: unofficial concept for Neshan (neshan.org). The drop character of `~/Desktop/1080x1080.mp4` rebuilt as Neshan's location pin. Its hat is Neshan's logo in 3D, so from above the pin reads as the logo. It fills with a living contour map, travels Tehran → over Damavand → Babolsar, celebrates, then sleeps on the way home at night. 17.27 s loop on the source clip's beats.
- Tech stack: plain HTML + JS modules + raw WebGL 2. No libraries, no build. Every shape is a distance function in a shader.
  - `src/map.js` places, roads and coast (lon/lat), day and night colours, map drawing. `src/land.glsl` hills, coast and route data, made once at start.
  - `src/motion.js` the whole performance: timed targets chased by springs. Change timing only here. `src/scene.glsl` shapes, materials, light. `src/main.js` WebGL setup and video export.
- How to run it: `neshan-location` in `projects/.claude/launch.json`, or `node tools/serve.mjs` → http://localhost:5198
- How to export the videos (60 fps, needs ffmpeg, not in git): open one of these and wait until the tab title says "saved", one at a time (two at once ran out of memory). After a design change, render all three.
  - http://localhost:5198/?export → `exports/neshan-location.mp4`, 1080×1080 (LinkedIn, Instagram, Telegram)
  - http://localhost:5198/?export=post → `exports/neshan-location-post.mp4`, 1080×1350 (Instagram post)
  - http://localhost:5198/?export=story → `exports/neshan-location-story.mp4`, 1080×1920 (Instagram story)
- How to deploy it: push to `main`; Vercel is connected to the repo and updates https://neshan-location-concept.vercel.app. The Ravi font is not in git, so the build copies it from the live page (`vercel.json`); if it is missing there the build stops and the old version stays online. Then run `vercel deploy --prod` once on this Mac, which uploads `fonts/`.
- Repo: https://github.com/HamzehGhoreyshi/neshan-location-concept (public)
- Rules specific to this project:
  - Development project: turn on PonyTail at session start (`/ponytail full`) — see `~/Desktop/AI/ai-os/30_skills/ponytail/SKILL.md`.
  - Idle motion in the shader uses whole multiples of `phase`, otherwise the loop jumps.
  - The map is drawn by hand from real coordinates and is simplified. Do not present it as Neshan's data. Keep the «کانسپت غیررسمی» note.
  - Font: Ravi Bold for map labels and page (Hamzeh's license, paid). Never commit it: `fonts/` is git-ignored. If the file is missing on this Mac, copy `Ravi-Bold.woff2` from `experiments/word-capsule-animation/word-capsule-fonts/`.
  - Portfolio link: the page must show `https://hamzeh.framer.ai/?utm_source=neshan-location-concept&utm_medium=referral`. Check it before every deploy.

## Session end (in addition to the AI OS routine)
- Commit and push this project's changes to its own repo.
- Update the project page in ai-os/10_context/projects/neshan-location-concept.md directly: state, decisions, next actions.
