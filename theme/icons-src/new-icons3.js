/* Valhalla icons for the COSMIC builds – round 3 (2026-12-07): Zen Browser,
   ROG Control Center, NVIDIA Settings. Picked by Markus on the "Valhalla icon
   proposals" page (Zen B, ROG A, NVIDIA A). Steam and Brave use the drawings
   approved for the Hyprland set (hyprland-icons.js). Same grid and commands as
   new-icons.js. Drawn from what the app does, not from the brand's logo. */
(function (root) {
  const F = d => ['F', d], S = (d, w) => ['S', d, w];
  const X = (d, w) => ['X', d, w], XF = d => ['XF', d], XD = (x, y, r) => ['XD', x, y, r], XFT = (d, t) => ['XFT', d, t];
  const AF = d => ['AF', d], A = (d, w) => ['A', d, w], D = (x, y, r) => ['D', x, y, r];
  const o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const f1 = v => +v.toFixed(2);
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  function notches(cx, cy, r, n, len) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i * 360 / n - 90) * Math.PI / 180;
      const x0 = cx + Math.cos(a) * (r - len / 2), y0 = cy + Math.sin(a) * (r - len / 2);
      const x1 = cx + Math.cos(a) * (r + len / 2), y1 = cy + Math.sin(a) * (r + len / 2);
      d += `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`;
      if (i % 3 === 0) { const b = a + 0.6, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; d += `M${f1(mx)} ${f1(my)}L${f1(mx + Math.cos(b) * len * .5)} ${f1(my + Math.sin(b) * len * .5)}`; }
    }
    return d;
  }
  const blade = 'M32 31c-3-7 0-14 7-15c0 6-3 11-7 15z';
  const N = {
    zen: [
      { n: 'Ensō brush circle with a gold sun (picked)', c: [
        S('M42 14.68A20 20 0 1 1 25.16 13.2', 7), D(48, 11, 3.4)] },
    ],
    rogcc: [
      { n: 'Round shield with a fan and a gold dial (picked)', c: [
        F(o(32, 32, 27)), X(notches(32, 32, 24.5, 36, 2.6), 1),
        ...[0, 72, 144, 216, 288].map(a => XFT(blade, `rotate(${a} 32 32)`)), XD(32, 32, 3.6),
        A('M14.5 45A21.5 21.5 0 1 1 49.5 19', 3.2), D(32, 32, 2)] },
    ],
    nvsettings: [
      { n: 'Graphics card with two fans and gold contacts (picked)', c: [
        F('M3 12h4v40H3z'), F(rr(8, 14, 50, 30, 4)),
        X(o(23, 29, 9), 2.4), XD(23, 29, 3), X(o(43, 29, 9), 2.4), XD(43, 29, 3),
        AF('M16 46h28v5H16z')] },
    ],
  };
  const out = { NEW3: N };
  if (typeof module !== 'undefined') module.exports = out; else root.VNEW3 = out;
})(this);
