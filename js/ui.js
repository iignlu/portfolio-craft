/* ============================================================
   UI — the HUD, the readable panels, the toasts, and the sound.

   Everything the player actually reads lives here rather than in
   the 3D scene, so it stays selectable text: real DOM, real links,
   real copy-to-clipboard. The world points at the content; the
   panels are the content.
   ============================================================ */

import { T, LINKS, PROJECTS, AWARDS, EXPERIENCE, SKILLS, AREAS } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
};
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ============================================================
   SOUND — synthesised on the fly. No audio files in the repo.
   ============================================================ */
class Sfx {
    constructor() { this.ctx = null; this.on = true; }
    boot() {
        if (this.ctx) return;
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; }
    }
    gain(v, t) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(v, this.ctx.currentTime + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + t);
        g.connect(this.ctx.destination);
        return g;
    }
    step() {
        if (!this.on || !this.ctx) return;
        const c = this.ctx, dur = 0.09;
        const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620 + Math.random() * 260;
        src.connect(f); f.connect(this.gain(0.035, dur)); src.start();
    }
    blip(freq, dur, type) {
        if (!this.on || !this.ctx) return;
        const o = this.ctx.createOscillator();
        o.type = type || 'square';
        o.frequency.value = freq;
        o.connect(this.gain(0.07, dur || 0.12));
        o.start(); o.stop(this.ctx.currentTime + (dur || 0.12) + 0.02);
    }
    open() { this.blip(660, 0.1); setTimeout(() => this.blip(880, 0.09), 55); }
    close() { this.blip(420, 0.09); }
    achieve() {
        this.blip(784, 0.16, 'triangle');
        setTimeout(() => this.blip(1046, 0.28, 'triangle'), 130);
    }
}

/* ============================================================
   UI
   ============================================================ */
export class UI {
    constructor(engine) {
        this.engine = engine;
        this.lang = 'en';
        try { this.lang = localStorage.getItem('pc-lang') === 'ar' ? 'ar' : 'en'; } catch (e) { }
        this.found = new Set();
        this.opened = new Set();
        this.sfx = new Sfx();
        this.panelOpen = false;
        this.stepTimer = 0;

        this.t = (k) => (T[this.lang][k] != null ? T[this.lang][k] : (T.en[k] != null ? T.en[k] : k));

        this.cache();
        this.buildHotbar();
        this.bind();
        this.applyLang(this.lang);
    }

    cache() {
        this.$hud = $('#hud');
        this.$prompt = $('#prompt');
        this.$panel = $('#panel');
        this.$panelBody = $('#panel-body');
        this.$toasts = $('#toasts');
        this.$hotbar = $('#hotbar');
        this.$coords = $('#coords');
        this.$clock = $('#clock');
        this.$gate = $('#gate');
        this.$inv = $('#inventory');
        this.$invBody = $('#inv-body');
        this.$progress = $('#progress');
    }

    /* ---------- hotbar: nine slots, six of them are places ---------- */
    buildHotbar() {
        this.$hotbar.innerHTML = '';
        AREAS.forEach((a, i) => {
            const slot = el('button', 'slot');
            slot.type = 'button';
            slot.dataset.area = a.id;
            slot.setAttribute('aria-label', this.t('area.' + a.id));
            const ic = el('span', 'slot-ico');
            ic.style.backgroundImage = `url(${this.engine.tex[a.block].image.toDataURL()})`;
            slot.appendChild(ic);
            slot.appendChild(el('span', 'slot-num', String(i + 1)));
            slot.appendChild(el('span', 'slot-name'));
            slot.addEventListener('click', (e) => { e.preventDefault(); this.warp(a.id); });
            this.$hotbar.appendChild(slot);
        });
        this.syncHotbarNames();
    }

    syncHotbarNames() {
        [...this.$hotbar.children].forEach((s) => {
            const id = s.dataset.area;
            s.querySelector('.slot-name').textContent = this.t('area.' + id);
            s.setAttribute('aria-label', this.t('area.' + id));
        });
    }

