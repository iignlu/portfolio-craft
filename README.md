# Portfolio Craft

My portfolio, except you walk through it.

It is a first-person voxel world. The work is not listed on a page — it is
built into the map. You walk under the NextEra gate — the current job — to
reach the Saudi Arabia Railways co-op, a station with a train parked at the
platform. Each project is a plot in a village with a
chest in front of it. The certificates sit on pedestals in a hall under a
beacon. Contact is a portal at the end of the road.

![The road into the spawn plaza](preview.jpg)

**Live:** _not deployed yet_ · **The normal version:** [aalshehri.site](https://aalshehri.site)

---

## Playing it

| | |
|---|---|
| `W` `A` `S` `D` | move |
| mouse | look |
| `Space` | jump |
| `Shift` | sprint |
| `E` | read a sign, open a chest |
| `1`–`6` | travel straight to an area |
| `I` | inventory — the whole site as plain text |
| `L` | English / العربية |
| `T` | day / night |
| `M` | sound |

On a phone there is a stick on the left, drag anywhere to look, and buttons
for jump and use.

If you would rather not walk anywhere, **Read as a normal page** on the
title screen opens the same content as an ordinary document. Everything in
the world is in there — nothing is hidden behind having to find it.

## The map

```
                    Rail Yard  (NextEra, SAR co-op, degree)
                         |
   Workshop  ---------  Spawn  ---------  Project Village
   (about, stack)         |                (10 projects)
                    Trophy Hall  (awards, certificates)
                         |
                   Contact Portal
```

## How it is built

Vanilla JS, ES modules, no build step, no package manager, no network calls.
Clone it and open it on any static server.

**No assets ship with this repo.** Every block texture is painted onto a
16×16 canvas at load time from a seeded PRNG — grass, cobble, planks, rails,
chests, the lot (`js/textures.js`). Sign text is drawn to a canvas too, which
is also how Arabic renders correctly: the browser shapes the whole string, so
the letters stay joined. three.js is vendored into `vendor/` rather than
pulled from a CDN, so the page makes zero external requests.

Sound is synthesised with the Web Audio API — footsteps are filtered noise,
the achievement chime is two oscillators. No audio files either.

### Why it runs well

Roughly 11,000 blocks in ~240 draw calls:

- **One `InstancedMesh` per block type.** Not one mesh per block.
- **Buried blocks are never emitted.** If all six neighbours are solid, the
  block is skipped at build time.
- **The ground is two triangles**, not 130,000 grass blocks — a single plane
  with a tiled texture. Roads, rails and water are flat decals on top of it.
- **No lights and no shadow maps.** Minecraft multiplies each face by a fixed
  constant (top brightest, sides dimmer, bottom darkest) rather than lighting
  it by normals, and copying that is both cheaper and the only way to get the
  flat look right. Those constants live in the cube's vertex colours; corner
  darkening and the warm pools around each lantern are baked into per-instance
  colours. Night is a re-bake of those colours, not a different renderer.

### Layout

```
index.html          page shell, HUD markup, no-JS fallback
css/style.css       Minecraft-style GUI: hard bevels, flat fills
js/textures.js      procedural block textures + sign text rendering
js/content.js       every word in the site, EN + AR
js/world.js         the map — pure data, knows nothing about three.js
js/engine.js        mesher, baked lighting, player physics, aiming
js/ui.js            HUD, panels, toasts, i18n, sound, touch
js/main.js          boot + frame loop
vendor/three.js     r160, vendored
```

`world.js` is the file to edit if you want to change the map. It fills a
voxel grid through a small API (`box`, `walls`, `set`, `decal`, `panel`,
`spot`) and hands the result to the engine. Adding a project means adding an
entry to `PROJECTS` in `content.js` — the village builds itself around it.

## Running locally

ES modules need a real server; `file://` will not work.

```bash
python -m http.server 8099
```

Then open `http://localhost:8099`. Append `?debug` to log block counts and
expose the engine on `window.craft`.

## Before deploying

- `og:image` in `index.html` is a relative path. Some scrapers will not
  resolve it — make it absolute once there is a domain.

## Credits

Content is my own, carried over from [aalshehri.site](https://aalshehri.site).
Not affiliated with or endorsed by Mojang or Microsoft; this is a homage
built from scratch, with no Minecraft assets used.

Abdullah Alshehri — Software Engineer, Saudi Arabia
[LinkedIn](https://www.linkedin.com/in/abdullah-alshehri-596658250/) ·
[GitHub](https://github.com/iignlu/)
