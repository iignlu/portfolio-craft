/* ============================================================
   ENGINE — turns the world description into something you can
   walk around in.

   Rendering: one InstancedMesh per block type. Blocks with all six
   neighbours filled are never emitted, and light is baked into
   per-instance colours, so there is not a single shadow map or
   real point light in the scene. That is what keeps ~20k blocks
   comfortable on a laptop.
   ============================================================ */

import * as THREE from '../vendor/three.module.js';
import { buildTextures, makeTextTexture } from './textures.js';

/* blocks whose six faces are not all the same texture */
const COMPOSITE = {
    grass: { top: 'grass_top', side: 'grass_side', bottom: 'dirt' },
    log: { top: 'oak_log_top', side: 'oak_log', bottom: 'oak_log_top' },
    crafting: { top: 'crafting_top', side: 'crafting_side', bottom: 'oak_planks' },
    chest: { top: 'chest_top', side: 'chest_side', bottom: 'chest_top', front: 'chest_front' },
};

/* you can see past these, so they never hide the block behind */
const NO_OCCLUDE = new Set(['glass', 'water', 'portal', 'leaves']);
/* and these actually blend */
const TRANSPARENT = new Set(['glass', 'water', 'portal']);
/* blocks that are their own light source and never darken */
const GLOWS = new Set(['glowstone', 'sea_lantern', 'portal', 'diamond_block', 'gold_block']);

/* Minecraft does not light blocks with lamps and normals — it multiplies
   each face by a fixed constant. Copying that is both cheaper and the
   only way to get the look right: flat, readable, no gradients. */
const FACE_SHADE = { px: 0.62, nx: 0.62, py: 1.0, ny: 0.48, pz: 0.80, nz: 0.80 };

const PLAYER = { radius: 0.32, height: 1.74, eye: 1.62 };
const GRAV = 27, JUMP = 8.6, WALK = 5.2, SPRINT = 9.0;

export class Engine {
    constructor(canvas, world) {
        this.canvas = canvas;
        this.world = world;
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(74, 1, 0.1, 420);

        this.tex = buildTextures(THREE);
        this.night = false;
        this.panelMeshes = [];
        this.billboards = [];
        this.instanced = [];
        this.decalMats = [];
        this.lampGrid = new Map();

        this.buildSky();
        this.buildGround();
        this.buildDecals();
        this.buildBlocks();
        this.buildBeacon();
        this.buildOutline();

        /* ---- player ---- */
        // land south of the plaza, looking north up the road into it
        this.pos = new THREE.Vector3(0, 0, 20);
        this.vel = new THREE.Vector3();
        this.yaw = 0; this.pitch = 0;
        this.grounded = false;
        this.stepLift = 0;
        this.bob = 0;
        this.keys = new Set();
        this.touchMove = { x: 0, y: 0 };
        this.lookDelta = { x: 0, y: 0 };
        this.active = null;
        this.clock = new THREE.Clock();

        this.setNight(false);
        this.resize();
    }

