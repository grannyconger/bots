'use strict';
/* The hero: a Pinnacle field drawn in SVG, set up the way the RECF Achieve Pinnacle manual
   sets it up for an alliance match (field setup figures 3.0.1 and 5.2.2).
   12 x 12 ft of 2 ft tiles. Red zone: the left 4 ft strip, two red goals. Blue zone: the right
   strip, two blue goals. Middle column: neutral zone 1 (far), the center zone with the tall
   center goal, and neutral zone 2 (near), each 4 x 4 ft. The tinted corners are the alliance
   starting areas. Every cup and pin sits at its official starting spot: lying pins beside the
   alliance goals and at the center zone corners, single cups on the tape lines, three-cup
   stacks against the side walls, a yellow pin on the center goal. Rollers start yellow.
   If a new manual moves anything, update `pieces` below.
   Units are feet from the field centre: x to the right, z away from the audience. */
(() => {
  const svg = document.getElementById('field');
  if (!svg) return;
  const COL = { red: '#D2203A', blue: '#0A84C2', yellow: '#F5DC3A', black: '#1B1D21' };

  // Camera: audience side, high above the field, so the layout reads like the manual's top-down figures.
  const F = 2000, camZ = -24, camH = 16, vx = 720, hz = -817;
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
  // Heights from the manual: alliance goal about 3.25 in, neutral 5.77 in, center 8.77 in.
  function goal([cx, base], s, kind, trim) {
    const H = { alliance: 83, neutral: 147, center: 223 }[kind], tall = kind === 'center', y = v => base - v * s, w = v => v * s;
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

  // A pin lying on its side, from its tip end (x1, z1) to its base end (x2, z2), in feet.
  // Same profile as the standing pin: narrow tip, wide collar, tapering base.
  function lyingPin(x1, z1, x2, z2, top, bottom) {
    const R = [[0, 19], [74, 32], [74, 42], [86, 41], [86, 33], [165, 23]];
    const at = v => { const f = v / 165, x = x1 + (x2 - x1) * f, z = z1 + (z2 - z1) * f; return { x, z, s: mmAt(z) }; };
    const a = P(x1, z1, 0.138), b = P(x2, z2, 0.138);
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
    if (ny > 0 || (Math.abs(ny) < 0.01 && nx > 0)) { nx = -nx; ny = -ny; } // n points up (or left) on screen
    const edge = (v, r, k, y = 0.138) => { const p = at(v), c = P(p.x, p.z, y); return [c[0] + nx * r * p.s * k, c[1] + ny * r * p.s * k]; };
    // Shadow on the floor under the whole pin.
    const sh = []; R.forEach(([v, r]) => sh.push(edge(v, r, 1, 0))); [...R].reverse().forEach(([v, r]) => sh.push(edge(v, r, -1, 0)));
    poly(sh, 'rgba(20,28,45,.22)', 'filter="url(#fsoft)"');
    for (let i = 0; i < R.length - 1; i++) {
      const [v0, r0] = R[i], [v1, r1] = R[i + 1];
      if (v0 === v1) continue;
      const color = v0 >= 86 ? bottom : top, collar = v0 === 74;
      poly([edge(v0, r0, 1), edge(v1, r1, 1), edge(v1, r1, -1), edge(v0, r0, -1)], mix(color, collar ? -0.12 : -0.18));
      poly([edge(v0, r0, 0.85), edge(v1, r1, 0.85), edge(v1, r1, 0.1), edge(v0, r0, 0.1)], mix(color, collar ? 0.05 : 0.12));
      poly([edge(v0, r0, 0.62), edge(v1, r1, 0.62), edge(v1, r1, 0.42), edge(v0, r0, 0.42)], 'rgba(255,255,255,.3)');
    }
  }

  // The floor: 2 ft foam tiles, white tape on the zone edges, perimeter walls and rollers.
  // Laid out from the manual's field setup figures 3.0.1 and 5.2.2 (alliance match).
  const E = 6, WALL = 0.96, Z = 2;
  out = [];
  poly([P(-E, -E), P(E, -E), P(E, E), P(-E, E)], 'url(#ffloor)');
  // Alliance starting areas (figure 5.2.2): the four corners beside the loaders.
  for (const sz of [1, -1]) {
    poly([P(-E, 3.55 * sz), P(-4.2, 3.55 * sz), P(-4.2, E * sz), P(-E, E * sz)], 'rgba(210,32,58,.16)');
    poly([P(4.2, 3.55 * sz), P(E, 3.55 * sz), P(E, E * sz), P(4.2, E * sz)], 'rgba(10,132,194,.16)');
  }
  for (const t of [-4, -2, 0, 2, 4]) { out.push(`<line x1="${P(t, -E)[0]}" y1="${P(t, -E)[1]}" x2="${P(t, E)[0]}" y2="${P(t, E)[1]}" stroke="rgba(20,30,50,.16)" stroke-width="1.2"/>`); out.push(`<line x1="${P(-E, t)[0]}" y1="${P(-E, t)[1]}" x2="${P(E, t)[0]}" y2="${P(E, t)[1]}" stroke="rgba(20,30,50,.16)" stroke-width="1.2"/>`); }
  const tape = (a, b) => { for (const o of [-0.09, 0.09]) { const p1 = P(a[0] + o, a[1] - o), p2 = P(b[0] + o, b[1] - o); out.push(`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#fff" stroke-width="${Math.max(1.5, scaleAt((a[1] + b[1]) / 2) * 0.08)}" stroke-linecap="round"/>`); } };
  // Zone edges: the red and blue zone lines run the full length; two short lines split the middle column.
  [[[-Z, -E], [-Z, E]], [[Z, -E], [Z, E]], [[-Z, Z], [Z, Z]], [[-Z, -Z], [Z, -Z]]].forEach(([a, b]) => tape(a, b));
  const wall = (a, b) => poly([P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], WALL), P(a[0], a[1], WALL)], 'url(#fwall)', 'stroke="rgba(20,30,50,.08)" stroke-width="1"');
  wall([-E, E], [E, E]); wall([-E, -E], [-E, E]); wall([E, -E], [E, E]);
  // Rollers: one on each wall, centred, 2.2 ft long, starting with yellow facing the field.
  // The thin stripe on top is the colour on the driver box side, as in figure 3.0.1.
  const roller = (a, b, edge) => {
    poly([P(a[0], a[1], WALL + 0.02), P(b[0], b[1], WALL + 0.02), P(b[0], b[1], WALL - 0.22), P(a[0], a[1], WALL - 0.22)], COL.yellow, 'stroke="rgba(0,0,0,.18)" stroke-width="1"');
    poly([P(a[0], a[1], WALL + 0.02), P(b[0], b[1], WALL + 0.02), P(b[0], b[1], WALL - 0.04), P(a[0], a[1], WALL - 0.04)], edge);
  };
  roller([-1.1, E], [1.1, E], COL.blue); roller([-E, -1.1], [-E, 1.1], COL.red); roller([E, -1.1], [E, 1.1], COL.blue);
  const floorLayer = out.join('');

  // Every piece at its official starting spot for an alliance match (figures 3.0.1 and 5.2.2).
  // Field cups stand upside down; the wall cups beside the loaders stand upright.
  const flipCup = p => { const top = p.at[1] - 165 * p.s; shadow(p.at[0], p.at[1], 74 * p.s); out.push(`<g transform="translate(0 ${(top + p.at[1]).toFixed(1)}) scale(1 -1)">`); cup(p.at, p.s, true); out.push('</g>'); };
  const pieces = [
    // Loaders: four, on the side walls beside the driver boxes (red left, blue right).
    ...[5, -5].flatMap(z => [
      { x: -E + 0.15, z, draw: p => loader(p.at, p.s, COL.red) },
      { x: E - 0.15, z, draw: p => loader(p.at, p.s, COL.blue) }
    ]),
    // Goals: two red, two blue, two neutral and the tall center goal holding a yellow/yellow pin.
    ...[[-4, Z, COL.red], [-4, -Z, COL.red], [4, Z, COL.blue], [4, -Z, COL.blue]].map(([x, z, c]) => ({ x, z, draw: p => goal(p.at, p.s, 'alliance', c) })),
    { x: 0, z: 4, draw: p => goal(p.at, p.s, 'neutral') },
    { x: 0, z: -4, draw: p => goal(p.at, p.s, 'neutral') },
    { x: 0, z: 0, draw: p => pin([p.at[0], goal(p.at, p.s, 'center') + 4 * p.s], p.s * 0.9, COL.yellow) },
    // Four single cups on the field.
    ...[[0, Z], [0, -Z], [-4, 0], [4, 0]].map(([x, z]) => ({ x, z, draw: flipCup })),
    // Beside each loader: three cups against the wall, the middle one holding a red/blue pin.
    ...[[-5.84, COL.blue, COL.red], [5.84, COL.red, COL.blue]].flatMap(([x, up, low]) => [1, -1].flatMap(sz => [3.28, 3, 2.73].map((d, i) => ({
      x, z: d * sz, draw: p => { const c = cup(p.at, p.s); if (i === 1) pin([p.at[0], c + 30 * p.s], p.s * 0.9, up, low); }
    })))),
    // Lying pins in the red and blue zones, two above and two below each pair of goals, tips toward the far wall.
    ...[
      [-4, 4.3, COL.red, COL.yellow], [-4, 3.7, COL.yellow, COL.blue], [-4, -3.7, COL.blue, COL.yellow], [-4, -4.3, COL.yellow, COL.red],
      [4, 4.3, COL.blue, COL.yellow], [4, 3.7, COL.yellow, COL.red], [4, -3.7, COL.red, COL.yellow], [4, -4.3, COL.yellow, COL.blue]
    ].map(([x, z, top, bottom]) => ({ x, z, draw: () => lyingPin(x, z + 0.27, x, z - 0.27, top, bottom) })),
    // At each corner of the center zone: a coloured pin just outside, a yellow/yellow pin just inside, along the diagonal.
    ...[[-1, 1, COL.blue], [1, 1, COL.blue], [-1, -1, COL.red], [1, -1, COL.red]].flatMap(([sx, sz, c]) => [
      { x: 2.23 * sx, z: 2.26 * sz, draw: () => lyingPin(2.45 * sx, 2.48 * sz, 2.01 * sx, 2.04 * sz, c, COL.yellow) },
      { x: 1.74 * sx, z: 1.78 * sz, draw: () => lyingPin(1.95 * sx, 1.98 * sz, 1.52 * sx, 1.57 * sz, COL.yellow, COL.yellow) }
    ])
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
