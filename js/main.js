/* ============================================================
   MAIN — boot the world, then hand the frame loop to the engine
   and the HUD.
   ============================================================ */

import { buildWorld } from './world.js';
import { Engine } from './engine.js';
import { UI } from './ui.js';

const $ = (s) => document.querySelector(s);

/* Yield so the loading bar can paint between build steps.
   rAF is the right signal when the tab is visible, but browsers stop
   firing it on a hidden or non-compositing tab — so race it against a
   timer, or loading a background tab would hang here forever. */
const nextFrame = () => new Promise(r => {
    let done = false;
    const fire = () => { if (!done) { done = true; r(); } };
    requestAnimationFrame(() => requestAnimationFrame(fire));
    setTimeout(fire, 40);
});

async function boot() {
    const bar = $('#load-bar');
    const play = $('#play');
    play.disabled = true;

    const step = async (pct) => { bar.style.width = pct + '%'; await nextFrame(); };

    await step(8);
    const world = buildWorld();

    await step(30);
    const engine = new Engine($('#scene'), world);

    await step(78);
    const ui = new UI(engine);

    await step(100);
    $('#load-text').textContent = '';
    play.disabled = false;
    play.focus({ preventScroll: true });

    /* decorative HUD bars — ten of each, like the real thing */
    for (const [id, n] of [['#hearts', 10], ['#hunger', 10]]) {
        const host = $(id);
        for (let i = 0; i < n; i++) host.appendChild(document.createElement('i'));
    }

    setInterval(() => ui.tickClock(), 20000);

    /* ---- frame loop ---- */
    let last = performance.now();
    function frame(now) {
        requestAnimationFrame(frame);
        let dt = (now - last) / 1000;
        last = now;
        if (dt > 0.1) dt = 0.1;                 // tabbed away: do not fling the player

        const state = engine.update(dt);
        ui.frame(state, dt);
        engine.render();
    }
    requestAnimationFrame(frame);

    if (new URLSearchParams(location.search).has('debug')) {
        const s = engine.stats();
        console.log(`[portfolio-craft] ${s.blocks} blocks in ${s.groups} draw groups`);
        window.craft = { engine, ui, world };
    }
}

boot().catch((err) => {
    console.error(err);
    const t = $('#load-text');
    if (t) t.textContent = 'This world needs WebGL. Try the plain page instead.';
    const play = $('#play');
    if (play) play.disabled = true;
});
