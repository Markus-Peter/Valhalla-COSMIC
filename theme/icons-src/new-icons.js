/* Valhalla icons for the COSMIC build – new drawings, round 1.
   Same grid and commands as valhalla-src/icons.js (64x64; F fill, S stroke,
   M disc, C ring, X cut stroke, XF cut fill, XD cut disc, AF/A/D/AC accent).
   Rule for this set (Markus, 2026-12-07): stay close to the original logo's
   shape so every app is easy to recognise; colours come from the fixed palette. */
(function (root) {
  const F = d => ['F', d], S = (d, w) => ['S', d, w], M = (x, y, r) => ['M', x, y, r], C = (x, y, r, w) => ['C', x, y, r, w];
  const X = (d, w) => ['X', d, w], XF = d => ['XF', d], XD = (x, y, r) => ['XD', x, y, r];
  const AF = d => ['AF', d], A = (d, w) => ['A', d, w], D = (x, y, r) => ['D', x, y, r], AC = (x, y, r, w) => ['AC', x, y, r, w];
  const o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const f1 = v => +v.toFixed(2);
  // rounded rectangle path
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  // short rune-like notches round a ring (as in the Hyprland set)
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
  function spokes(n, r0, r1, cx = 32, cy = 32, rot = -90) {
    let d = '';
    for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n) * Math.PI / 180; d += `M${f1(cx + Math.cos(a) * r0)} ${f1(cy + Math.sin(a) * r0)}L${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)}`; }
    return d;
  }
  // four corner rivets of a rectangle, as cut discs
  const rivets = (x0, y0, x1, y1, r = 1.1) => [XD(x0, y0, r), XD(x1, y0, r), XD(x0, y1, r), XD(x1, y1, r)];
  // a rhombus round a centre (Dropbox)
  const rh = (cx, cy, w, h) => `M${cx - w} ${cy}L${cx} ${cy - h}L${cx + w} ${cy}L${cx} ${cy + h}Z`;
  const screen = rr(6, 10, 52, 38, 4);

  const N = {
    // ---- COSMIC's own apps ----
    cosmicfiles: [
      { n: 'Folder, iron-bound', c: [
        F('M6 15a3 3 0 0 1 3-3h15l5 5h26a3 3 0 0 1 3 3v33a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z'),
        X('M6 25h52', 2.2), ...rivets(11, 30, 53, 51), X('M18 25v31M46 25v31', 1.2),
        AF('M28 33h8v9l-4 3-4-3z')] },
      { n: 'Folder with a rune band', c: [
        F('M6 15a3 3 0 0 1 3-3h15l5 5h26a3 3 0 0 1 3 3v33a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z'),
        X('M6 25h52', 2.2), X('M6 44h52', 1.2), X('M6 51h52', 1.2),
        X('M12 47.5h3M18 47.5l3-2M24 47.5h3M30 46l3 3M36 47.5h3M42 49l3-3M48 47.5h3', 1),
        AF('M26 31h12l-6 9z')] },
    ],
    cosmicplayer: [
      { n: 'Screen with play and progress bar (after the original)', c: [
        F(rr(6, 8, 52, 36, 4)), XF('M27 17l14 9-14 9z'), ...rivets(10.5, 12.5, 53.5, 39.5),
        S('M8 53H56', 3.4), D(42, 53, 4.2)] },
      { n: 'Round shield with play', c: [
        F(o(32, 32, 27)), X(notches(32, 32, 23, 36, 3.2), 1), XF('M26 19l18 13-18 13z'),
        AC(32, 32, 28.5, 2.4)] },
    ],
    cosmicscreenshot: [
      { n: 'Camera in a corner frame (after the original)', c: [
        S('M6 18V8h10M48 8h10v10M58 46v10H48M16 56H6V46', 3.4),
        F('M15 24h8l3-5h12l3 5h8a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3z'),
        XD(32, 35, 8.5), D(32, 35, 4.6)] },
      { n: 'Camera with a carved lens ring', c: [
        F('M11 20h10l4-7h14l4 7h10a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z'),
        XD(32, 35, 12), C(32, 35, 9, 2.4), X(notches(32, 35, 9, 24, 2.4), .9), D(32, 35, 4.5), XD(50, 26, 1.6)] },
    ],
    cosmicsettings: [
      { n: 'Toggle switch on a round shield (after the original)', c: [
        F(o(32, 32, 27)), X(o(32, 32, 23), 1.4),
        XF('M17 25h30a7 7 0 0 1 0 14H17a7 7 0 0 1 0-14z'), D(45, 32, 5.2)] },
      { n: 'Toggle switch on a stone plaque', c: [
        F(rr(7, 7, 50, 50, 9)), X(rr(11, 11, 42, 42, 6), 1.2),
        XF('M16 25h32a7 7 0 0 1 0 14H16a7 7 0 0 1 0-14z'), D(44, 32, 5.2), X('M14 50l3-2M48 15l2 3', 1)] },
    ],
    cosmicstore: [
      { n: 'Open crate with a download arrow (after the original)', c: [
        F('M18 6h12v14H18zM34 4h12v16H34z'),
        F('M9 26l5-8h36l5 8v28a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z'), X('M9 27h46', 2),
        XF('M28 32h8v10h6L32 52 22 42h6z'), AF('M40 6h4v12h-4z')] },
      { n: 'Iron-bound chest with a download arrow', c: [
        F('M9 29h46v26H9z'), F('M9 27Q10 11 32 11Q54 11 55 27Z'),
        X('M18 12v43M46 12v43M9 28h46', 2.4), XD(13.5, 34, 1.1), XD(13.5, 50, 1.1), XD(50.5, 34, 1.1), XD(50.5, 50, 1.1),
        AF('M29 31h6v9h5l-8 9-8-9h5z')] },
    ],
    cosmicterm: [
      { n: 'Screen with a gold prompt (after the original)', c: [
        F(rr(6, 10, 52, 44, 5)), X(rr(10, 14, 44, 36, 2.5), 1.2), ...rivets(8.2, 12.2, 55.8, 51.8, .9),
        A('M19 25l8 7-8 7', 3.6), A('M31 41h12', 3.6)] },
      { n: 'Rune stone with a gold prompt', c: [
        F('M14 6Q32 3 50 6Q55 28 52 54H12Q9 28 14 6Z'), F('M7 55h50v4H7z'), X('M17 10Q32 8 47 10Q51 29 48.5 51H15.5Q13 29 17 10Z', 1.2),
        A('M21 25l9 8-9 8', 3.8), A('M34 43h10', 3.8)] },
    ],
    cosmicedit: [
      { n: 'Page with lines and a quill (after the original)', c: [
        F(rr(10, 6, 38, 52, 4)), X('M16 16h16M16 23h26M16 30h26M16 37h20M16 44h16', 2.4),
        AF('M55 10l3 3-24 30-6 3 3-6z'), X('M14 52l2-2', 1)] },
      { n: 'Rune tablet with a quill', c: [
        F('M10 8Q30 5 48 8L50 56Q30 59 10 56Z'), X('M15 17l3 4 3-4M24 17v4M28 17l3 4M35 17v4l3-2M16 28h24M16 35h28M16 42h18', 1.6),
        AF('M58 6l2 3-26 32-7 4 3-7z')] },
    ],
    cosmicmonitor: [
      { n: 'Screen with a heartbeat (after the original)', c: [
        F(rr(6, 10, 52, 40, 4)), X('M10 32h12l3-8 5 18 5-22 4 12h15', 2.6), ...rivets(10.5, 14.5, 53.5, 45.5),
        F('M26 50h12l2 6H24z'), D(50, 18, 2.4)] },
      { n: 'Round shield with a gold heartbeat', c: [
        F(o(32, 32, 27)), X(notches(32, 32, 23, 36, 3), 1), XF(o(32, 32, 18)),
        A('M14 32h8l3-7 5 15 5-18 4 10h11', 2.8)] },
    ],

    // ---- apps in the image ----
    tcc: [
      { n: 'Plaque with the arc and TX mark (after the original)', c: [
        F(rr(6, 6, 52, 52, 10)),
        X('M22 23h20M22 44h20M24 23l16 21M40 23L24 44', 3.2),
        A('M14 44A20 20 0 1 1 50 20', 4.2)] },
      { n: 'Round shield with the arc and TX mark', c: [
        F(o(32, 32, 27)), X(notches(32, 32, 24, 36, 3), 1),
        X('M23 22h18M23 42h18M25 22l14 20M39 22L25 42', 3),
        A('M16 46A21 21 0 1 1 48 16', 3.6)] },
    ],
    mediawriter: [
      { n: 'USB stick with a write arrow (after the original)', c: [
        F(rr(14, 4, 36, 38, 9)), F('M23 42h18v16H23z'), XF('M27 46h3v4h-3zM34 46h3v4h-3z'),
        XF('M29 12h6v12h6L32 34 23 24h6z'), AF('M31 13h2v10h-2z')] },
      { n: 'Rune-carved USB stick', c: [
        F(rr(14, 4, 36, 38, 9)), F('M23 42h18v16H23z'), XF('M27 46h3v4h-3zM34 46h3v4h-3z'),
        X('M26 12v20M26 14l8 5M26 21l8 5', 2.4), AF('M38 12h4v20h-4z')] },
    ],
    disks: [
      { n: 'Hard drive with a wrench (after the original)', c: [
        F(rr(12, 4, 40, 56, 5)), X(o(32, 26, 13), 2), XD(32, 26, 3), X('M18 50h12', 2), XD(44, 50, 1.8),
        AF('M56 30l4 4-20 20a3 3 0 0 1-4-4z'), AF(o(56, 32, 5))] },
      { n: 'Hard drive with a hammer', c: [
        F(rr(12, 4, 40, 56, 5)), X(o(32, 26, 13), 2), XD(32, 26, 3), X('M18 50h12', 2), XD(44, 50, 1.8),
        AF('M46 28h16v9H46zM52 37h4v22h-4z')] },
    ],
    virtmanager: [
      { n: 'VMM letters (after the original)', c: [
        S('M5 18l6 26 6-26', 4.6), S('M22 44V18l7 14 7-14v26', 4.6), S('M41 44V18l7 14 7-14v26', 4.6),
        AF('M5 51h54v4H5z')] },
      { n: 'Screen with stacked windows', c: [
        F(rr(6, 8, 52, 38, 4)), XF(rr(11, 13, 26, 18, 2)), XF(rr(27, 23, 26, 18, 2)),
        F('M24 46h16l3 10H21z'), D(48, 16, 2.4)] },
    ],
    remoteviewer: [
      { n: 'Screen with a remote arrow', c: [
        F(rr(6, 8, 52, 38, 4)), XF(rr(10, 12, 44, 30, 2)),
        F('M24 46h16l3 10H21z'), A('M20 34L40 18M30 18h10v10', 3.6)] },
      { n: 'Two screens linked', c: [
        F(rr(4, 6, 30, 22, 3)), F('M15 28h8v4h-8z'), F(rr(30, 32, 30, 22, 3)), F('M41 54h8v4h-8z'),
        X(rr(7, 9, 24, 16, 1.5), 1.2), X(rr(33, 35, 24, 16, 1.5), 1.2),
        A('M20 40q0 8 8 8M44 24q0-8-8-8', 3), AF('M26 44l4 4-4 4zM38 20l-4-4 4-4z')] },
    ],
    solaar: [
      { n: 'Sun wheel on a plaque (after the original)', c: [
        F(rr(6, 6, 52, 52, 9)), XD(32, 32, 14), X(spokes(8, 14, 23), 5.4), F(o(32, 32, 9.5)), XD(32, 32, 5.5)] },
      { n: 'Sun wheel', c: [
        S(spokes(8, 14, 27), 6.4), F(o(32, 32, 17)), XD(32, 32, 8), AC(32, 32, 11.5, 2.2)] },
    ],
    printer: [
      { n: 'Printer with a page (after the original)', c: [
        F('M18 6h28v14H18z'), F(rr(6, 20, 52, 24, 4)), X('M12 34h40', 2.4),
        F('M17 38h30v20H17z'), X('M22 46h20M22 52h14', 1.8), D(51, 27, 2.4)] },
      { n: 'Printer with a cog', c: [
        F('M18 6h28v14H18z'), F(rr(6, 20, 52, 24, 4)), X('M12 34h40', 2.4),
        F('M17 38h30v20H17z'), X('M22 46h20M22 52h14', 1.8),
        AF(o(50, 14, 7)), XD(50, 14, 2.6)] },
    ],

    // ---- your apps ----
    dropbox: [
      { n: 'Five rhombi (after the original)', c: [
        F(rh(20, 17, 12, 8)), F(rh(44, 17, 12, 8)), F(rh(20, 33, 12, 8)), F(rh(44, 33, 12, 8)), F(rh(32, 49, 12, 8))] },
      { n: 'Five rhombi, carved, gold keystone', c: [
        F(rh(20, 17, 12, 8)), F(rh(44, 17, 12, 8)), F(rh(20, 33, 12, 8)), F(rh(44, 33, 12, 8)),
        X('M14 17h12M38 17h12M14 33h12M38 33h12', 1.2), AF(rh(32, 49, 12, 8))] },
    ],
  };
  const out = { NEW: N };
  if (typeof module !== 'undefined') module.exports = out; else root.NEWICONS = out;
})(this);
