/* ============================================================
   TEXTURES — every block face is drawn here at runtime.
   16x16 canvases, seeded noise, nearest-neighbour filtering.
   No image files ship with this project: the whole world is
   painted from scratch on load, so nothing is copied from
   anywhere and there is nothing to download.
   ============================================================ */

const S = 16;                       // texture edge, in pixels

/* deterministic PRNG — same seed, same block, every reload */
function rng(seed) {
    let a = seed >>> 0;
    return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function surface(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size || S;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return { c, x };
}

/* --- tiny painting helpers, all in texel units --- */
const fill = (x, col) => { x.fillStyle = col; x.fillRect(0, 0, S, S); };
const rect = (x, px, py, w, h, col) => { x.fillStyle = col; x.fillRect(px, py, w, h); };
const dot = (x, px, py, col) => { x.fillStyle = col; x.fillRect(px, py, 1, 1); };

/* scatter single texels from a palette across the whole face */
function speckle(x, r, cols, amount) {
    for (let i = 0; i < S * S * amount; i++) {
        dot(x, (r() * S) | 0, (r() * S) | 0, cols[(r() * cols.length) | 0]);
    }
}

/* ============================================================
   PAINTERS — one per face. Key names are what world.js asks for.
   ============================================================ */
const PAINT = {

    /* ---------- ground ---------- */
    grass_top(x, r) {
        fill(x, '#5E9E3D');
        speckle(x, r, ['#6FB04A', '#4F8A33', '#78BB52', '#568F37'], 1.6);
    },
    grass_side(x, r) {
        fill(x, '#7B5B3F');
        speckle(x, r, ['#6A4E36', '#8B6949', '#5E442F'], 1.2);
        // the grass lip that hangs over the dirt, with a ragged edge
        rect(x, 0, 0, S, 3, '#5E9E3D');
        for (let i = 0; i < S; i++) {
            const d = 3 + ((r() * 2.4) | 0);
            rect(x, i, 3, 1, d - 3, '#568F37');
        }
        speckle(x, r, ['#6FB04A'], 0.35);
    },
    dirt(x, r) {
        fill(x, '#7B5B3F');
        speckle(x, r, ['#6A4E36', '#8B6949', '#5E442F', '#916F4E'], 1.8);
    },
    path(x, r) {
        fill(x, '#9A7B4F');
        speckle(x, r, ['#8B6E45', '#A98A5C', '#7D6340'], 1.5);
    },
    sand(x, r) {
        fill(x, '#DBCB92');
        speckle(x, r, ['#D2C186', '#E4D6A2', '#C9B87C'], 1.4);
    },
    gravel(x, r) {
        fill(x, '#8A8078');
        speckle(x, r, ['#6E655E', '#9E948B', '#7C736B', '#B0A69C'], 2.4);
    },

    /* ---------- stone family ---------- */
    stone(x, r) {
        fill(x, '#8A8A8A');
        speckle(x, r, ['#7E7E7E', '#969696', '#757575'], 1.8);
    },
    cobblestone(x, r) {
        fill(x, '#5A5A5A');                       // mortar showing through
        // irregular clustered pebbles
        for (let cy = 0; cy < S; cy += 4) {
            for (let cx = 0; cx < S; cx += 4) {
                const w = 3 + ((r() * 1.6) | 0), h = 3 + ((r() * 1.6) | 0);
                const tone = ['#8C8C8C', '#7A7A7A', '#9A9A9A', '#6E6E6E'][(r() * 4) | 0];
                rect(x, cx + (r() * 1.2) | 0, cy + (r() * 1.2) | 0, w, h, tone);
            }
        }
        speckle(x, r, ['#6A6A6A', '#A0A0A0'], 0.8);
    },
    mossy_cobble(x, r) {
        PAINT.cobblestone(x, r);
        speckle(x, r, ['#4F7A3A', '#3F6630', '#5C8C44'], 1.1);
    },
    stone_bricks(x, r) {
        fill(x, '#7E7E7E');
        speckle(x, r, ['#8A8A8A', '#747474'], 1.0);
        rect(x, 0, 7, S, 1, '#5F5F5F');           // horizontal course
        rect(x, 7, 0, 1, 7, '#5F5F5F');           // staggered verticals
        rect(x, 11, 8, 1, 8, '#5F5F5F');
        rect(x, 3, 8, 1, 8, '#5F5F5F');
        rect(x, 0, 15, S, 1, '#5F5F5F');
    },
    smooth_stone(x, r) {
        fill(x, '#9B9B9B');
        speckle(x, r, ['#949494', '#A2A2A2'], 0.6);
    },
    bedrock(x, r) {
        fill(x, '#4A4A4A');
        for (let cy = 0; cy < S; cy += 4)
            for (let cx = 0; cx < S; cx += 4)
                rect(x, cx, cy, 4, 4, ['#3A3A3A', '#575757', '#2E2E2E', '#666'][(r() * 4) | 0]);
        speckle(x, r, ['#2A2A2A', '#707070'], 1.2);
    },
    obsidian(x, r) {
        fill(x, '#14101F');
        speckle(x, r, ['#241C36', '#1B1428', '#2E2447'], 1.6);
    },

    /* ---------- wood ---------- */
    oak_planks(x, r) {
        fill(x, '#A97C4E');
        for (let row = 0; row < 4; row++) {
            const y0 = row * 4;
            rect(x, 0, y0, S, 4, ['#A97C4E', '#B0834F', '#A17545'][(r() * 3) | 0]);
            rect(x, 0, y0 + 3, S, 1, '#8C6540');          // seam between planks
            for (let i = 0; i < 5; i++) {                  // grain flecks
                const gx = (r() * S) | 0;
                rect(x, gx, y0 + ((r() * 3) | 0), 1 + ((r() * 2) | 0), 1, '#966C42');
            }
        }
    },
    spruce_planks(x, r) {
        PAINT.oak_planks(x, r);
        x.fillStyle = 'rgba(60,34,14,0.5)';
        x.fillRect(0, 0, S, S);
    },
    oak_log(x, r) {
        fill(x, '#6B5334');
        for (let i = 0; i < S; i++) {                      // vertical bark streaks
            const tone = ['#5E4830', '#755B39', '#54402A', '#7E633E'][(r() * 4) | 0];
            rect(x, i, 0, 1, S, tone);
        }
        speckle(x, r, ['#4C3A26'], 0.6);
    },
    oak_log_top(x, r) {
        fill(x, '#B8945F');
        // concentric growth rings
        const cx = 8, cy = 8;
        for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
            const d = Math.hypot(px - cx + .5, py - cy + .5);
            if ((d | 0) % 3 === 0) dot(x, px, py, '#9C7B4B');
            if (d > 7.2) dot(x, px, py, '#6B5334');
        }
        speckle(x, r, ['#A98A57'], 0.4);
    },
    leaves(x, r) {
        fill(x, '#4A7A2E');
        speckle(x, r, ['#3E6826', '#568C36', '#2F5A1D', '#639C3E'], 3.0);
        for (let i = 0; i < 9; i++) dot(x, (r() * S) | 0, (r() * S) | 0, '#274D18');
    },
    bookshelf(x, r) {
        PAINT.oak_planks(x, r);
        rect(x, 0, 3, S, 10, '#6B4A2C');                   // the recess
        const spines = ['#9C3A34', '#3C64B8', '#4E8C3A', '#C2A23E', '#8A4BA8', '#B0653A'];
        let px = 0;
        while (px < S) {
            const w = 1 + ((r() * 2) | 0);
            const h = 6 + ((r() * 3) | 0);
            rect(x, px, 3 + (10 - h), w, h, spines[(r() * spines.length) | 0]);
            px += w + (r() < 0.3 ? 1 : 0);
        }
    },
    crafting_top(x, r) {
        PAINT.oak_planks(x, r);
        x.fillStyle = 'rgba(40,22,8,0.55)';
        for (let i = 1; i < 3; i++) { x.fillRect(i * 5, 0, 1, S); x.fillRect(0, i * 5, S, 1); }
        rect(x, 0, 0, S, 1, '#7A5533'); rect(x, 0, 15, S, 1, '#7A5533');
        rect(x, 0, 0, 1, S, '#7A5533'); rect(x, 15, 0, 1, S, '#7A5533');
    },
    crafting_side(x, r) {
        PAINT.oak_planks(x, r);
        rect(x, 2, 4, 5, 3, '#8A8A8A');                    // vague tool shapes
        rect(x, 4, 7, 1, 5, '#6B4A2C');
        rect(x, 9, 5, 4, 2, '#C2A23E');
        rect(x, 10, 7, 1, 4, '#6B4A2C');
    },

    /* ---------- ores & metals ---------- */
    gold_block(x, r) {
        fill(x, '#F0C838');
        speckle(x, r, ['#E0B62C', '#F8DA5C', '#D2A522'], 1.2);
        rect(x, 1, 1, 4, 2, '#FCE896');                    // specular corner
    },
    diamond_block(x, r) {
        fill(x, '#6FE0DA');
        speckle(x, r, ['#57CBC5', '#8CEDE8', '#45B4AE'], 1.2);
        rect(x, 1, 1, 3, 2, '#CFFAF7');
    },
    emerald_block(x, r) {
        fill(x, '#3DD96A');
        speckle(x, r, ['#2FBE58', '#5EE884', '#28A84A'], 1.2);
        rect(x, 1, 1, 3, 2, '#B4F7C8');
    },
    iron_block(x, r) {
        fill(x, '#D2D2D2');
        speckle(x, r, ['#C4C4C4', '#DEDEDE', '#B6B6B6'], 1.0);
    },
    lapis_block(x, r) {
        fill(x, '#2A4EA8');
        speckle(x, r, ['#1F3D8C', '#3A62C4', '#4C78D8'], 1.6);
    },
    redstone_block(x, r) {
        fill(x, '#A81A0F');
        speckle(x, r, ['#8C1109', '#C42A1C', '#701008'], 1.8);
    },
    coal_ore(x, r) {
        PAINT.stone(x, r);
        for (let i = 0; i < 5; i++) {
            const bx = (r() * 12) | 0, by = (r() * 12) | 0;
            rect(x, bx, by, 2 + ((r() * 2) | 0), 2 + ((r() * 2) | 0), '#20201F');
        }
    },
    diamond_ore(x, r) {
        PAINT.stone(x, r);
        for (let i = 0; i < 5; i++) {
            const bx = (r() * 12) | 0, by = (r() * 12) | 0;
            rect(x, bx, by, 2 + ((r() * 2) | 0), 2, '#5BD6D0');
            dot(x, bx, by, '#CFFAF7');
        }
    },
    quartz(x, r) {
        fill(x, '#EDE9E1');
        speckle(x, r, ['#E4DFD5', '#F5F2EC'], 0.8);
    },

    /* ---------- light ---------- */
    glowstone(x, r) {
        fill(x, '#F2C46B');
        speckle(x, r, ['#E0AE4E', '#FBE0A0', '#D69F3C'], 1.6);
        for (let i = 0; i < 6; i++) dot(x, (r() * S) | 0, (r() * S) | 0, '#FFF6D8');
    },
    sea_lantern(x, r) {
        fill(x, '#C9E7E4');
        speckle(x, r, ['#AFD8D4', '#E4F6F4'], 1.2);
        rect(x, 5, 5, 6, 6, '#EDFBFA');
    },

    /* ---------- misc build blocks ---------- */
    bricks(x, r) {
        fill(x, '#8A6152');                                // mortar
        const brick = ['#9A5741', '#A45F47', '#8E5039'];
        for (let row = 0; row < 4; row++) {
            const y0 = row * 4, off = row % 2 ? -4 : 0;
            for (let bx = off; bx < S; bx += 8)
                rect(x, bx, y0, 7, 3, brick[(r() * 3) | 0]);
        }
    },
    glass(x, r) {
        x.clearRect(0, 0, S, S);
        x.fillStyle = 'rgba(206,232,240,0.20)'; x.fillRect(0, 0, S, S);
        x.fillStyle = 'rgba(226,244,250,0.85)';
        x.fillRect(0, 0, S, 1); x.fillRect(0, 15, S, 1);
        x.fillRect(0, 0, 1, S); x.fillRect(15, 0, 1, S);
        x.fillStyle = 'rgba(255,255,255,0.55)';            // corner glint
        x.fillRect(3, 3, 4, 1); x.fillRect(3, 3, 1, 4);
    },
    water(x, r) {
        fill(x, '#2B6FCF');
        speckle(x, r, ['#2461BC', '#3A80DE', '#1F58AC'], 1.4);
    },
    netherrack(x, r) {
        fill(x, '#7A2A2A');
        speckle(x, r, ['#682020', '#8E3636', '#5A1A1A'], 2.2);
    },
    portal(x, r) {
        fill(x, '#7B2FB0');
        speckle(x, r, ['#A24CD8', '#5B1F86', '#C273EE', '#48186B'], 2.6);
        for (let i = 0; i < 10; i++) dot(x, (r() * S) | 0, (r() * S) | 0, '#E2B8FF');
    },
    rail(x, r) {
        fill(x, '#6E655E');                                // ballast
        speckle(x, r, ['#5C544E', '#807870'], 1.4);
        for (let i = 0; i < S; i += 5) rect(x, 0, i, S, 2, '#6B4A2C');  // sleepers
        rect(x, 3, 0, 2, S, '#C6C6C6');                    // the two rails
        rect(x, 11, 0, 2, S, '#C6C6C6');
        rect(x, 3, 0, 1, S, '#E6E6E6');
        rect(x, 11, 0, 1, S, '#E6E6E6');
    },
    chest_front(x, r) {
        fill(x, '#8A6234');
        speckle(x, r, ['#7C5730', '#986D3B'], 0.8);
        rect(x, 0, 0, S, 5, '#95693A');                    // lid
        rect(x, 0, 5, S, 1, '#4E3520');                    // lid seam
        rect(x, 7, 4, 2, 4, '#3A3A3A');                    // latch plate
        rect(x, 7, 5, 2, 2, '#E0C25C');                    // gold catch
        rect(x, 0, 0, S, 1, '#5E4225'); rect(x, 0, 15, S, 1, '#5E4225');
        rect(x, 0, 0, 1, S, '#5E4225'); rect(x, 15, 0, 1, S, '#5E4225');
    },
    chest_side(x, r) {
        fill(x, '#8A6234');
        speckle(x, r, ['#7C5730', '#986D3B'], 0.8);
        rect(x, 0, 0, S, 5, '#95693A');
        rect(x, 0, 5, S, 1, '#4E3520');
        rect(x, 0, 0, S, 1, '#5E4225'); rect(x, 0, 15, S, 1, '#5E4225');
        rect(x, 0, 0, 1, S, '#5E4225'); rect(x, 15, 0, 1, S, '#5E4225');
    },
    chest_top(x, r) {
        fill(x, '#95693A');
        speckle(x, r, ['#8A6234', '#A0733F'], 0.8);
        rect(x, 0, 0, S, 1, '#5E4225'); rect(x, 0, 15, S, 1, '#5E4225');
        rect(x, 0, 0, 1, S, '#5E4225'); rect(x, 15, 0, 1, S, '#5E4225');
    },

    /* ---------- flat colours, for banners and accents ---------- */
    white(x, r) { fill(x, '#DDE2E4'); speckle(x, r, ['#D3D8DA', '#E8EDEF'], 0.6); },
    black(x, r) { fill(x, '#22262B'); speckle(x, r, ['#1B1F23', '#2A2F35'], 0.6); },
    red(x, r) { fill(x, '#B0413E'); speckle(x, r, ['#9E3A37', '#BE4A47'], 0.6); },
    blue(x, r) { fill(x, '#3C64B8'); speckle(x, r, ['#3459A6', '#4872C6'], 0.6); },
    green(x, r) { fill(x, '#4E8C3A'); speckle(x, r, ['#457E33', '#5A9A44'], 0.6); },
    yellow(x, r) { fill(x, '#E0B33A'); speckle(x, r, ['#CFA331', '#EDC24C'], 0.6); },
    orange(x, r) { fill(x, '#C4713A'); speckle(x, r, ['#B26633', '#D07E45'], 0.6); },
    purple(x, r) { fill(x, '#7B4BA8'); speckle(x, r, ['#6E4197', '#8A57B8'], 0.6); },
    cyan(x, r) { fill(x, '#3A93A8'); speckle(x, r, ['#348598', '#45A1B6'], 0.6); },
};

