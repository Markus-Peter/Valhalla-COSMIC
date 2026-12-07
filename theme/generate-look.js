#!/usr/bin/env node
// Draws the whole Valhalla look from theme/palette.json into system_files/ and
// theme/builders/: app icons, COSMIC theme builders (dark + light), accent
// swatches, Yggdrasil wallpaper and profile picture.
// Usage (from the repo root): node theme/generate-look.js
// Needs rsvg-convert and ImageMagick (magick or convert) for the PNGs.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SYS = path.join(ROOT, 'system_files');
const PAL = JSON.parse(fs.readFileSync(path.join(__dirname, 'palette.json'), 'utf8'));
const w = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

// --- app icons
execFileSync('node', [path.join(__dirname, 'icons-src', 'generate.js'), path.join(SYS, 'usr/share/icons/Valhalla')], { stdio: 'inherit' });

// --- COSMIC theme builders (from COSMIC's own bundle builders as templates)
function builder(mode) {
  const v = PAL[mode];
  let s = fs.readFileSync(path.join(__dirname, 'builders', `template-${mode}.ron`), 'utf8');
  s = s.replace(/name: "[^"]+"/, `name: "${v.name}"`);
  for (const [k, c] of Object.entries(v.palette || {})) s = s.replace(new RegExp(`(\\n\\s+${k}: )"#[0-9A-Fa-f]{8}"`, 'g'), `$1"${c.toUpperCase()}FF"`);
  for (const k of ['neutral_tint', 'bg_color', 'primary_container_bg', 'secondary_container_bg', 'text_tint', 'accent', 'success', 'warning', 'destructive', 'window_hint'])
    s = s.replace(new RegExp(`(\\n\\s+${k}: )(Some\\("#[0-9A-Fa-f]{8}"\\)|None)`), `$1Some("${v[k].toUpperCase()}FF")`);
  s = s.replace(/icon_theme: "[^"]*",?/, 'icon_theme: "Valhalla",\n    cursor_theme: Some("Valhalla-Cursor"),');
  w(path.join(__dirname, 'builders', `valhalla-${mode}.ron`), s);
}
builder('dark'); builder('light');

// --- accent swatches in Settings
const ron = (title, list) => `// ${title}\n[\n` + list.map(([n, h]) => {
  const [r, g, b] = [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(8));
  return `// ${n}\n(red: ${r}, green: ${g}, blue: ${b}, alpha: 1.0),\n`;
}).join('\n') + ']\n';
const SET = path.join(SYS, 'usr/share/cosmic/com.system76.CosmicSettings/v1');
w(path.join(SET, 'accent_palette_dark'), ron(`${PAL.name} accent swatches (dark)`, PAL.accents_dark));
w(path.join(SET, 'accent_palette_light'), ron(`${PAL.name} accent swatches (light)`, PAL.accents_light));

// --- wallpaper + profile picture (Yggdrasil logo)
const LOGO = fs.readFileSync(path.join(SYS, 'usr/share/valhalla/branding/valhalla-logo.svg'), 'utf8')
  .replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<!--.*?-->/, '');
const logo = (x, y, size, color, k) => `<g transform="translate(${x} ${y}) scale(${size / 200})" fill="none" stroke="${color}" stroke-width="${4 * k}" stroke-linecap="round" stroke-linejoin="round">${LOGO.replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${v * k}"`)}</g>`;
const grad = id => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="200"><stop stop-color="${PAL.icons.main}"/><stop offset="1" stop-color="${PAL.icons.end}"/></linearGradient>`;
const W = PAL.wallpaper;
const wall = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><defs>${grad('lg')}<radialGradient id="glow" cx=".5" cy=".48" r=".6"><stop stop-color="${W.glow}"/><stop offset=".55" stop-color="${W.mid}"/><stop offset="1" stop-color="${W.outer}"/></radialGradient><radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset=".35" stop-color="${W.halo}" stop-opacity="${W.halo_opacity}"/><stop offset=".62" stop-color="${W.halo}" stop-opacity="${W.halo_opacity * 0.45}"/><stop offset="1" stop-color="${W.halo}" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="1000" fill="url(#glow)"/><circle cx="800" cy="500" r="430" fill="url(#halo)"/>${logo(500, 200, 600, 'url(#lg)', 1.1)}</svg>`;
const BG = path.join(SYS, 'usr/share/backgrounds/valhalla');
w(path.join(BG, 'valhalla-yggdrasil.svg'), wall);
const tmp = fs.mkdtempSync('/tmp/look-');
execFileSync('rsvg-convert', ['-w', '2880', '-h', '1800', path.join(BG, 'valhalla-yggdrasil.svg'), '-o', path.join(tmp, 'wp.png')]);
const IM = (() => { try { execFileSync('magick', ['-version']); return 'magick'; } catch (e) { return 'convert'; } })();
// a little noise keeps the dark gradient from banding
execFileSync(IM, [path.join(tmp, 'wp.png'), '-attenuate', '0.25', '+noise', 'Uniform', '-strip', '-define', 'png:compression-level=9', path.join(BG, 'valhalla-yggdrasil.png')]);
const A = PAL.avatar, s = 256 * 0.74;
const av = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${PAL.icons.main}"/><stop offset="1" stop-color="${PAL.icons.end}"/></linearGradient></defs><circle cx="128" cy="128" r="128" fill="${A.disc}"/><circle cx="128" cy="128" r="121.6" fill="none" stroke="url(#ag)" stroke-width="12.8"/>${logo(128 - s / 2, 128 - s / 2, s, A.logo, 1.25)}</svg>`;
fs.writeFileSync(path.join(tmp, 'av.svg'), av);
execFileSync('rsvg-convert', ['-w', '512', '-h', '512', path.join(tmp, 'av.svg'), '-o', path.join(SYS, 'usr/share/valhalla/branding/valhalla-avatar.png')]);
fs.rmSync(tmp, { recursive: true });
console.log(`${PAL.name}: look generated`);
