/* ============================================================
   WORLD — the map.

   Pure data: this file knows nothing about three.js. It fills a
   voxel grid, drops flat decals on the ground, and registers
   hotspots. engine.js turns all of that into meshes.

   Axes: +x east, +z south, +y up. Spawn is (0,0).

   Cell convention — horizontally centred, vertically bottom-aligned:
   the voxel at (x,y,z) spans x±0.5, z±0.5 and y to y+1. So integer
   x/z are block *centres* (a panel clears a block face at ±0.53) and
   the grass plane sits at y = 0 with layer 0 resting on top of it.

              Rail Yard  (north, -z)
                   |
   Workshop ---- Spawn ---- Project Village
    (-x)            |             (+x)
              Trophy Hall
                   |
              Contact Portal (south, +z)
   ============================================================ */

import { PROJECTS, AWARDS, EXPERIENCE, SKILLS, AREAS } from './content.js';

export class World {
    constructor() {
        this.voxels = new Map();   // "x,y,z" -> { b, rot }
        this.decals = [];          // flat ground quads
        this.hotspots = [];        // things you can press E on
        this.panels = [];          // text quads mounted in the world
        this.lamps = [];           // point-light positions
        this.trees = [];
    }

    key(x, y, z) { return x + ',' + y + ',' + z; }

    /* passing null clears the cell — that is how doors and windows get
       cut back out of a wall that was filled a moment earlier */
    set(x, y, z, b, rot) {
        if (b === null) { this.voxels.delete(this.key(x, y, z)); return; }
        if (!b) return;
        this.voxels.set(this.key(x, y, z), { b, rot: rot || 0 });
    }
    get(x, y, z) { return this.voxels.get(this.key(x, y, z)); }

    /* inclusive fill */
    box(x0, y0, z0, x1, y1, z1, b, rot) {
        const [ax, bx] = x0 < x1 ? [x0, x1] : [x1, x0];
        const [ay, by] = y0 < y1 ? [y0, y1] : [y1, y0];
        const [az, bz] = z0 < z1 ? [z0, z1] : [z1, z0];
        for (let y = ay; y <= by; y++)
            for (let z = az; z <= bz; z++)
                for (let x = ax; x <= bx; x++) this.set(x, y, z, b, rot);
    }

    /* four walls, no floor, no ceiling */
    walls(x0, y0, z0, x1, y1, z1, b) {
        this.box(x0, y0, z0, x1, y1, z0, b);
        this.box(x0, y0, z1, x1, y1, z1, b);
        this.box(x0, y0, z0, x0, y1, z1, b);
        this.box(x1, y0, z0, x1, y1, z1, b);
    }

    /* a flat quad laid on the grass — roads, rails, water */
    decal(x0, z0, x1, z1, tex, lift) {
        this.decals.push({ x0, z0, x1, z1, tex, lift: lift || 0 });
    }

    /* something you can walk up to and press E on */
    spot(id, kind, x, y, z, size) {
        this.hotspots.push({ id, kind, pos: [x, y, z], size: size || [1.4, 1.6, 1.4] });
    }

    /* a text board mounted in the world.
       `lines(t, lang)` is called again whenever the language flips. */
    panel(x, y, z, rotY, w, lines, opts) {
        this.panels.push({ pos: [x, y, z], rotY, w, lines, opts: opts || {} });
    }

    lamp(x, y, z, color, power) {
        this.lamps.push({ pos: [x + .5, y + .5, z + .5], color: color || 0xffd9a0, power: power || 1 });
    }

    /* ---------- reusable pieces ---------- */

    tree(x, z, big) {
        const h = big ? 6 : 4 + (((x * 31 + z * 17) % 3) | 0);
        this.box(x, 0, z, x, h - 1, z, 'log');
        const r = big ? 3 : 2;
        for (let dy = 0; dy < 3; dy++) {
            const rr = dy === 2 ? r - 1 : r;
            for (let dx = -rr; dx <= rr; dx++)
                for (let dz = -rr; dz <= rr; dz++) {
                    if (dx === 0 && dz === 0 && dy < 2) continue;
                    if (Math.abs(dx) === rr && Math.abs(dz) === rr) continue;  // clip corners
                    this.set(x + dx, h - 1 + dy, z + dz, 'leaves');
                }
        }
        this.set(x, h + 1, z, 'leaves');
    }

    /* a fence post with a lamp on top */
    lantern(x, z, h, post) {
        this.box(x, 0, z, x, h - 1, z, post || 'oak_log');
        this.set(x, h, z, 'glowstone');
        this.lamp(x, h, z, 0xffce87, 1);
    }

    /* a standing sign: two legs and a board, facing `dir`
       dir: 0 = faces -z (north), 1 = +x, 2 = +z, 3 = -x  */
    signpost(x, y, z, dir, w, h, board) {
        const along = (dir % 2 === 0) ? [1, 0] : [0, 1];
        const half = (w - 1) / 2 | 0;
        for (let i = -half; i <= half; i++) {
            const sx = x + along[0] * i, sz = z + along[1] * i;
            this.box(sx, y, sz, sx, y + h - 1, sz, board || 'oak_planks');
        }
        // legs under the two ends
        this.box(x + along[0] * -half, y - 1, z + along[1] * -half, x + along[0] * -half, y - 1, z + along[1] * -half, 'oak_log');
        this.box(x + along[0] * half, y - 1, z + along[1] * half, x + along[0] * half, y - 1, z + along[1] * half, 'oak_log');
    }
}

