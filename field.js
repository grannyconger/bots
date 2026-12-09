'use strict';
/* The hero: an Override field drawn in SVG, laid out like the real field
   (VEX V5 Override manual, Appendix A, Field Element Locations).
   Units are feet from the field centre: x to the right, z away from the audience. */
(() => {
  const svg = document.getElementById('field');
  if (!svg) return;
  const COL = { red: '#D2203A', blue: '#0A84C2', yellow: '#F5DC3A', black: '#1B1D21' };

  // Camera: audience side, a little above the field.
  const F = 1650, camZ = -14, camH = 5, vx = 720, hz = -136;
  const scaleAt = z => F / (z - camZ);                 // pixels per foot at depth z
  const P = (x, z, y = 0) => [vx + x * scaleAt(z), hz + (camH - y) * scaleAt(z)];
  const mmAt = z => scaleAt(z) / 304.8;                 // pixels per millimetre at depth z

  const mix = (hex, f) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)).map(v => v.toString(16).padStart(2, '0')).join(''); };
  const defs = [];
  let gid = 0;
  const grad = (a, b) => { const id = 'fg' + (gid++); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); return `url(#${id})`; };
  const pts = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');

  // Drawing helpers write into the current buffer.
  let out = [];
  const poly = (a, fill, extra = '') => out.push(`<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`);
  function frustum(cx, yTop, wTop, yBot, wBot, color, o = {}) {
    const fr = [-0.5, -0.27, 0.27, 0.5];
    const tone = [[mix(color, 0.08), mix(color, -0.2)], [mix(color, 0.24), mix(color, -0.04)], [mix(color, -0.24), mix(color, -0.44)]];
    for (let i = 0; i < 3; i++) poly([[cx + fr[i] * wTop, yTop], [cx + fr[i + 1] * wTop, yTop], [cx + fr[i + 1] * wBot, yBot], [cx + fr[i] * wBot, yBot]], grad(...tone[i]));
    if (!o.noSpec) poly([[cx - 0.21 * wTop, yTop], [cx - 0.14 * wTop, yTop], [cx - 0.14 * wBot, yBot], [cx - 0.21 * wBot, yBot]], 'rgba(255,255,255,.28)');
    if (o.cap) out.push(`<ellipse cx="${cx}" cy="${yTop}" rx="${wTop / 2}" ry="${wTop * 0.12}" fill="${mix(color, 0.32)}"/>`);
  }
  const shadow = (cx, y, w) => out.push(`<ellipse cx="${cx}" cy="${y}" rx="${w * 0.72}" ry="${w * 0.16}" fill="rgba(20,28,45,.2)" filter="url(#fsoft)"/>`);

  // Each piece takes a screen point for its base and s = pixels per millimetre.
  function pin([cx, base], s, top, bottom = top) {
    const y = v => base - (165 - v) * s, w = v => v * s;
    shadow(cx, base, w(52));
    frustum(cx, y(86), w(66), y(165), w(46), bottom);
    frustum(cx, y(0), w(38), y(74), w(64), top, { cap: true });
    frustum(cx, y(74), w(84), y(86), w(82), top, { noSpec: true, cap: true });
    out.push(`<ellipse cx="${cx}" cy="${y(0)}" rx="${w(12)}" ry="${w(2.8)}" fill="${mix(top, -0.55)}"/>`);
    return y(0);
  }
  function cup([cx, base], s, noShadow) {
    const y = v => base - (165 - v) * s, w = v => v * s;
    if (!noShadow) shadow(cx, base, w(74));
    poly([[cx - w(30), y(80)], [cx + w(30), y(80)], [cx + w(38), y(160)], [cx - w(38), y(160)]], 'rgba(236,242,250,.7)', 'stroke="rgba(20,30,45,.22)" stroke-width="1"');
    out.push(`<path d="M${cx - w(26)} ${y(82)} L${cx - w(8)} ${y(158)} M${cx + w(26)} ${y(82)} L${cx + w(8)} ${y(158)}" stroke="rgba(20,30,45,.22)" stroke-width="1.2" fill="none"/>`);
    poly([[cx - w(40), y(157)], [cx + w(40), y(157)], [cx + w(41), y(165)], [cx - w(41), y(165)]], 'rgba(214,222,232,.95)');
    frustum(cx, y(0), w(80), y(80), w(60), '#2E333B', { cap: true });
    out.push(`<ellipse cx="${cx}" cy="${y(0)}" rx="${w(33)}" ry="${w(7)}" fill="#14171B"/>`);
    return y(0);
  }
  function goal([cx, base], s, tall, trim) {
    const H = tall ? 223 : 83, y = v => base - v * s, w = v => v * s;
    shadow(cx, base, w(155));
    frustum(cx, y(H), w(90), y(0), w(142), trim || COL.black, { noSpec: true, cap: true });
    const hex = (hx, hy, r, attr) => poly([...Array(6)].map((_, i) => [hx + r * Math.cos(Math.PI / 6 + i * Math.PI / 3), hy + r * 0.92 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]), 'none', attr);
    const line = trim ? 'rgba(255,255,255,.6)' : COL.yellow;
    hex(cx, y(H * 0.42), w(tall ? 24 : 16), `stroke="${line}" stroke-width="${Math.max(1, 2.4 * s)}" stroke-linejoin="round"`);
    if (tall) { hex(cx - w(34), y(H * 0.17), w(12), `stroke="${COL.yellow}" stroke-width="${2 * s}" opacity=".8"`); hex(cx + w(34), y(H * 0.17), w(12), `stroke="${COL.yellow}" stroke-width="${2 * s}" opacity=".8"`); }
    const t = w(18), ty = y(H) + w(12);
    out.push(`<rect x="${cx - t / 2}" y="${ty}" width="${t}" height="${t}" rx=".5" fill="#fff"/><rect x="${cx - t * .3}" y="${ty + t * .2}" width="${t * .6}" height="${t * .6}" fill="#111"/><rect x="${cx - t * .1}" y="${ty + t * .32}" width="${t * .2}" height="${t * .2}" fill="#fff"/>`);
    return y(H);
  }
  function loader([cx, base], s, color) {
    const y = v => base - v * s, w = v => v * s;
    shadow(cx, base, w(120));
    out.push(`<rect x="${cx - w(51)}" y="${y(300)}" width="${w(102)}" height="${w(300)}" rx="${w(5)}" fill="${grad('#2C3037', '#16181C')}"/>`);
    out.push(`<rect x="${cx - w(46)}" y="${y(583)}" width="${w(92)}" height="${w(283)}" fill="rgba(230,238,248,.55)" stroke="rgba(20,30,45,.2)" stroke-width="1"/>`);
    for (let i = 0; i < 2; i++) { const py = y(340 + i * 112); poly([[cx - w(26), py - w(100)], [cx + w(26), py - w(100)], [cx + w(32), py], [cx - w(32), py]], mix(i ? COL.yellow : color, 0.3)); }
    out.push(`<rect x="${cx - w(32)}" y="${y(583)}" width="${w(9)}" height="${w(283)}" fill="rgba(255,255,255,.75)"/>`);
    out.push(`<rect x="${cx - w(53)}" y="${y(583)}" width="${w(106)}" height="${w(34)}" rx="${w(5)}" fill="${grad(mix(color, 0.15), mix(color, -0.2))}"/>`);
    out.push(`<rect x="${cx - w(53)}" y="${y(322)}" width="${w(106)}" height="${w(30)}" rx="${w(5)}" fill="${grad(mix(color, 0.15), mix(color, -0.2))}"/>`);
  }

  // The floor: foam tiles, white tape, perimeter walls and toggles.
  const E = 5.85, WALL = 0.96;
  out = [];
  poly([P(-E, -E), P(E, -E), P(E, E), P(-E, E)], 'url(#ffloor)');
  for (let t = -E + 0.1; t < E; t += 1.95) { out.push(`<line x1="${P(t, -E)[0]}" y1="${P(t, -E)[1]}" x2="${P(t, E)[0]}" y2="${P(t, E)[1]}" stroke="rgba(20,30,50,.07)" stroke-width="1.2"/>`); out.push(`<line x1="${P(-E, t)[0]}" y1="${P(-E, t)[1]}" x2="${P(E, t)[0]}" y2="${P(E, t)[1]}" stroke="rgba(20,30,50,.07)" stroke-width="1.2"/>`); }
  const tape = (a, b) => { for (const o of [-0.09, 0.09]) { const p1 = P(a[0] + o, a[1] - o), p2 = P(b[0] + o, b[1] - o); out.push(`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#fff" stroke-width="${Math.max(1.5, scaleAt((a[1] + b[1]) / 2) * 0.08)}" stroke-linecap="round"/>`); } };
  const D = 1.85;
  [[[0, D], [D, 0]], [[D, 0], [0, -D]], [[0, -D], [-D, 0]], [[-D, 0], [0, D]]].forEach(([a, b]) => tape(a, b));
  [[[-5.4, -5.4], [-D / 2, -D / 2]], [[5.4, -5.4], [D / 2, -D / 2]], [[-5.4, 5.4], [-D / 2, D / 2]], [[5.4, 5.4], [D / 2, D / 2]]].forEach(([a, b]) => tape(a, b));
  const wall = (a, b) => poly([P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], WALL), P(a[0], a[1], WALL)], 'url(#fwall)', 'stroke="rgba(20,30,50,.08)" stroke-width="1"');
  wall([-E, E], [E, E]); wall([-E, -E], [-E, E]); wall([E, -E], [E, E]);
  // Checker strip along the top of the far wall.
  for (let i = 0; i < 24; i++) { const x0 = -E + i * (2 * E / 24), x1 = x0 + 2 * E / 24; if (i % 2) poly([P(x0, E, WALL), P(x1, E, WALL), P(x1, E, WALL - 0.12), P(x0, E, WALL - 0.12)], 'rgba(20,24,30,.55)'); }
  const toggle = (a, b) => poly([P(a[0], a[1], WALL + 0.02), P(b[0], b[1], WALL + 0.02), P(b[0], b[1], WALL - 0.2), P(a[0], a[1], WALL - 0.2)], COL.yellow, 'stroke="rgba(0,0,0,.15)" stroke-width="1"');
  toggle([-1.05, E], [1.05, E]); toggle([-E, -1.05], [-E, 1.05]); toggle([E, -1.05], [E, 1.05]);
  const floorLayer = out.join('');

  // Pieces, from the manual's locations (inches from the audience-left corner, converted to feet from centre).
  const ft = v => (v - 70.2) / 12;
  const pieces = [
    { x: ft(3.74), z: ft(128.97), draw: p => loader(p.at, p.s, COL.red) },
    { x: ft(136.67), z: ft(128.97), draw: p => loader(p.at, p.s, COL.blue) },
    { x: ft(46.66), z: ft(117.3), draw: p => pin([p.at[0], goal(p.at, p.s) + 4 * p.s], p.s * 0.9, COL.yellow) },
    { x: ft(93.75), z: ft(117.3), draw: p => goal(p.at, p.s, false, COL.blue) },
    { x: ft(23.11), z: ft(93.75), draw: p => cup([p.at[0], goal(p.at, p.s) + 6 * p.s], p.s * 0.9, true) },
    { x: ft(117.3), z: ft(93.75), draw: p => goal(p.at, p.s, false, COL.blue) },
    { x: 0, z: D, draw: p => pin(p.at, p.s, COL.yellow) },
    { x: -D, z: 0, draw: p => pin(p.at, p.s, COL.yellow, COL.red) },
    { x: D, z: 0, draw: p => pin(p.at, p.s, COL.blue, COL.yellow) },
    { x: 0, z: 0, draw: p => { const top = goal(p.at, p.s, true); const c = cup([p.at[0], top + 6 * p.s], p.s * 0.92, true); pin([p.at[0], c + 30 * p.s], p.s * 0.8, COL.red, COL.yellow); } },
    { x: 0, z: -D, draw: p => pin(p.at, p.s, COL.yellow) },
    { x: ft(23.11), z: ft(46.66), draw: p => goal(p.at, p.s, false, COL.red) },
    { x: ft(117.3), z: ft(46.66), draw: p => pin([p.at[0], goal(p.at, p.s) + 4 * p.s], p.s * 0.9, COL.yellow) },
    { x: ft(46.66), z: ft(23.11), draw: p => goal(p.at, p.s, false, COL.red) },
    { x: ft(93.75), z: ft(23.11), draw: p => cup([p.at[0], goal(p.at, p.s) + 6 * p.s], p.s * 0.9, true) }
  ];

  // Three depth layers move at different speeds.
  const layers = [{ max: Infinity, min: 2.5, depth: 0.35 }, { max: 2.5, min: -1, depth: 0.65 }, { max: -1, min: -Infinity, depth: 1 }];
  const layerSvg = layers.map(L => {
    out = [];
    pieces.filter(p => p.z <= L.max && p.z > L.min).sort((a, b) => b.z - a.z).forEach(p => p.draw({ at: P(p.x, p.z), s: mmAt(p.z) }));
    return `<g class="layer" data-depth="${L.depth}">${out.join('')}</g>`;
  });

  svg.innerHTML = `<defs>
    <filter id="fsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <linearGradient id="ffloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E7EB"/><stop offset="1" stop-color="#D8DCE2"/></linearGradient>
    <linearGradient id="fwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F1F3F6"/></linearGradient>
    ${defs.join('')}</defs>
    <g class="layer" data-depth="0.2">${floorLayer}</g>${layerSvg.join('')}`;

  // Motion: a slow drift, scroll parallax and a little pointer tilt. Off for reduced motion.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups = [...svg.querySelectorAll('.layer')].map(g => ({ g, k: Number(g.dataset.depth) }));
  let px = 0, tx = 0, visible = true, raf = 0;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) window.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 2; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(svg);
  const start = performance.now();
  function tick(now) {
    raf = 0;
    if (!visible) return;
    px += (tx - px) * 0.06;
    const t = (now - start) / 1000, sy = Math.min(scrollY, 900);
    for (const { g, k } of groups) {
      const dx = Math.sin(t * 0.35) * 6 * k + px * 14 * k;
      const dy = -sy * 0.18 * k + Math.sin(t * 0.5 + k * 2) * 1.5 * k;
      g.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
})();