    warp(id) {
        const a = AREAS.find(x => x.id === id);
        if (!a) return;
        const [wx, wz] = a.warp || a.at;
        this.engine.warpTo(wx, wz, a.look);
        this.sfx.blip(520, 0.1);
        document.body.classList.add('warp');
        setTimeout(() => document.body.classList.remove('warp'), 320);
        this.markFound(id);
        [...this.$hotbar.children].forEach(s => s.classList.toggle('on', s.dataset.area === id));
    }

    /* ---------- language ---------- */
    applyLang(next) {
        this.lang = next;
        try { localStorage.setItem('pc-lang', next); } catch (e) { }
        const rtl = next === 'ar';
        document.documentElement.lang = next;
        document.documentElement.dir = rtl ? 'rtl' : 'ltr';
        $('#lang-label').textContent = next === 'en' ? 'عربي' : 'English';

        document.querySelectorAll('[data-k]').forEach(n => {
            n.textContent = this.t(n.getAttribute('data-k'));
        });

        this.syncHotbarNames();
        this.engine.buildPanels(this.t, this.lang);
        if (this.panelOpen) this.openPanel(this.currentId, true);
        if (this.$inv.classList.contains('on')) this.renderInventory();
        this.tickClock();
    }

    /* ---------- toasts ---------- */
    toast(title, sub, block) {
        const n = el('div', 'toast');
        if (block && this.engine.tex[block]) {
            const ic = el('span', 'toast-ico');
            ic.style.backgroundImage = `url(${this.engine.tex[block].image.toDataURL()})`;
            n.appendChild(ic);
        }
        const tx = el('div', 'toast-tx');
        tx.appendChild(el('b', null, esc(title)));
        tx.appendChild(el('span', null, esc(sub)));
        n.appendChild(tx);
        this.$toasts.appendChild(n);
        requestAnimationFrame(() => n.classList.add('in'));
        setTimeout(() => {
            n.classList.remove('in');
            setTimeout(() => n.remove(), 400);
        }, 4200);
    }

    markFound(id) {
        if (this.found.has(id)) return;
        this.found.add(id);
        const a = AREAS.find(x => x.id === id);
        if (a && id !== 'spawn') {
            this.sfx.achieve();
            this.toast(this.t('ui.achieve'), this.t('ui.found') + ' — ' + this.t('area.' + id), a.block);
        }
        this.updateProgress();
        if (this.found.size >= AREAS.length) {
            setTimeout(() => this.toast(this.t('ui.achieve'), this.t('ui.allFound'), 'diamond_block'), 900);
        }
    }

    updateProgress() {
        const n = this.found.size, total = AREAS.length;
        this.$progress.textContent = `${this.t('ui.explored')} ${n}/${total}`;
        this.$progress.style.setProperty('--p', (n / total * 100) + '%');
    }