    /* ========================================================
       SKY — a gradient dome plus a flat blocky cloud layer.
       ======================================================== */
    buildSky() {
        const grad = (top, bottom) => {
            const c = document.createElement('canvas');
            c.width = 2; c.height = 256;
            const x = c.getContext('2d');
            const g = x.createLinearGradient(0, 0, 0, 256);
            g.addColorStop(0, top); g.addColorStop(0.55, bottom); g.addColorStop(1, bottom);
            x.fillStyle = g; x.fillRect(0, 0, 2, 256);
            const t = new THREE.CanvasTexture(c);
            t.colorSpace = THREE.SRGBColorSpace;
            return t;
        };
        this.skyDay = grad('#4C8FE0', '#B9DCF7');
        this.skyNight = grad('#070B18', '#152142');

        this.sky = new THREE.Mesh(
            new THREE.SphereGeometry(400, 24, 16),
            new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false })
        );
        this.scene.add(this.sky);

        // clouds: 16x16 cells of on/off, drawn big and soft-free
        const cc = document.createElement('canvas');
        cc.width = cc.height = 64;
        const cx = cc.getContext('2d');
        let s = 99;
        const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
        cx.clearRect(0, 0, 64, 64);
        cx.fillStyle = 'rgba(255,255,255,0.82)';
        for (let i = 0; i < 34; i++) {
            const bx = (rnd() * 56) | 0, by = (rnd() * 56) | 0;
            const bw = 4 + ((rnd() * 9) | 0), bh = 3 + ((rnd() * 7) | 0);
            cx.fillRect(bx, by, bw, bh);
        }
        const ct = new THREE.CanvasTexture(cc);
        ct.magFilter = THREE.NearestFilter;
        ct.wrapS = ct.wrapT = THREE.RepeatWrapping;
        ct.repeat.set(7, 7);
        ct.colorSpace = THREE.SRGBColorSpace;
        this.clouds = new THREE.Mesh(
            new THREE.PlaneGeometry(900, 900),
            new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, fog: false, opacity: 0.75 })
        );
        this.clouds.rotation.x = Math.PI / 2;
        this.clouds.position.y = 84;
        this.scene.add(this.clouds);
    }

    /* ========================================================
       GROUND — one plane, one tiled texture, two triangles.
       ======================================================== */
    buildGround() {
        const t = this.tex.grass_top.clone();
        t.needsUpdate = true;
        t.repeat.set(360, 360);
        this.groundMat = new THREE.MeshBasicMaterial({ map: t });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), this.groundMat);
        m.rotation.x = -Math.PI / 2;
        this.scene.add(m);
    }

    /* ========================================================
       DECALS — roads, rails, water. Merged per texture into one
       geometry, floated a hair above the grass.
       ======================================================== */
    buildDecals() {
        const byTex = new Map();
        for (const d of this.world.decals) {
            if (!byTex.has(d.tex)) byTex.set(d.tex, []);
            byTex.get(d.tex).push(d);
        }

        for (const [texName, list] of byTex) {
            const pos = [], uv = [], idx = [];
            let n = 0;
            for (const d of list) {
                // decal bounds are inclusive cell ranges; expand to cell edges
                const x0 = Math.min(d.x0, d.x1) - .5, x1 = Math.max(d.x0, d.x1) + .5;
                const z0 = Math.min(d.z0, d.z1) - .5, z1 = Math.max(d.z0, d.z1) + .5;
                const y = 0.015 + (d.lift || 0);
                pos.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1);
                const uw = x1 - x0, uh = z1 - z0;
                uv.push(0, 0, uw, 0, uw, uh, 0, uh);
                idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
                n += 4;
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            g.setIndex(idx);
            g.computeVertexNormals();

            const transparent = texName === 'water';
            const mat = new THREE.MeshBasicMaterial({
                map: this.tex[texName],
                transparent, opacity: transparent ? 0.86 : 1,
                depthWrite: !transparent,
                polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
            });
            this.decalMats.push(mat);
            this.scene.add(new THREE.Mesh(g, mat));
        }
    }

    /* a unit cube carrying Minecraft's per-face brightness in its
       vertex colours, so every instance gets it for free */
    shadedBox() {
        const g = new THREE.BoxGeometry(1, 1, 1);
        const order = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
        const col = new Float32Array(24 * 3);
        order.forEach((face, gi) => {
            const s = FACE_SHADE[face];
            for (let v = 0; v < 4; v++) {
                const i = (gi * 4 + v) * 3;
                col[i] = col[i + 1] = col[i + 2] = s;
            }
        });
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        return g;
    }

    /* material array in three's box-group order: +x -x +y -y +z -z */
    materialsFor(name) {
        const mk = (texName) => {
            const transparent = TRANSPARENT.has(texName) || TRANSPARENT.has(name);
            const o = { map: this.tex[texName], vertexColors: true, transparent };
            if (texName === 'water') o.opacity = 0.85;
            if (texName === 'glass') o.opacity = 0.92;
            return new THREE.MeshBasicMaterial(o);
        };
        const c = COMPOSITE[name];
        if (!c) { const m = mk(name); return [m, m, m, m, m, m]; }
        const side = mk(c.side), top = mk(c.top), bottom = mk(c.bottom);
        const front = c.front ? mk(c.front) : side;
        return [side, side, top, bottom, side, front];   // front sits on -z
    }

    /* ========================================================
       BLOCKS — cull, group, instance, then bake light.
       ======================================================== */
    buildBlocks() {
        const W = this.world;
        const solid = (x, y, z) => {
            if (y < 0) return true;                       // the ground counts
            const v = W.voxels.get(x + ',' + y + ',' + z);
            if (!v) return false;
            return !NO_OCCLUDE.has(v.b) && !COMPOSITE[v.b];
        };

        // lamps into a coarse grid so baking does not go quadratic
        for (const l of W.lamps) {
            const k = Math.floor(l.pos[0] / 8) + '|' + Math.floor(l.pos[2] / 8);
            if (!this.lampGrid.has(k)) this.lampGrid.set(k, []);
            this.lampGrid.get(k).push(l);
        }

        const groups = new Map();
        for (const [key, v] of W.voxels) {
            const [x, y, z] = key.split(',').map(Number);
            let open = 0;
            if (!solid(x + 1, y, z)) open++;
            if (!solid(x - 1, y, z)) open++;
            if (!solid(x, y + 1, z)) open++;
            if (!solid(x, y - 1, z)) open++;
            if (!solid(x, y, z + 1)) open++;
            if (!solid(x, y, z - 1)) open++;
            if (open === 0) continue;                     // fully buried, never seen
            if (!groups.has(v.b)) groups.set(v.b, []);
            groups.get(v.b).push({ x, y, z, rot: v.rot, open });
        }

        const geo = this.shadedBox();
        const dummy = new THREE.Object3D();

        for (const [name, list] of groups) {
            const mesh = new THREE.InstancedMesh(geo, this.materialsFor(name), list.length);
            mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
            list.forEach((b, i) => {
                dummy.position.set(b.x, b.y + 0.5, b.z);
                dummy.rotation.set(0, (b.rot || 0) * Math.PI / 2, 0);
                dummy.updateMatrix();
                mesh.setMatrixAt(i, dummy.matrix);
            });
            mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 3), 3);
            mesh.frustumCulled = false;                   // instances span the whole map
            this.scene.add(mesh);
            this.instanced.push({ mesh, list, name });
        }
    }

    /* how much lamp light reaches a point, 0..~1.6 */
    lampAt(x, y, z) {
        let sum = 0;
        const gx = Math.floor(x / 8), gz = Math.floor(z / 8);
        for (let ix = gx - 1; ix <= gx + 1; ix++)
            for (let iz = gz - 1; iz <= gz + 1; iz++) {
                const cell = this.lampGrid.get(ix + '|' + iz);
                if (!cell) continue;
                for (const l of cell) {
                    const dx = l.pos[0] - x, dy = l.pos[1] - y, dz = l.pos[2] - z;
                    const d2 = dx * dx + dy * dy + dz * dz;
                    if (d2 > 81) continue;                 // 9 block reach
                    const f = 1 - Math.sqrt(d2) / 9;
                    sum += f * f * l.power;
                }
            }
        return sum;
    }

    /* On top of the flat face shading, two cheap touches: blocks that
       are tucked into a corner sit slightly darker, and every lamp
       spills a warm pool onto whatever is near it. At night the base
       drops away and only those pools are left. */
    bakeLight() {
        const night = this.night;
        const base = night ? 0.36 : 1.0;
        const lampMix = night ? 1.05 : 0.26;
        const tint = night ? new THREE.Color(0.66, 0.74, 1.0) : new THREE.Color(1, 1, 1);
        const warm = new THREE.Color(1.0, 0.82, 0.58);
        const c = new THREE.Color();

        for (const { mesh, list, name } of this.instanced) {
            const arr = mesh.instanceColor.array;
            const glows = GLOWS.has(name);
            for (let i = 0; i < list.length; i++) {
                const b = list[i];
                if (glows) { arr[i * 3] = arr[i * 3 + 1] = arr[i * 3 + 2] = 1; continue; }
                const ao = 1 - 0.05 * (6 - b.open);
                const lamp = Math.min(this.lampAt(b.x, b.y + 0.5, b.z) * lampMix, 0.9);
                c.copy(tint).multiplyScalar(base * ao).lerp(warm, Math.min(lamp, 0.85));
                const lvl = Math.min(base * ao + lamp, 1.0);
                c.multiplyScalar(lvl / Math.max(c.r, c.g, c.b, 0.001));
                arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
            }
            mesh.instanceColor.needsUpdate = true;
        }
    }

    buildBeacon() {
        if (!this.world.beacon) return;
        const b = this.world.beacon;
        const g = new THREE.CylinderGeometry(0.55, 0.55, 120, 8, 1, true);
        const m = new THREE.MeshBasicMaterial({
            color: 0xfff4d0, transparent: true, opacity: 0.16,
            blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
        });
        this.beam = new THREE.Mesh(g, m);
        this.beam.position.set(b.x - 0.5, b.y + 60, b.z - 0.5);
        this.scene.add(this.beam);
    }

    /* the block-outline box that marks whatever you are aiming at */
    buildOutline() {
        const g = new THREE.BoxGeometry(1.14, 1.14, 1.14);
        this.outline = new THREE.LineSegments(
            new THREE.EdgesGeometry(g),
            new THREE.LineBasicMaterial({ color: 0x101010, transparent: true, opacity: 0.85, depthTest: true })
        );
        this.outline.visible = false;
        this.scene.add(this.outline);
    }

    /* ========================================================
       PANELS — every readable board in the world. Rebuilt from
       scratch when the language changes, because the text is
       baked into a texture.
       ======================================================== */
    buildPanels(t, lang) {
        for (const m of this.panelMeshes) {
            this.scene.remove(m);
            m.geometry.dispose();
            if (m.material.map) m.material.map.dispose();
            m.material.dispose();
        }
        this.panelMeshes = [];
        this.billboards = [];

        const rtl = lang === 'ar';
        for (const p of this.world.panels) {
            const lines = p.lines(t, lang);
            const { texture, aspect } = makeTextTexture(THREE, lines, {
                w: 560, rtl, align: 'center',
                size: 44, bg: p.opts.glow ? 'rgba(8,10,16,0.45)' : 'rgba(0,0,0,0)',
            });
            /* Keep a wordy sign from growing taller than the board it is
               mounted on: shrink the whole quad instead of overflowing. */
            let pw = p.w, h = p.w / aspect;
            const maxH = p.opts.maxH || p.w * 0.42;
            if (h > maxH) { const k = maxH / h; h = maxH; pw *= k; }

            const mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(pw, h),
                new THREE.MeshBasicMaterial({
                    map: texture, transparent: true, depthWrite: false,
                    // fixed signs are blank from behind, like real ones;
                    // billboards always face you so they need both sides
                    side: p.opts.billboard ? THREE.DoubleSide : THREE.FrontSide,
                    fog: !p.opts.glow,
                })
            );
            mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
            mesh.rotation.y = p.rotY;
            mesh.renderOrder = 3;
            this.scene.add(mesh);
            this.panelMeshes.push(mesh);
            if (p.opts.billboard) this.billboards.push(mesh);
        }
    }

    /* ========================================================
       DAY / NIGHT — a switch, not a cycle. Nothing in this world
       moves unless the player moves it.
       ======================================================== */
    setNight(on) {
        this.night = on;
        const fogCol = on ? 0x101a33 : 0xa8cdec;
        this.scene.fog = new THREE.Fog(fogCol, 70, 260);
        this.sky.material.map = on ? this.skyNight : this.skyDay;
        this.sky.material.needsUpdate = true;
        const groundTint = on ? 0x4a5878 : 0xffffff;
        if (this.groundMat) this.groundMat.color.setHex(groundTint);
        for (const m of this.decalMats) m.color.setHex(groundTint);
        this.clouds.material.opacity = on ? 0.25 : 0.75;
        this.clouds.material.color.setHex(on ? 0x8fa2c8 : 0xffffff);
        if (this.beam) this.beam.material.opacity = on ? 0.30 : 0.16;
        this.bakeLight();
    }

    /* ========================================================
       COLLISION
       ======================================================== */
    solidCell(cx, cy, cz) {
        if (cy < 0) return true;
        const v = this.world.voxels.get(cx + ',' + cy + ',' + cz);
        if (!v) return false;
        return v.b !== 'water' && v.b !== 'portal';        // you may step into those
    }

    hits(x, y, z) {
        const r = PLAYER.radius, h = PLAYER.height;
        const x0 = Math.round(x - r), x1 = Math.round(x + r);
        const z0 = Math.round(z - r), z1 = Math.round(z + r);
        const y0 = Math.floor(y + 0.001), y1 = Math.floor(y + h - 0.001);
        for (let cy = y0; cy <= y1; cy++)
            for (let cz = z0; cz <= z1; cz++)
                for (let cx = x0; cx <= x1; cx++)
                    if (this.solidCell(cx, cy, cz)) return true;
        return false;
    }

    /* Move one axis in small bites so a fast player cannot tunnel,
       and let them walk straight up a single block like in Minecraft. */
    slide(axis, dist) {
        if (!dist) return;
        const steps = Math.max(1, Math.ceil(Math.abs(dist) / 0.2));
        const inc = dist / steps;
        for (let i = 0; i < steps; i++) {
            const p = this.pos.clone();
            p[axis] += inc;
            if (!this.hits(p.x, p.y, p.z)) { this.pos.copy(p); continue; }

            if (axis === 'y') { this.vel.y = 0; if (inc < 0) this.grounded = true; return; }

            // blocked sideways — try stepping up onto it
            if (this.grounded) {
                const up = p.clone(); up.y += 1.02;
                if (!this.hits(up.x, up.y, up.z)) {
                    this.stepLift += up.y - this.pos.y;
                    this.pos.copy(up);
                    continue;
                }
            }
            this.vel[axis] = 0;
            return;
        }
    }

    /* ========================================================
       AIMING — what is the player looking at, if anything.
       Proximity plus view angle, which is far friendlier than a
       strict raycast when you are running past a chest.
       ======================================================== */
    pickHotspot() {
        const eye = this.eyePos();
        const fwd = this.forward();
        let best = null, bestScore = Infinity;
        for (const h of this.world.hotspots) {
            const dx = h.pos[0] - eye.x, dy = (h.pos[1] + 0.5) - eye.y, dz = h.pos[2] - eye.z;
            const d = Math.hypot(dx, dy, dz);
            if (d > 6.5) continue;
            const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / (d || 1);
            if (dot < 0.80) continue;
            const score = d * (2 - dot);
            if (score < bestScore) { bestScore = score; best = h; }
        }
        return best;
    }

    forward() {
        return new THREE.Vector3(
            -Math.sin(this.yaw) * Math.cos(this.pitch),
            Math.sin(this.pitch),
            -Math.cos(this.yaw) * Math.cos(this.pitch)
        );
    }
    eyePos() {
        return new THREE.Vector3(this.pos.x, this.pos.y + PLAYER.eye, this.pos.z);
    }

    warpTo(x, z, look) {
        this.pos.set(x, 0, z);
        this.vel.set(0, 0, 0);
        this.yaw = look != null ? look : Math.PI;
        this.pitch = 0;
        this.stepLift = 0;
        /* Rise to the first gap that fits, rather than falling from the
           sky — dropping in would land you on a roof when the target is
           inside a building. */
        let y = 0;
        while (y < 40 && this.hits(x, y, z)) y++;
        this.pos.y = y;
    }

    /* ========================================================
       FRAME
       ======================================================== */
    update(dt) {
        const k = this.keys;
        const fwd = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
        const strafe = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);

        let mx = strafe + this.touchMove.x;
        let mz = fwd - this.touchMove.y;
        const len = Math.hypot(mx, mz);
        if (len > 1) { mx /= len; mz /= len; }

        const sprinting = k.has('ShiftLeft') || k.has('ShiftRight');
        const speed = sprinting ? SPRINT : WALK;

        const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
        const vx = (-sin * mz + cos * mx) * speed;
        const vz = (-cos * mz - sin * mx) * speed;

        this.vel.y -= GRAV * dt;
        if (this.vel.y < -46) this.vel.y = -46;

        const wasGrounded = this.grounded;
        this.grounded = false;
        this.slide('y', this.vel.y * dt);
        this.slide('x', vx * dt);
        this.slide('z', vz * dt);

        if ((k.has('Space') || this.wantJump) && this.grounded) {
            this.vel.y = JUMP;
            this.grounded = false;
        }
        this.wantJump = false;

        // keep the player inside the bedrock ring
        const E = (this.world.edge || 78) - 2;
        this.pos.x = Math.max(-E, Math.min(E, this.pos.x));
        this.pos.z = Math.max(-E, Math.min(E, this.pos.z));
        if (this.pos.y < -6) this.warpTo(0, 6, Math.PI);

        // head bob and the smoothing that hides a step-up
        const moving = (Math.abs(mx) + Math.abs(mz)) > 0.05 && this.grounded;
        this.bob += moving ? dt * (sprinting ? 13 : 9) : 0;
        if (!moving) this.bob += (0 - (this.bob % (Math.PI * 2))) * Math.min(1, dt * 6);
        this.stepLift *= Math.max(0, 1 - dt * 11);

        const bobY = this.reduced || !moving ? 0 : Math.sin(this.bob) * 0.045;
        const bobX = this.reduced || !moving ? 0 : Math.cos(this.bob * 0.5) * 0.02;

        this.camera.position.set(
            this.pos.x + bobX,
            this.pos.y + PLAYER.eye - this.stepLift + bobY,
            this.pos.z
        );
        this.camera.rotation.set(0, 0, 0, 'YXZ');
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;

        this.sky.position.copy(this.camera.position);
        this.clouds.position.x = this.camera.position.x;
        this.clouds.position.z = this.camera.position.z;

        for (const b of this.billboards) b.rotation.y = this.yaw;

        const hit = this.pickHotspot();
        this.active = hit;
        if (hit) {
            this.outline.visible = true;
            this.outline.position.set(hit.pos[0], hit.pos[1] + 0.5, hit.pos[2]);
        } else this.outline.visible = false;

        return { landed: !wasGrounded && this.grounded, moving };
    }

    render() { this.renderer.render(this.scene, this.camera); }

    resize() {
        const w = this.canvas.clientWidth || innerWidth;
        const h = this.canvas.clientHeight || innerHeight;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    look(dx, dy) {
        this.yaw -= dx;
        this.pitch -= dy;
        const lim = Math.PI / 2 - 0.02;
        this.pitch = Math.max(-lim, Math.min(lim, this.pitch));
    }

    stats() {
        let n = 0;
        for (const g of this.instanced) n += g.list.length;
        return { blocks: n, groups: this.instanced.length };
    }
}