/* Rotation for a panel facing a cardinal direction. A plane's normal
   starts at +z, which is south — so south is the zero, not north. */
const FACE = { north: Math.PI, east: Math.PI / 2, south: 0, west: -Math.PI / 2 };
/* nudge a panel just off the block face so it never z-fights */
const OFF = 0.53;

export function buildWorld() {
    const w = new World();

    spawnPlaza(w);
    roads(w);
    railYard(w);
    projectVillage(w);
    workshop(w);
    trophyHall(w);
    contactPortal(w);
    scenery(w);

    return w;
}

/* ============================================================
   SPAWN PLAZA — where you land, and the signpost that explains
   where everything else is.
   ============================================================ */
function spawnPlaza(w) {
    const R = 10;
    // raised stone plaza with a quartz rim and a diamond inlay
    for (let x = -R; x <= R; x++)
        for (let z = -R; z <= R; z++) {
            const m = Math.abs(x) + Math.abs(z);
            if (m > R + 4) continue;
            let b = 'stone_bricks';
            if (Math.abs(x) === R || Math.abs(z) === R || m === R + 4) b = 'quartz';
            else if (m % 4 === 0) b = 'smooth_stone';
            w.set(x, 0, z, b);
        }

    // centre podium
    w.box(-2, 1, -2, 2, 1, 2, 'quartz');
    w.box(-1, 2, -1, 1, 2, 1, 'smooth_stone');
    w.set(0, 3, 0, 'gold_block');
    w.set(0, 4, 0, 'sea_lantern');
    w.lamp(0, 5, 0, 0xbfe6ff, 1.4);

    // corner pillars
    for (const [px, pz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
        w.box(px, 1, pz, px, 4, pz, 'stone_bricks');
        w.set(px, 5, pz, 'glowstone');
        w.lamp(px, 5, pz, 0xffce87, 1.1);
    }

    // the floating title over the podium
    w.panel(0, 8.4, 0, FACE.north, 10, (t) => ([
        { t: t('hero.title'), size: 66, color: '#FFE9A8' },
        { t: t('hero.role'), size: 40, color: '#DFF3FF' },
        { t: t('path.loc'), size: 32, color: '#AFC6DA' },
    ]), { billboard: true, glow: true });

    // the "you are here" board — you spawn south of it looking north,
    // so it has to face south, back down the road at you
    w.signpost(0, 2, -9, 0, 9, 3, 'spruce_planks');
    w.panel(0, 3.4, -9 + OFF, FACE.south, 8.4, (t) => ([
        { t: t('hero.status'), size: 40, color: '#9BE88C' },
        { t: t('ui.hint'), size: 34, color: '#FFFFFF' },
    ]), { maxH: 2.7 });
    w.spot('welcome', 'sign', 0, 3, -9);

    /* Four direction posts on the rim. Each faces *inward*, so it is
       readable from the middle of the plaza — and each sits beside its
       road rather than in it, or it would block the view straight down. */
    const dirs = [
        { area: 'path', x: -4, z: -12, face: FACE.south, off: [0, OFF] },
        { area: 'work', x: 12, z: -4, face: FACE.west, off: [-OFF, 0] },
        { area: 'about', x: -12, z: 4, face: FACE.east, off: [OFF, 0] },
        { area: 'awards', x: 4, z: 12, face: FACE.north, off: [0, -OFF] },
    ];
    for (const d of dirs) {
        w.box(d.x, 0, d.z, d.x, 2, d.z, 'oak_log');
        w.box(d.x, 3, d.z, d.x, 3, d.z, 'oak_planks');
        w.panel(d.x + d.off[0], 3.5, d.z + d.off[1], d.face, 4.6,
            (t) => ([{ t: '↑ ' + t('area.' + d.area), size: 44, color: '#FFF4CF' }]));
    }
}

/* ============================================================
   ROADS — dirt paths radiating from the plaza.
   ============================================================ */
function roads(w) {
    w.decal(-2, -34, 1, -10, 'path');     // north, to the rail yard
    w.decal(-2, 10, 1, 30, 'path');       // south, to the trophies
    w.decal(10, -2, 75, 1, 'path');       // east, through the village
    w.decal(-62, -2, -10, 1, 'path');     // west, to the workshop
    w.decal(-2, 50, 1, 63, 'path');       // south again, out to the portal
}

/* ============================================================
   RAIL YARD — experience, newest first: you walk under the NextEra
   gate (the current job) to reach the SAR station (the co-op).
   ============================================================ */
function railYard(w) {
    const TRACK_Z = -46;
    const [now, coop] = EXPERIENCE;

    currentJobGate(w, now);

    // ballast and track, running the width of the map
    w.decal(-40, TRACK_Z - 1, 40, TRACK_Z + 1, 'rail');

    // platform slab
    w.box(-18, 0, -43, 14, 0, -36, 'smooth_stone');
    w.box(-18, 0, -44, 14, 0, -44, 'stone_bricks');       // platform edge
    // steps up from the road
    w.box(-2, 0, -35, 1, 0, -35, 'smooth_stone');

    // canopy: pillars + roof
    for (const px of [-17, -11, -5, 1, 7, 13]) {
        for (const pz of [-42, -37]) {
            w.box(px, 1, pz, px, 4, pz, 'stone_bricks');
        }
    }
    w.box(-18, 5, -43, 14, 5, -36, 'spruce_planks');
    w.box(-18, 6, -40, 14, 6, -39, 'spruce_planks');       // ridge
    for (const px of [-17, -11, -5, 1, 7, 13]) {
        w.set(px, 4, -42, 'glowstone'); w.lamp(px, 4, -42, 0xffce87, .8);
        w.set(px, 4, -37, 'glowstone'); w.lamp(px, 4, -37, 0xffce87, .8);
    }

    // station house at the west end
    w.walls(-30, 1, -43, -21, 5, -36, 'stone_bricks');
    w.box(-30, 0, -43, -21, 0, -36, 'smooth_stone');
    w.box(-31, 6, -44, -20, 6, -35, 'spruce_planks');
    w.box(-27, 1, -36, -24, 3, -36, null);                 // doorway
    for (let x = -29; x <= -22; x += 2) {                   // windows
        w.box(x, 3, -43, x, 4, -43, 'glass');
        w.box(x, 3, -36, x, 4, -36, 'glass');
    }
    w.box(-30, 4, -43, -21, 4, -43, 'quartz');             // trim course
    w.set(-25, 7, -40, 'glowstone'); w.lamp(-25, 7, -40, 0xffce87, 1);

    // ---- the train ----
    train(w, 2, TRACK_Z);

    /* The big experience board stands clear of the canopy, at the mouth
       of the platform, so you read it on the walk in rather than after
       ducking under a roof. */
    w.signpost(-2, 2, -33, 0, 13, 4, 'spruce_planks');
    w.panel(-2, 3.9, -33 + OFF, FACE.south, 12.4, (t) => ([
        { t: t(coop.tag), size: 30, color: '#D9C7A6' },
        { t: t(coop.org), size: 46, color: '#FFE9A8' },
        { t: t(coop.role), size: 38, color: '#CFE6FF' },
        { t: t(coop.date), size: 34, color: '#CFE6FF' },
        { t: t('ui.interact').toUpperCase() + '  [E]', size: 30, color: '#9BE88C' },
    ]), { maxH: 4.4 });
    w.spot(coop.id, 'sign', -2, 3, -33);

    // ---- Jubail Industrial College, east of the yard ----
    const cx = 26, cz = -40;
    w.box(cx - 7, 0, cz - 5, cx + 7, 0, cz + 5, 'quartz');
    w.walls(cx - 7, 1, cz - 5, cx + 7, 5, cz + 5, 'quartz');
    w.box(cx - 2, 1, cz + 5, cx + 1, 3, cz + 5, null);      // entrance
    w.box(cx - 8, 6, cz - 6, cx + 8, 6, cz + 6, 'white');
    for (let x = cx - 5; x <= cx + 5; x += 2) w.box(x, 3, cz - 5, x, 4, cz - 5, 'glass');
    // bookshelf interior + tower
    w.box(cx - 6, 1, cz - 4, cx + 6, 2, cz - 4, 'bookshelf');
    w.box(cx - 1, 7, cz - 1, cx + 1, 11, cz + 1, 'quartz');
    w.box(cx - 1, 12, cz - 1, cx + 1, 12, cz + 1, 'lapis_block');
    w.set(cx, 13, cz, 'glowstone'); w.lamp(cx, 13, cz, 0xcfe0ff, 1.2);

    w.signpost(cx, 2, cz + 7, 2, 9, 3, 'oak_planks');
    w.panel(cx, 3.4, cz + 7 + OFF, FACE.south, 8.4, (t) => ([
        { t: t('path.o2'), size: 46, color: '#FFE9A8' },
        { t: t('path.col') + '  ·  ' + t('path.d2'), size: 34, color: '#CFE6FF' },
    ]));
    w.spot('college', 'sign', cx, 3, cz + 7);

    // area marker seen from the road
    w.panel(0, 8.6, -30, FACE.north, 7,
        (t) => ([{ t: t('area.path'), size: 56, color: '#FFF4CF' }]), { billboard: true, glow: true });
}

/* NextEra — a glass-and-iron gate across the road. The beam sits high
   enough to walk under and low enough to read on the way in. */
function currentJobGate(w, job) {
    const z = -27;
    for (const x0 of [-8, 5]) {
        w.box(x0, 0, z - 1, x0 + 2, 0, z + 1, 'smooth_stone');
        w.box(x0, 1, z - 1, x0 + 2, 9, z + 1, 'iron_block');
        w.box(x0 + 1, 1, z + 1, x0 + 1, 8, z + 1, 'cyan');       // lit seam
        w.box(x0, 10, z - 1, x0 + 2, 10, z + 1, 'diamond_block');
        w.set(x0 + 1, 11, z, 'sea_lantern');
        w.lamp(x0 + 1, 8, z + 1, 0xbfe6ff, 1.2);
    }
    w.box(-5, 5, z, 4, 8, z, 'blue');
    w.box(-5, 9, z, 4, 9, z, 'iron_block');

    w.panel(-0.5, 7, z + OFF, FACE.south, 9.6, (t) => ([
        { t: t(job.tag), size: 32, color: '#9BE88C' },
        { t: t(job.org), size: 44, color: '#FFE9A8' },
        { t: t(job.role), size: 40, color: '#FFFFFF' },
        { t: t(job.date), size: 34, color: '#CFE6FF' },
    ]), { maxH: 3.8 });
    w.spot(job.id, 'sign', -0.5, 5, z);

    // a reading stand at eye level, beside the road
    w.set(3, 0, z + 3, 'iron_block');
    w.set(3, 1, z + 3, 'diamond_block');
    w.panel(3, 1.5, z + 3 + OFF, FACE.south, 0.96,
        (t) => ([{ t: t('ui.interact').toUpperCase() + ' [E]', size: 96, color: '#FFFFFF' }]));
    w.spot(job.id, 'sign', 3, 1, z + 3);
}

/* a three-wide locomotive and two wagons sitting on the track */
function train(w, x0, tz) {
    const body = (a, b, blk, roof) => {
        w.box(a, 1, tz - 1, b, 3, tz + 1, blk);
        w.box(a, 4, tz - 1, b, 4, tz + 1, roof || 'black');
        // window band on both flanks
        w.box(a + 1, 3, tz - 1, b - 1, 3, tz - 1, 'glass');
        w.box(a + 1, 3, tz + 1, b - 1, 3, tz + 1, 'glass');
        // wheels
        for (let x = a + 1; x <= b - 1; x += 3) {
            w.set(x, 0, tz - 1, 'black'); w.set(x, 0, tz + 1, 'black');
        }
    };

    // locomotive
    body(x0, x0 + 8, 'white', 'blue');
    w.box(x0, 1, tz - 1, x0, 4, tz + 1, 'blue');            // nose
    w.set(x0 - 1, 2, tz, 'glowstone');                       // headlamp
    w.lamp(x0 - 1, 2, tz, 0xfff0c0, 1.4);
    w.box(x0 + 3, 5, tz - 1, x0 + 5, 5, tz + 1, 'iron_block');

    // two wagons carrying cargo
    for (let i = 0; i < 2; i++) {
        const a = x0 + 10 + i * 10;
        w.box(a, 1, tz - 1, a + 8, 2, tz + 1, 'iron_block');
        w.walls(a, 3, tz - 1, a + 8, 3, tz + 1, 'iron_block');
        // the cargo itself
        const load = i === 0 ? 'coal_ore' : 'oak_planks';
        w.box(a + 1, 3, tz, a + 7, 3, tz, load);
        for (let x = a + 1; x <= a + 7; x += 3) {
            w.set(x, 0, tz - 1, 'black'); w.set(x, 0, tz + 1, 'black');
        }
    }
}

/* ============================================================
   PROJECT VILLAGE — one plot per project, five each side of the
   road, selected work nearest spawn. Every plot has a chest you open to read the project.
   ============================================================ */
function projectVillage(w) {
    const XS = [19, 32, 45, 58, 71];

    PROJECTS.forEach((p, i) => {
        const x = XS[i >> 1];
        const north = (i % 2 === 0);
        const z = north ? -13 : 13;
        plot(w, p, x, z, north);
    });

    w.panel(14, 7.5, 0, FACE.east, 7,
        (t) => ([{ t: t('area.work'), size: 56, color: '#FFF4CF' }]), { billboard: true, glow: true });
}

function plot(w, p, cx, cz, north) {
    const P = THEMES[p.theme] || THEMES.old;
    const front = north ? cz + 5 : cz - 5;     // the road-facing edge
    const face = north ? FACE.south : FACE.north;
    const dz = north ? 1 : -1;

    // ground pad
    w.box(cx - 6, 0, cz - 5, cx + 6, 0, cz + 5, P.pad);

    // the build
    P.build(w, cx, cz, north);

    // lanterns either side of the entrance
    w.lantern(cx - 5, front, 3);
    w.lantern(cx + 5, front, 3);

    // chest on a pedestal, facing the road
    const chestZ = front + dz * 2;
    w.set(cx, 0, chestZ, P.pad === 'grass' ? 'dirt' : P.pad);
    w.set(cx, 1, chestZ, 'chest', north ? 2 : 0);
    w.spot(p.id, 'chest', cx, 1, chestZ);

    // hanging name board above the chest
    w.box(cx - 3, 4, chestZ, cx + 3, 4, chestZ, 'oak_log');
    w.box(cx - 2, 3, chestZ, cx + 2, 3, chestZ, 'spruce_planks');
    w.panel(cx, 3.5, chestZ + dz * OFF, face, 5.6, (t, lang) => ([
        { t: p.n + '  ' + p[lang].name, size: 40, color: p.featured ? '#FFE08A' : '#FFFFFF' },
    ]));
}

/* Each theme is a palette plus a little build. They are meant to
   read at a glance from the road: you should be able to guess which
   project a plot is before you open the chest. */
const THEMES = {
    /* Harf — one intake, three routes of rising cost */
    router: {
        pad: 'smooth_stone',
        build(w, x, z) {
            w.box(x - 1, 1, z + 2, x + 1, 3, z + 3, 'quartz');       // intake
            w.set(x, 4, z + 2, 'sea_lantern');
            w.lamp(x, 4, z + 2, 0xbfe6ff, 1);
            w.box(x - 4, 1, z, x + 4, 1, z, 'gold_block');           // the split
            w.box(x, 1, z, x, 1, z + 1, 'gold_block');
            [['emerald_block', 3], ['yellow', 6], ['redstone_block', 9]].forEach(([b, h], i) => {
                const px = x - 4 + i * 4;
                w.box(px - 1, 1, z - 4, px + 1, h, z - 2, b);
                w.set(px, 1, z - 1, 'gold_block');
                w.set(px, h + 1, z - 3, 'glowstone');
                w.lamp(px, h + 1, z - 3, 0xffce87, .8);
            });
        },
    },
    /* Lughati — a speech bubble, mid-sentence */
    speech: {
        pad: 'quartz',
        build(w, x, z) {
            w.box(x - 5, 4, z, x + 5, 9, z, 'white');
            w.box(x - 4, 3, z, x + 4, 10, z, 'white');
            w.box(x - 3, 2, z, x - 1, 2, z, 'white');                // tail
            w.box(x - 3, 1, z, x - 3, 1, z, 'white');
            for (const s of [-1, 1])                                 // three dots, both sides
                ['blue', 'red', 'orange'].forEach((b, i) =>
                    w.box(x - 3 + i * 3, 6, z + s, x - 3 + i * 3, 7, z + s, b));
            w.box(x + 2, 1, z - 2, x + 4, 1, z + 2, 'bookshelf');
            w.lamp(x, 7, z + 2, 0xffe2b0, 1.2);
            w.lamp(x, 7, z - 2, 0xffe2b0, 1.2);
        },
    },
    /* SAR train app — signal box in iron and stone */
    rail: {
        pad: 'gravel',
        build(w, x, z) {
            w.walls(x - 4, 1, z - 3, x + 4, 4, z + 3, 'stone_bricks');
            w.box(x - 4, 5, z - 4, x + 4, 5, z + 4, 'iron_block');
            w.box(x - 1, 1, z + 3, x + 1, 3, z + 3, null);
            w.box(x - 3, 3, z - 3, x + 3, 3, z - 3, 'glass');
            w.box(x + 3, 6, z, x + 3, 10, z, 'iron_block');       // signal mast
            w.set(x + 3, 11, z, 'redstone_block');
            w.set(x + 3, 12, z, 'green');
            w.lamp(x + 3, 11, z, 0xff5a4a, 1);
            w.decal(x - 6, z - 5, x + 6, z - 4, 'rail');
        },
    },
    /* Job Radar — a redstone antenna that scans */
    redstone: {
        pad: 'black',
        build(w, x, z) {
            w.box(x - 3, 1, z - 3, x + 3, 2, z + 3, 'black');
            w.walls(x - 3, 3, z - 3, x + 3, 4, z + 3, 'redstone_block');
            w.box(x - 1, 5, z - 1, x + 1, 9, z + 1, 'iron_block');
            w.box(x - 2, 10, z - 2, x + 2, 10, z + 2, 'iron_block');
            w.box(x - 3, 11, z - 3, x + 3, 11, z + 3, 'glass');   // dish
            w.set(x, 12, z, 'redstone_block');
            w.set(x, 13, z, 'glowstone');
            w.lamp(x, 13, z, 0xff6a55, 1.3);
        },
    },
    /* Retinopathy model — a clean lab with a glass dome */
    lab: {
        pad: 'quartz',
        build(w, x, z) {
            w.walls(x - 4, 1, z - 4, x + 4, 3, z + 4, 'quartz');
            w.box(x - 1, 1, z + 4, x + 1, 2, z + 4, null);
            w.box(x - 4, 4, z - 4, x + 4, 4, z + 4, 'white');
            // dome
            w.box(x - 2, 5, z - 2, x + 2, 5, z + 2, 'glass');
            w.box(x - 1, 6, z - 1, x + 1, 6, z + 1, 'glass');
            w.set(x, 7, z, 'diamond_block');
            w.lamp(x, 7, z, 0x9ff0ea, 1.2);
            // an eye picked out on the floor
            w.box(x - 3, 1, z - 1, x + 3, 1, z + 1, 'white');
            w.box(x - 1, 1, z - 1, x + 1, 1, z + 1, 'lapis_block');
            w.set(x, 1, z, 'black');
        },
    },
    /* BookFlow — a booking hall lined with shelves */
    book: {
        pad: 'oak_planks',
        build(w, x, z) {
            w.walls(x - 4, 1, z - 4, x + 4, 4, z + 4, 'oak_planks');
            w.box(x - 1, 1, z + 4, x + 1, 3, z + 4, null);
            w.box(x - 5, 5, z - 5, x + 5, 5, z + 5, 'spruce_planks');
            w.box(x - 3, 1, z - 4, x + 3, 3, z - 4, 'bookshelf');
            w.box(x - 4, 1, z - 3, x - 4, 3, z + 3, 'bookshelf');
            w.box(x + 4, 1, z - 3, x + 4, 3, z + 3, 'bookshelf');
            w.set(x, 6, z, 'sea_lantern');
            w.lamp(x, 6, z, 0xbfe6ff, 1);
        },
    },
    /* Portfolio UI — a colour-swatch monolith */
    design: {
        pad: 'white',
        build(w, x, z) {
            const cols = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple'];
            cols.forEach((c, i) => {
                const px = x - 3 + i;
                w.box(px, 1, z - 1, px, 2 + (i % 3) * 2, z + 1, c);
            });
            w.box(x - 4, 1, z - 3, x + 4, 1, z - 3, 'white');
            w.box(x - 4, 1, z + 3, x + 4, 1, z + 3, 'white');
            w.lantern(x - 4, z, 4, 'quartz');
            w.lantern(x + 4, z, 4, 'quartz');
        },
    },
    /* Plant watering — a small irrigated farm */
    farm: {
        pad: 'dirt',
        build(w, x, z, north) {
            w.decal(x - 4, z - 1, x + 4, z + 1, 'water', 0.02);
            for (let i = -4; i <= 4; i++) {
                if (i >= -1 && i <= 1) continue;
                w.box(x + i, 1, z - 4, x + i, 1, z - 2, 'green');
                w.box(x + i, 1, z + 2, x + i, 1, z + 4, 'green');
            }
            w.box(x - 5, 1, z - 5, x + 5, 1, z - 5, 'oak_log');
            w.box(x - 5, 1, z + 5, x + 5, 1, z + 5, 'oak_log');
            // the sensor mast
            w.box(x, 1, z + (north ? -4 : 4), x, 5, z + (north ? -4 : 4), 'iron_block');
            w.set(x, 6, z + (north ? -4 : 4), 'sea_lantern');
            w.lamp(x, 6, z + (north ? -4 : 4), 0x9fe8ff, 1);
        },
    },
    /* Wikipedia redesign — an open book, two white pages */
    wiki: {
        pad: 'white',
        build(w, x, z) {
            w.box(x - 5, 1, z - 3, x - 1, 1, z + 3, 'white');
            w.box(x + 1, 1, z - 3, x + 5, 1, z + 3, 'white');
            w.box(x - 5, 2, z - 3, x - 3, 2, z + 3, 'white');
            w.box(x + 3, 2, z - 3, x + 5, 2, z + 3, 'white');
            w.box(x, 1, z - 3, x, 2, z + 3, 'black');            // spine
            for (let i = -2; i <= 2; i++) {                        // text lines
                w.set(x - 3, 2, z + i, 'black');
                w.set(x + 3, 2, z + i, 'black');
            }
            w.lantern(x - 6, z, 4, 'black');
            w.lantern(x + 6, z, 4, 'black');
        },
    },
    /* Portfolio v1 — the old cobble hut where it started */
    old: {
        pad: 'cobblestone',
        build(w, x, z) {
            w.walls(x - 3, 1, z - 3, x + 3, 3, z + 3, 'cobblestone');
            w.set(x - 2, 2, z - 3, 'mossy_cobble');
            w.set(x + 2, 3, z + 3, 'mossy_cobble');
            w.set(x - 3, 1, z + 1, 'mossy_cobble');
            w.box(x - 1, 1, z + 3, x, 2, z + 3, null);
            w.box(x - 4, 4, z - 4, x + 4, 4, z + 4, 'spruce_planks');
            w.box(x - 2, 5, z - 2, x + 2, 5, z + 2, 'spruce_planks');
            w.set(x, 6, z, 'glowstone');
            w.lamp(x, 6, z, 0xffb870, .9);
        },
    },
};

/* ============================================================
   WORKSHOP — the About section as a craft hall.
   ============================================================ */
function workshop(w) {
    const cx = -38, cz = 0;

    w.box(cx - 11, 0, cz - 9, cx + 9, 0, cz + 9, 'oak_planks');
    w.walls(cx - 11, 1, cz - 9, cx + 9, 5, cz + 9, 'oak_planks');
    // log posts at the corners and along the long walls
    for (const [px, pz] of [[cx - 11, cz - 9], [cx + 9, cz - 9], [cx - 11, cz + 9], [cx + 9, cz + 9]])
        w.box(px, 1, pz, px, 5, pz, 'oak_log');
    for (let z = cz - 5; z <= cz + 5; z += 5) {
        w.box(cx - 11, 1, z, cx - 11, 5, z, 'oak_log');
        w.box(cx + 9, 1, z, cx + 9, 5, z, 'oak_log');
    }
    w.box(cx + 9, 1, cz - 2, cx + 9, 3, cz + 2, null);        // road-side entrance
    w.box(cx - 12, 6, cz - 10, cx + 10, 6, cz + 10, 'spruce_planks');
    w.box(cx - 10, 7, cz - 8, cx + 8, 7, cz + 8, 'spruce_planks');

    // tall windows between the posts, so the hall is lit and legible
    for (let z = cz - 8; z <= cz + 8; z++) {
        if ((z - cz) % 5 === 0) continue;
        w.box(cx - 11, 3, z, cx - 11, 4, z, 'glass');
        if (z < cz - 2 || z > cz + 2) w.box(cx + 9, 3, z, cx + 9, 4, z, 'glass');
    }
    for (let x = cx - 9; x <= cx + 7; x += 2) {
        w.box(x, 4, cz - 9, x, 4, cz - 9, 'glass');
        w.box(x, 4, cz + 9, x, 4, cz + 9, 'glass');
    }

    // centrepiece: an oversized crafting table
    w.box(cx - 1, 1, cz - 1, cx + 1, 2, cz + 1, 'crafting');
    w.lamp(cx, 5, cz, 0xffd9a0, 1.4);
    w.set(cx, 5, cz, 'glowstone');

    // the three skill pillars, along the back wall
    SKILLS.forEach((s, i) => {
        const px = cx - 6 + i * 6;
        const pz = cz - 6;
        w.box(px - 2, 1, pz, px + 1, 4, pz + 1, s.block);
        w.set(px - 1, 5, pz, 'glowstone');
        w.lamp(px - 1, 5, pz, 0xffce87, .8);
        w.panel(px - .5, 3.2, pz + 1 + OFF, FACE.south, 3.8,
            (t) => ([
                { t: t(s.key), size: 44, color: '#FFF4CF' },
                { t: s.v, size: 30, color: '#DCE8F2' },
            ]));
    });

    // bookshelves along the flanks
    w.box(cx - 10, 1, cz + 8, cx + 8, 2, cz + 8, 'bookshelf');

    // the About board, hung on a partition facing the entrance
    w.box(cx + 4, 1, cz + 2, cx + 4, 4, cz + 6, 'spruce_planks');
    w.panel(cx + 4 + OFF, 3.2, cz + 4, FACE.east, 6.4, (t) => ([
        { t: t('about.label'), size: 34, color: '#9BE88C' },
        { t: t('about.lead'), size: 42, color: '#FFFFFF' },
        { t: t('ui.interact').toUpperCase() + '  [E]', size: 28, color: '#FFE08A' },
    ]));
    w.spot('about', 'sign', cx + 4, 3, cz + 4);

    w.panel(-14, 7.5, 0, FACE.west, 7,
        (t) => ([{ t: t('area.about'), size: 56, color: '#FFF4CF' }]), { billboard: true, glow: true });
}

/* ============================================================
   TROPHY HALL — achievements on pedestals, under a beacon.
   ============================================================ */
function trophyHall(w) {
    const cz = 41;

    w.box(-13, 0, cz - 9, 13, 0, cz + 9, 'quartz');
    w.walls(-13, 1, cz - 9, 13, 6, cz + 9, 'quartz');
    w.box(-3, 1, cz - 9, 3, 4, cz - 9, null);                  // open north front
    w.box(-3, 1, cz + 9, 3, 4, cz + 9, null);                  // and a way out south
    w.box(-14, 7, cz - 10, 14, 7, cz + 10, 'gold_block');
    w.box(-12, 8, cz - 8, 12, 8, cz + 8, 'quartz');

    for (let x = -11; x <= 11; x += 2) {
        w.box(x, 5, cz - 9, x, 5, cz - 9, 'gold_block');
        w.box(x, 5, cz + 9, x, 5, cz + 9, 'gold_block');
    }

    // beacon: a gold base under a glass block, with a beam above
    w.box(-2, 1, cz - 1, 2, 1, cz + 3, 'gold_block');
    w.box(-1, 2, cz, 1, 2, cz + 2, 'gold_block');
    w.set(0, 3, cz + 1, 'diamond_block');
    w.set(0, 4, cz + 1, 'glass');
    w.lamp(0, 5, cz + 1, 0xfff0c8, 2);
    w.beacon = { x: 0.5, z: cz + 1.5, y: 5 };

    const pedestal = (a, x, z, rotY, width, opts) => {
        w.box(x - 1, 1, z - 1, x + 1, 1, z + 1, 'smooth_stone');
        w.set(x, 2, z, 'quartz');
        w.set(x, 3, z, a.block);
        w.lamp(x, 4, z, a.win ? 0xffd76a : 0xbfd4e6, a.win ? 1.1 : .6);
        w.panel(x, 5.1, z, rotY, width, (t, lang) => ([
            { t: a[lang].t, size: 34, color: a.win ? '#FFE08A' : '#FFFFFF' },
            { t: a[lang].s, size: 27, color: '#C6D6E4' },
        ]), opts);
        w.spot(a.id, 'award', x, 3, z);
    };

    /* First places stand in a row facing the door. You enter heading
       south, so +x is on your left — hence the first one goes there. */
    AWARDS.filter(a => a.win).forEach((a, i) =>
        pedestal(a, 4 - i * 4, cz - 5, FACE.north, 3.8, { billboard: true, glow: true }));

    // certificates line the side walls, facing into the hall
    AWARDS.filter(a => !a.win).forEach((a, i) => {
        const left = i < 4;
        pedestal(a, left ? 10 : -10, cz - 6 + (left ? i : i - 4) * 4, left ? FACE.west : FACE.east, 3.7, { glow: true });
    });

    w.panel(0, 8.6, cz - 12, FACE.north, 7,
        (t) => ([{ t: t('area.awards'), size: 56, color: '#FFF4CF' }]), { billboard: true, glow: true });
}

/* ============================================================
   CONTACT PORTAL — the way out of the world, and the way to
   reach him.
   ============================================================ */
function contactPortal(w) {
    const cz = 66;

    w.box(-8, 0, cz - 6, 8, 0, cz + 5, 'netherrack');
    w.box(-5, 0, cz - 3, 5, 0, cz + 3, 'obsidian');

    // a tall frame, so it still reads as the destination from the road
    w.box(-2, 1, cz, 2, 1, cz, 'obsidian');
    w.box(-2, 8, cz, 2, 8, cz, 'obsidian');
    w.box(-2, 1, cz, -2, 8, cz, 'obsidian');
    w.box(2, 1, cz, 2, 8, cz, 'obsidian');
    w.box(-1, 2, cz, 1, 7, cz, 'portal');

    for (const px of [-5, 5]) {
        w.box(px, 1, cz - 2, px, 3, cz - 2, 'obsidian');
        w.set(px, 4, cz - 2, 'glowstone');
        w.lamp(px, 4, cz - 2, 0xc07aff, 1.2);
    }
    w.lamp(0, 5, cz, 0xa855f7, 2.4);

    /* The sign sits low and stays short: at eye level you read it, and
       the portal still rises above it instead of being walled off. */
    w.signpost(0, 1, cz - 6, 0, 7, 2, 'obsidian');
    w.panel(0, 2.0, cz - 6 - OFF, FACE.north, 6.6, (t) => ([
        { t: t('contact.title'), size: 46, color: '#E9C7FF' },
        { t: t('ui.open').toUpperCase() + '  [E]', size: 30, color: '#9BE88C' },
    ]), { maxH: 2.2 });
    w.spot('contact', 'sign', 0, 2, cz - 6);
    w.spot('contact', 'portal', 0, 3, cz);        // or just walk into it
}

/* ============================================================
   SCENERY — trees, a pond, and a rim of bedrock so the world
   has an edge you can see rather than an invisible wall.
   ============================================================ */
function scenery(w) {
    const spots = [
        [-24, 16], [-30, 24], [-18, 26], [-34, -14], [-24, -20], [-44, 14],
        [22, 26], [30, 22], [16, 30], [44, 26], [56, 24], [34, -26], [50, -22],
        [-52, -4], [-50, 12], [18, -26], [-14, 20], [12, 22], [-12, -22], [15, -22],
        [52, 32], [66, -26], [-58, 20], [-46, -26], [26, 34], [-26, 34],
    ];
    spots.forEach(([x, z], i) => w.tree(x, z, i % 4 === 0));

    // a pond west of the plaza — decals only, so it stays flush with
    // the grass instead of standing on it. Sand ring, water middle.
    for (let x = -27; x <= -17; x++)
        for (let z = 5; z <= 14; z++) {
            const d = Math.hypot(x + 22, z - 9.5);
            if (d < 3.6) w.decal(x, z, x, z, 'water', 0.02);
            else if (d < 4.8) w.decal(x, z, x, z, 'sand', 0.01);
        }

    /* Lanterns line the roads, set well back from the edge. They used to
       sit two blocks off the path and kept cropping up in front of the
       signs you were walking towards. */
    const clearOfSigns = (x, z) => !(Math.abs(x) < 9 && z < -20 && z > -38);
    for (let z = -24; z <= 36; z += 14) {
        if (Math.abs(z) < 14) continue;
        if (clearOfSigns(5, z)) w.lantern(5, z, 3);
        if (clearOfSigns(-5, z)) w.lantern(-5, z, 3);
    }
    for (let x = -56; x <= 56; x += 14) {
        if (Math.abs(x) < 14) continue;
        w.lantern(x, 5, 3); w.lantern(x, -5, 3);
    }
    for (let z = 52; z <= 60; z += 8) { w.lantern(5, z, 3); w.lantern(-5, z, 3); }

    // world edge
    const E = 78;
    for (let i = -E; i <= E; i++) {
        w.set(i, 0, -E, 'bedrock'); w.set(i, 0, E, 'bedrock');
        w.set(-E, 0, i, 'bedrock'); w.set(E, 0, i, 'bedrock');
        if (i % 6 === 0) {
            w.set(i, 1, -E, 'bedrock'); w.set(i, 1, E, 'bedrock');
            w.set(-E, 1, i, 'bedrock'); w.set(E, 1, i, 'bedrock');
        }
    }
    w.edge = E;
}

export { AREAS };