    /* ============================================================
       PANELS — what a sign or chest actually says.
       ============================================================ */
    contentFor(id) {
        const t = this.t, L = this.lang;

        if (id === 'welcome') {
            return {
                icon: 'grass_top',
                title: t('hero.title'),
                sub: t('hero.role') + ' · ' + t('path.loc'),
                body: `<p class="big">${esc(t('hero.bio'))}</p>
                       <p class="muted">${esc(t('ui.hint'))}</p>`,
                actions: [
                    { label: t('ui.resume'), href: LINKS.resume },
                    { label: 'LinkedIn', href: LINKS.linkedin },
                    { label: 'GitHub', href: LINKS.github },
                ],
            };
        }

        if (id === 'about') {
            return {
                icon: 'crafting_top',
                title: t('about.label'),
                sub: t('about.lead'),
                body: `<p>${esc(t('about.p1'))}</p><p>${esc(t('about.p2'))}</p><p>${esc(t('about.p3'))}</p>
                       <div class="rows">${SKILLS.map(s => `
                         <div class="row"><b>${esc(t(s.key))}</b><span>${esc(s.v)}</span></div>`).join('')}</div>`,
                actions: [],
            };
        }

        const job = EXPERIENCE.find(x => x.id === id);
        if (job) {
            return {
                icon: job.icon,
                title: t(job.org),
                sub: [job.tag, job.role, job.date].map(t).join(' · '),
                body: `<ul>${job.bullets.map(k => `<li>${esc(t(k))}</li>`).join('')}</ul>`,
                actions: [],
            };
        }

        if (id === 'college') {
            return {
                icon: 'bookshelf',
                title: t('path.o2'),
                sub: t('path.col') + ' · ' + t('path.d2'),
                body: `<p>${esc(t('hero.bio'))}</p>`,
                actions: [],
            };
        }

        if (id === 'contact') {
            return {
                icon: 'portal',
                title: t('contact.title'),
                sub: t('contact.sub'),
                body: `<div class="rows">
                    <div class="row"><b>Email</b><span class="copyable" data-copy="${esc(LINKS.email)}">${esc(LINKS.email)}</span></div>
                    <div class="row"><b>Phone</b><span class="copyable" dir="ltr" data-copy="${esc(LINKS.phone)}">${esc(LINKS.phone)}</span></div>
                    <div class="row"><b>${esc(t('path.loc'))}</b><span id="panel-clock">—</span></div>
                  </div>`,
                actions: [
                    { label: 'Email', href: 'mailto:' + LINKS.email },
                    { label: 'LinkedIn', href: LINKS.linkedin },
                    { label: 'GitHub', href: LINKS.github },
                    { label: 'Discord', href: LINKS.discord },
                    { label: t('ui.resume'), href: LINKS.resume },
                ],
            };
        }

        const p = PROJECTS.find(x => x.id === id);
        if (p) {
            return {
                icon: 'chest_front',
                title: p[L].name,
                sub: p.n + ' · ' + t(p.featured ? 'work.featured' : 'work.earlier'),
                body: `<p class="big">${esc(p[L].desc)}</p>
                       <div class="chips">${p.chips[L].map(c => `<span>${esc(c)}</span>`).join('')}</div>`,
                actions: p.url ? [{ label: t('ui.openLink'), href: p.url }] : [],
            };
        }

        const a = AWARDS.find(x => x.id === id);
        if (a) {
            return {
                icon: a.block,
                title: a[L].t,
                sub: a[L].s,
                body: `<p class="muted">${esc(t('path.awards'))}</p>`,
                actions: [],
            };
        }
        return null;
    }

