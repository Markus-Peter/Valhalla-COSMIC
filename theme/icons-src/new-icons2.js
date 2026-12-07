/* Valhalla icons for COSMIC – round 2: reworks after Markus's comments (2026-12-07).
   "original shape, but with our colors": the brand mark's own path, scaled from its
   24-unit grid into the 64 grid, painted with the palette. Engraved *Craft animals are
   the original artwork recoloured (raw SVG with an embedded PNG). */
(function (root) {
  const fs = require('fs');
  const F = d => ['F', d], S = (d, w) => ['S', d, w], M = (x, y, r) => ['M', x, y, r];
  const X = (d, w) => ['X', d, w], XF = d => ['XF', d], XD = (x, y, r) => ['XD', x, y, r];
  const AF = d => ['AF', d], A = (d, w) => ['A', d, w], D = (x, y, r) => ['D', x, y, r];
  const FT = (d, t) => ['FT', d, t], AFT = (d, t) => ['AFT', d, t];
  const f1 = v => +v.toFixed(2);
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  const T24 = 'translate(8 8) scale(2)';
  const P = f => { const s = fs.readFileSync(__dirname + '/orig/' + f, 'utf8'); return s.match(/ d="([^"]+)"/)[1]; };

  // ---- brand paths (24 grid) ----
  const claude = P('claude.svg'), firefox = P('firefox.svg'), vlc = P('vlc.svg'), lm = P('lmstudio.svg');
  const vscode = fs.readFileSync(__dirname + '/orig/vscode.svg', 'utf8').match(/id="logo" d="([^"]+)"/)[1];

  // scalloped awning edge: semicircles hanging under y
  const scallops = (x0, x1, y, r) => { const o = []; for (let x = x0 + r; x <= x1 - r + .01; x += 2 * r) o.push(M(f1(x), y, r)); return o; };
  // gear outline
  function gear(cx, cy, R, r, n) {
    let d = ''; const step = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) {
      const a = i * step - Math.PI / 2, pts = [[a - step * .22, r], [a - step * .14, R], [a + step * .14, R], [a + step * .22, r], [a + step * .5, r]];
      pts.forEach(([b, rad], j) => { d += (i === 0 && j === 0 ? 'M' : 'L') + f1(cx + Math.cos(b) * rad) + ' ' + f1(cy + Math.sin(b) * rad); });
    }
    return d + 'Z';
  }
  // ring of dashes (LocalSend)
  function dashes(cx, cy, R, n, frac) {
    let d = ''; const step = 360 / n;
    for (let i = 0; i < n; i++) {
      const a0 = (i * step - 90 - step * frac / 2) * Math.PI / 180, a1 = (i * step - 90 + step * frac / 2) * Math.PI / 180;
      d += `M${f1(cx + Math.cos(a0) * R)} ${f1(cy + Math.sin(a0) * R)}A${R} ${R} 0 0 1 ${f1(cx + Math.cos(a1) * R)} ${f1(cy + Math.sin(a1) * R)}`;
    }
    return d;
  }
  // MitCad cube, from the original's 1024 grid
  const mc = (x, y) => `${f1((x - 512) * 1.222 * 1.35 / 16 + 32)} ${f1((y - 538) * 1.222 * 1.35 / 16 + 32)}`;
  const poly = pts => 'M' + pts.map(p => mc(...p)).join('L') + 'Z';
  const top = poly([[512, 310], [693.9, 415], [512, 520], [330.1, 415]]);
  const left = poly([[330.1, 415], [512, 520], [512, 730], [330.1, 625]]);
  const right = poly([[512, 520], [693.9, 415], [693.9, 625], [512, 730]]);
  function dashedPoly(pts, on, off) {
    let d = '';
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = mc(...pts[i]).split(' ').map(Number), [x1, y1] = mc(...pts[(i + 1) % pts.length]).split(' ').map(Number);
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      for (let s = on * .4; s < L - on * .4; s += on + off) { const e = Math.min(s + on, L - on * .3); d += `M${f1(x0 + ux * s)} ${f1(y0 + uy * s)}L${f1(x0 + ux * e)} ${f1(y0 + uy * e)}`; }
    }
    return d;
  }
  const foot = [[512, 483.3], [757.5, 625], [512, 766.8], [266.5, 625]];
  const footDots = [D(...mc(757.5, 625).split(' ').map(Number), 1.6), D(...mc(512, 766.8).split(' ').map(Number), 1.6), D(...mc(266.5, 625).split(' ').map(Number), 1.6)];
  const cubeEdges = 'M' + mc(330.1, 415) + 'L' + mc(512, 520) + 'L' + mc(693.9, 415) + 'M' + mc(512, 520) + 'L' + mc(512, 730);

  // phone body for Handy
  const phone = (x, y, w, h) => [F(rr(x, y, w, h, 6)), XF(rr(x + 4, y + 7, w - 8, h - 15, 2)), X(`M${x + w / 2 - 3} ${y + 3.6}H${x + w / 2 + 3}`, 1.6), XD(x + w / 2, y + h - 4, 1.8)];

  const raw = f => {
    const b64 = fs.readFileSync(__dirname + '/eng/' + f).toString('base64');
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64"><image width="64" height="64" xlink:href="data:image/png;base64,${b64}"/></svg>`;
  };

  const N = {
    bazaar: [
      { n: 'Glass-front store with a gold door', c: [
        F('M6 8H58V13H6Z'), F(rr(10, 15, 44, 41, 2)), X('M24.7 15V56M39.3 15V56M10 29H54M10 43H54', 2.2), AF('M26.5 45H37.5V56H26.5Z')] },
      { n: 'Glass tower in perspective, gold crown', c: [
        F('M11 18L32 12V57L11 52Z'), F('M32 12L53 18V52L32 57Z'), X('M32 12V57', 2.2),
        X('M11 28L32 24M11 38L32 36M11 47L32 47M32 24L53 28M32 36L53 38M32 47L53 47M21.5 15V55M42.5 15V55', 1.8),
        AF('M11 13L32 7L53 13V17L32 11L11 17Z')] },
      { n: 'Storefront with big glass panes and a gold bag sign', c: [
        F(rr(7, 14, 50, 42, 3)), XF(rr(12, 31, 18, 20, 1.5)), XF(rr(34, 31, 18, 20, 1.5)),
        AF('M27 18.5H37L38 28H26Z'), A('M29.5 19V17.5A2.5 2.5 0 0 1 34.5 17.5V19', 1.6)] },
      { n: 'Curved glass pavilion with a gold entrance', c: [
        F('M7 56V34Q7 13 32 13Q57 13 57 34V56Z'), X('M7 33H57M7 44.5H57M19 17.5V56M32 13V56M45 17.5V56', 2), AF('M26.5 45.5H37.5V56H26.5Z')] },
    ],
    freecad: [
      { n: 'Gold F over a gear (from memory)', c: [
        F(gear(38, 38, 20, 15, 10)), XD(38, 38, 6), X('M11 7H39V17H22V25H35V34H22V57H11Z', 3.4), AF('M12.5 8.5H37.5V15.5H20.5V26.5H33.5V32.5H20.5V55.5H12.5Z')] },
      { n: 'Bold F with a gear in its corner (from memory)', c: [
        F('M10 6H44V17H22V26H38V36H22V58H10Z'), F(gear(44, 45, 13, 9.5, 8)), X(gear(44, 45, 15.5, 12, 8), 2.6), D(44, 45, 4)] },
      { n: 'Gear with a gold F cut into its face (from memory)', c: [
        F(gear(32, 32, 26, 20, 12)), XF('M22 16H43V23H30V29H40V35H30V48H22Z'), AF('M23.5 17.5H41.5V21.5H28.5V30.5H38.5V33.5H28.5V46.5H23.5Z')] },
    ],
    claude: [
      { n: 'Claude starburst, original shape', c: [FT(claude, T24)] },
      { n: 'Claude starburst in gold', c: [AFT(claude, T24)] },
    ],
    vscode: [
      { n: 'VS Code ribbon, original shape', c: [FT(vscode, T24)] },
    ],
    firefox: [
      { n: 'Firefox, original shape', c: [FT(firefox, T24)] },
      { n: 'Firefox with a gold eye in the globe', c: [FT(firefox, T24), D(36.4, 30.8, 3.2)] },
    ],
    speech: [
      { n: 'Phone with a gold voice wave', c: [...phone(18, 5, 28, 54), A('M25.5 31H28L30.2 24.5L33.5 38L36.5 27.5L38 31H38.5', 2.4)] },
      { n: 'Phone with a gold microphone', c: [...phone(18, 5, 28, 54), AF(rr(28.5, 18, 7, 14, 3.5)), A('M25.5 27.5A6.5 6.5 0 0 0 38.5 27.5M32 34.5V40M28.5 40H35.5', 2.2)] },
      { n: 'Phone with gold sound waves beside it', c: [...phone(10, 7, 26, 50), A('M42.5 25Q46.5 32 42.5 39M48.5 19.5Q55 32 48.5 44.5', 3.4)] },
    ],
    gearlever: [
      { n: 'Gold arrow into a gear (after the original)', c: [
        F(gear(32, 41, 20, 15.5, 10)), X('M21 3V22H9L32 46.5L55 22H43V3Z', 3.6), AF('M22.5 4.5H41.5V23.5H51.5L32 44.5L12.5 23.5H22.5Z')] },
      { n: 'Arrow into a gear, all in the gradient', c: [
        F(gear(32, 41, 20, 15.5, 10)), F('M22.5 4.5H41.5V23.5H51.5L32 44.5L12.5 23.5H22.5Z'), X('M20.6 2.6V21.6H8L32 47.3L56 21.6H43.4V2.6', 2.4)] },
    ],
    localsend: [
      { n: 'Dashed ring and disc (after the original)', c: [S(dashes(32, 32, 23, 8, .62), 6.5), M(32, 32, 12)] },
      { n: 'Dashed ring and a gold disc', c: [S(dashes(32, 32, 23, 8, .62), 6.5), D(32, 32, 12)] },
    ],
    vlc: [
      { n: 'VLC cone, original shape', c: [FT(vlc, T24)] },
      { n: 'VLC cone with gold stripes', c: [FT(vlc, T24),
        AFT('M9.75 3.6Q12 4.1 14.25 3.6L15.55 7.7Q12 8.9 8.45 7.75Z', T24), AFT('M8.2 12.2Q12 13.5 16.1 12.1L17.1 15.1Q12 17.2 7 15.1Z', T24)] },
    ],
    lmstudio: [
      { n: 'LM Studio tile with cut bars, original shape', c: [FT(lm, T24)] },
      { n: 'LM Studio tile, top bar gold', c: [FT(lm, T24), AFT('M4.69 5.06H16.31A1.31 1.31 0 0 1 16.31 7.69H4.69A1.31 1.31 0 0 1 4.69 5.06Z', T24)] },
      { n: 'LM Studio bars on their own, top bar gold', c: [
        A('M13 15H40', 6), S('M20 26H51M13 37H44M20 48H51', 6)] },
    ],
    mitcad: [
      { n: 'Cube on a dashed footprint (after the original)', c: [F(top), F(left), F(right), X(cubeEdges, 2), A(dashedPoly(foot, 2.6, 1.9), 1.8), ...footDots] },
      { n: 'Cube with a gold top face', c: [F(left), F(right), X(cubeEdges, 2), AF(top), A(dashedPoly(foot, 2.6, 1.9), 1.8), ...footDots] },
    ],
    photocraft: [{ n: 'Fox, bold and simple, gold', raw: raw('photocraft-r2a.png') }, { n: 'Fox, bold and simple, pale', raw: raw('photocraft-r2b.png') }, { n: 'Fox, even fewer details, gold', raw: raw('photocraft-r2c.png') }],
    lightcraft: [{ n: 'Lynx, bold and simple, gold', raw: raw('lightcraft-r2a.png') }, { n: 'Lynx, bold and simple, pale', raw: raw('lightcraft-r2b.png') }, { n: 'Lynx, even fewer details, gold', raw: raw('lightcraft-r2c.png') }],
    filmcraft: [{ n: 'Owl, bold and simple, gold', raw: raw('filmcraft-r2a.png') }, { n: 'Owl, bold and simple, pale', raw: raw('filmcraft-r2b.png') }, { n: 'Owl, even fewer details, gold', raw: raw('filmcraft-r2c.png') }],
  };
  module.exports = { NEW2: N };
})(this);