/* ============================================================
   BUILD — paint every face once, hand back THREE textures.
   ============================================================ */
export function buildTextures(THREE) {
    const out = {};
    let seed = 1;
    for (const name of Object.keys(PAINT)) {
        const { c, x } = surface(S);
        PAINT[name](x, rng(seed++ * 2654435761));
        const t = new THREE.CanvasTexture(c);
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.NearestMipmapNearestFilter;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        out[name] = t;
    }
    return out;
}

/* ============================================================
   TEXT — signs, hologram titles, item-frame plaques.
   Rendered smooth (not nearest) so long Arabic and English
   sentences stay readable, but kept the Minecraft way: a hard
   offset drop shadow, no anti-aliased glow.

   Arabic is drawn by the canvas text engine as whole strings,
   which keeps the letters joined. Wrapping below splits on
   spaces only — never per character.
   ============================================================ */
export function makeTextTexture(THREE, lines, opts = {}) {
    const o = Object.assign({
        w: 512, pad: 26, size: 46, lineGap: 1.28,
        bg: 'rgba(0,0,0,0)', color: '#FFFFFF', shadow: '#3A3A3A',
        align: 'center', rtl: false, font: null, weight: '700',
    }, opts);

    const arr = Array.isArray(lines) ? lines : [lines];
    const family = o.font || '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const measure = surface(4).x;

    /* Wrap by word so Arabic shaping is never broken. Each line is
       measured at its own size — measuring everything at the default
       would let a big heading run off the edge of the canvas. */
    const rows = [];
    for (const raw of arr) {
        const item = typeof raw === 'string' ? { t: raw } : raw;
        const size = item.size || o.size;
        measure.font = `${item.weight || o.weight} ${size}px ${family}`;
        const words = String(item.t).split(/\s+/).filter(Boolean);
        if (!words.length) { rows.push({ t: '', style: item, size }); continue; }
        let line = words[0];
        for (let i = 1; i < words.length; i++) {
            const test = line + ' ' + words[i];
            if (measure.measureText(test).width > o.w - o.pad * 2) {
                rows.push({ t: line, style: item, size }); line = words[i];
            } else line = test;
        }
        rows.push({ t: line, style: item, size });
    }

    const lh = (r) => Math.round(r.size * o.lineGap);
    const total = rows.reduce((s, r) => s + lh(r), 0);
    const h = Math.max(64, total + o.pad * 2);
    const { c, x } = surface(1);
    c.width = o.w; c.height = h;

    if (o.bg !== 'rgba(0,0,0,0)') { x.fillStyle = o.bg; x.fillRect(0, 0, o.w, h); }
    x.textBaseline = 'middle';

    let y = o.pad;
    for (const row of rows) {
        const st = row.style || {};
        x.font = `${st.weight || o.weight} ${row.size}px ${family}`;
        // a Latin-only row stays LTR on an Arabic board, or "C++" reads "++C"
        x.direction = o.rtl && /[\u0600-\u06FF]/.test(row.t) ? 'rtl' : 'ltr';
        const align = st.align || o.align;
        x.textAlign = align;
        const px = align === 'center' ? o.w / 2 : (align === 'right' ? o.w - o.pad : o.pad);
        const py = y + lh(row) / 2;
        const sh = st.shadow || o.shadow;
        if (sh) { x.fillStyle = sh; x.fillText(row.t, px + 3, py + 3); }
        x.fillStyle = st.color || o.color;
        x.fillText(row.t, px, py);
        y += lh(row);
    }

    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    return { texture: t, aspect: o.w / h };
}