    openPanel(id, silent) {
        const c = this.contentFor(id);
        if (!c) return;
        this.currentId = id;
        this.panelOpen = true;

        const icon = this.engine.tex[c.icon] ? this.engine.tex[c.icon].image.toDataURL() : '';
        this.$panelBody.innerHTML = `
            <div class="p-head">
                ${icon ? `<span class="p-ico" style="background-image:url(${icon})"></span>` : ''}
                <div>
                    <h2 dir="auto">${esc(c.title)}</h2>
                    <p class="p-sub">${esc(c.sub)}</p>
                </div>
            </div>
            <div class="p-body">${c.body}</div>
            ${c.actions.length ? `<div class="p-actions">${c.actions.map(a =>
            `<a class="mc-btn" href="${esc(a.href)}" target="_blank" rel="noopener">${esc(a.label)}</a>`
        ).join('')}</div>` : ''}
        `;

        this.$panelBody.querySelectorAll('.copyable').forEach(n => {
            n.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(n.dataset.copy);
                    const old = n.textContent;
                    n.textContent = this.t('ui.copied');
                    n.classList.add('ok');
                    setTimeout(() => { n.textContent = old; n.classList.remove('ok'); }, 1400);
                } catch (e) { /* clipboard blocked — the text is right there to select */ }
            });
        });

        this.$panel.classList.add('on');
        document.body.classList.add('modal');
        if (!silent) {
            this.sfx.open();
            if (!this.opened.has(id)) { this.opened.add(id); }
        }
        if (document.pointerLockElement) document.exitPointerLock();
        this.tickClock();
    }

    closePanel() {
        if (!this.panelOpen) return;
        this.panelOpen = false;
        this.$panel.classList.remove('on');
        document.body.classList.remove('modal');
        this.sfx.close();
    }

    /* ============================================================
       INVENTORY — the whole site as plain text. This is also the
       accessible route: no pointer lock, no 3D, just content.
       ============================================================ */
    renderInventory() {
        const t = this.t, L = this.lang;
        const rows = (title, items) => `
            <section class="inv-sec">
              <h3>${esc(title)}</h3>
              ${items}
            </section>`;

        const projects = (list) => `<div class="inv-grid">${list.map(p => `
              <article class="inv-card">
                <b>${esc(p.n)} · ${esc(p[L].name)}</b>
                <p>${esc(p[L].desc)}</p>
                <div class="chips">${p.chips[L].map(c => `<span>${esc(c)}</span>`).join('')}</div>
                ${p.url ? `<a class="mc-btn sm" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(t('ui.openLink'))}</a>` : ''}
              </article>`).join('')}</div>`;

        this.$invBody.innerHTML = `
          ${rows(t('hero.title'), `
            <p class="p-sub">${esc(t('hero.role'))} · ${esc(t('path.loc'))}</p>
            <p>${esc(t('hero.bio'))}</p>`)}

          ${rows(t('about.label'), `
            <p class="big">${esc(t('about.lead'))}</p>
            <p>${esc(t('about.p1'))}</p><p>${esc(t('about.p2'))}</p><p>${esc(t('about.p3'))}</p>
            <div class="rows">${SKILLS.map(s =>
            `<div class="row"><b>${esc(t(s.key))}</b><span>${esc(s.v)}</span></div>`).join('')}</div>`)}

          ${rows(t('work.label'), projects(PROJECTS.filter(p => p.featured)))}
          ${rows(t('work.earlier'), projects(PROJECTS.filter(p => !p.featured)))}

          ${rows(t('path.title'), `
            ${EXPERIENCE.map(x => `
            <div class="inv-card">
              <b>${esc(t(x.org))}</b>
              <p class="p-sub">${[x.tag, x.role, x.date].map(k => esc(t(k))).join(' · ')}</p>
              <ul>${x.bullets.map(k => `<li>${esc(t(k))}</li>`).join('')}</ul>
            </div>`).join('')}
            <div class="inv-card">
              <b>${esc(t('path.o2'))}</b>
              <p class="p-sub">${esc(t('path.col'))} · ${esc(t('path.d2'))}</p>
            </div>`)}

          ${rows(t('path.awards'), `<div class="inv-grid">${AWARDS.map(a => `
              <article class="inv-card"><b dir="auto">${esc(a[L].t)}</b><p class="p-sub">${esc(a[L].s)}</p></article>`).join('')}</div>`)}

          ${rows(t('contact.title'), `
            <p>${esc(t('contact.sub'))}</p>
            <div class="p-actions">
              <a class="mc-btn" href="mailto:${esc(LINKS.email)}">${esc(LINKS.email)}</a>
              <a class="mc-btn" href="${esc(LINKS.phoneHref)}"><bdi dir="ltr">${esc(LINKS.phone)}</bdi></a>
              <a class="mc-btn" href="${esc(LINKS.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
              <a class="mc-btn" href="${esc(LINKS.github)}" target="_blank" rel="noopener">GitHub</a>
              <a class="mc-btn" href="${esc(LINKS.discord)}" target="_blank" rel="noopener">Discord</a>
              <a class="mc-btn" href="${esc(LINKS.resume)}" target="_blank" rel="noopener">${esc(t('ui.resume'))}</a>
            </div>`)}
        `;
    }

    toggleInventory(force) {
        const on = force != null ? force : !this.$inv.classList.contains('on');
        if (on) {
            this.renderInventory();
            this.$inv.classList.add('on');
            document.body.classList.add('modal');
            this.sfx.open();
            if (document.pointerLockElement) document.exitPointerLock();
        } else {
            this.$inv.classList.remove('on');
            if (!this.panelOpen) document.body.classList.remove('modal');
            this.sfx.close();
        }
    }

    /* ---------- Saudi local time, same as the original site ---------- */
    tickClock() {
        let s;
        try {
            s = new Intl.DateTimeFormat(this.lang === 'ar' ? 'ar-SA' : 'en-GB', {
                hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh',
            }).format(new Date());
        } catch (e) { s = 'GMT+3'; }
        this.$clock.textContent = s;
        const pc = $('#panel-clock');
        if (pc) pc.textContent = s;
    }

    /* ---------- per-frame HUD ---------- */
    frame(state, dt) {
        const p = this.engine.pos;
        this.$coords.textContent = `${p.x.toFixed(0)} / ${p.y.toFixed(0)} / ${p.z.toFixed(0)}`;

        const hit = this.engine.active;
        if (hit && !this.panelOpen) {
            const verb = hit.kind === 'chest' ? this.t('ui.open') : this.t('ui.interact');
            this.$prompt.innerHTML = `<kbd>E</kbd> ${esc(verb)}`;
            this.$prompt.classList.add('on');
        } else this.$prompt.classList.remove('on');

        // which area are we standing in
        let near = null, best = 22;
        for (const a of AREAS) {
            const d = Math.hypot(p.x - a.at[0], p.z - a.at[1]);
            if (d < best) { best = d; near = a.id; }
        }
        if (near) {
            this.markFound(near);
            [...this.$hotbar.children].forEach(s => s.classList.toggle('on', s.dataset.area === near));
        }

        // footsteps
        if (state.moving && !this.panelOpen) {
            this.stepTimer -= dt;
            if (this.stepTimer <= 0) { this.sfx.step(); this.stepTimer = 0.36; }
        } else this.stepTimer = 0;
        if (state.landed) this.sfx.step();
    }

    /* ============================================================
       INPUT
       ============================================================ */
    bind() {
        const eng = this.engine;
        const canvas = eng.canvas;

        /* --- gate: the click-to-play screen --- */
        $('#play').addEventListener('click', () => {
            this.sfx.boot();
            this.$gate.classList.add('gone');
            if (!this.isTouch()) this.lockPointer();
            this.markFound('spawn');
        });
        $('#read-instead').addEventListener('click', () => {
            this.sfx.boot();
            this.$gate.classList.add('gone');
            this.toggleInventory(true);
        });

        canvas.addEventListener('click', () => {
            if (this.panelOpen || this.$inv.classList.contains('on')) return;
            if (this.$gate.classList.contains('gone') && !this.isTouch() && !document.pointerLockElement) {
                this.lockPointer();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            document.body.classList.toggle('locked', !!document.pointerLockElement);
        });

        document.addEventListener('mousemove', (e) => {
            if (!document.pointerLockElement) return;
            eng.look(e.movementX * 0.0022, e.movementY * 0.0022);
        });

        /* --- drag to look when pointer lock is unavailable --- */
        let dragging = false, lx = 0, ly = 0;
        canvas.addEventListener('pointerdown', (e) => {
            if (document.pointerLockElement) return;
            dragging = true; lx = e.clientX; ly = e.clientY;
            canvas.setPointerCapture(e.pointerId);
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            eng.look((e.clientX - lx) * 0.005, (e.clientY - ly) * 0.005);
            lx = e.clientX; ly = e.clientY;
        });
        const stopDrag = () => { dragging = false; };
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);

        /* --- keyboard --- */
        addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.code === 'Escape') {
                if (this.$inv.classList.contains('on')) { this.toggleInventory(false); return; }
                if (this.panelOpen) { this.closePanel(); return; }
                return;
            }

            const n = e.code.startsWith('Digit') ? parseInt(e.code.slice(5), 10) : 0;
            if (n >= 1 && n <= AREAS.length) { this.warp(AREAS[n - 1].id); e.preventDefault(); return; }

            switch (e.code) {
                case 'KeyE':
                    e.preventDefault();
                    if (this.panelOpen) { this.closePanel(); break; }
                    if (eng.active) this.openPanel(eng.active.id);
                    break;
                case 'KeyI': case 'Tab':
                    e.preventDefault(); this.toggleInventory(); break;
                case 'KeyL':
                    this.applyLang(this.lang === 'en' ? 'ar' : 'en'); break;
                case 'KeyT':
                    eng.setNight(!eng.night);
                    this.toast(this.t('ui.time'), eng.night ? '🌙' : '☀️', eng.night ? 'obsidian' : 'glowstone');
                    break;
                case 'KeyM':
                    this.sfx.on = !this.sfx.on;
                    $('#sound-state').textContent = this.t(this.sfx.on ? 'ui.on' : 'ui.off');
                    break;
                case 'Space':
                    e.preventDefault(); eng.wantJump = true; eng.keys.add('Space'); break;
                default:
                    eng.keys.add(e.code);
            }
        });
        addEventListener('keyup', (e) => eng.keys.delete(e.code));
        addEventListener('blur', () => eng.keys.clear());

        /* --- panel chrome --- */
        $('#panel-close').addEventListener('click', () => this.closePanel());
        this.$panel.addEventListener('click', (e) => { if (e.target === this.$panel) this.closePanel(); });
        $('#inv-close').addEventListener('click', () => this.toggleInventory(false));
        this.$inv.addEventListener('click', (e) => { if (e.target === this.$inv) this.toggleInventory(false); });

        $('#btn-lang').addEventListener('click', () => this.applyLang(this.lang === 'en' ? 'ar' : 'en'));
        $('#btn-inv').addEventListener('click', () => this.toggleInventory());
        $('#btn-time').addEventListener('click', () => eng.setNight(!eng.night));
        $('#btn-sound').addEventListener('click', () => {
            this.sfx.boot();
            this.sfx.on = !this.sfx.on;
            $('#sound-state').textContent = this.t(this.sfx.on ? 'ui.on' : 'ui.off');
        });
        $('#btn-help').addEventListener('click', () => $('#help').classList.toggle('on'));

        /* --- touch --- */
        if (this.isTouch()) {
            document.body.classList.add('touch');
            this.bindTouch();
        }

        addEventListener('resize', () => eng.resize());
    }

    isTouch() {
        return matchMedia('(hover: none) and (pointer: coarse)').matches;
    }

    /* Pointer lock is refused outright in some embedding contexts, and in
       modern Chrome that arrives as a rejected promise. Swallow it: the
       drag-to-look path already covers the unlocked case, so the world
       stays playable instead of throwing on every click. */
    lockPointer() {
        try {
            const p = this.engine.canvas.requestPointerLock();
            if (p && typeof p.catch === 'function') p.catch(() => { });
        } catch (e) { /* older browsers throw synchronously */ }
    }

    bindTouch() {
        const eng = this.engine;
        const stick = $('#stick'), knob = $('#stick-knob');
        let id = null, ox = 0, oy = 0;

        stick.addEventListener('pointerdown', (e) => {
            id = e.pointerId; const r = stick.getBoundingClientRect();
            ox = r.left + r.width / 2; oy = r.top + r.height / 2;
            stick.setPointerCapture(id);
            e.preventDefault();
        });
        stick.addEventListener('pointermove', (e) => {
            if (e.pointerId !== id) return;
            const dx = e.clientX - ox, dy = e.clientY - oy;
            const max = 46, d = Math.min(Math.hypot(dx, dy), max);
            const a = Math.atan2(dy, dx);
            const nx = Math.cos(a) * d, ny = Math.sin(a) * d;
            knob.style.transform = `translate(${nx}px, ${ny}px)`;
            eng.touchMove.x = nx / max;
            eng.touchMove.y = ny / max;
        });
        const end = (e) => {
            if (e.pointerId !== id) return;
            id = null; knob.style.transform = '';
            eng.touchMove.x = eng.touchMove.y = 0;
        };
        stick.addEventListener('pointerup', end);
        stick.addEventListener('pointercancel', end);

        $('#btn-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); eng.wantJump = true; });
        $('#btn-use').addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (this.panelOpen) this.closePanel();
            else if (eng.active) this.openPanel(eng.active.id);
        });
    }
}
