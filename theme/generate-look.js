#!/usr/bin/env node
// Draws the whole Valhalla look for every palette in theme/palettes/ into
// system_files/ and theme/builders/: an icon theme, COSMIC theme builders
// (dark + light), a Yggdrasil wallpaper and the Constellation backgrounds per
// palette; plus the accent swatches (all palettes), the profile picture and
// /usr/share/valhalla/look-default.env (the default palette, theme/default-palette).
// Usage (from the repo root): node theme/generate-look.js
// Needs rsvg-convert and ImageMagick (magick or convert) for the PNGs.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SYS = path.join(ROOT, 'system_files');
const DEF = fs.readFileSync(path.join(__dirname, 'default-palette'), 'utf8').trim();
const ORDER = ['valhalla', 'ember', 'moss', 'glacier', 'bloodmoon', 'copper', 'aurora'];
const PALS = fs.readdirSync(path.join(__dirname, 'palettes')).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(__dirname, 'palettes', f), 'utf8')))
  .sort((a, b) => (a.slug === DEF ? -1 : b.slug === DEF ? 1 : ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug)));
if (PALS[0].slug !== DEF) throw new Error(`default palette ${DEF} not found`);
const w = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const IM = (() => { try { execFileSync('magick', ['-version']); return 'magick'; } catch (e) { return 'convert'; } })();
const LOGO = fs.readFileSync(path.join(SYS, 'usr/share/valhalla/branding/valhalla-logo.svg'), 'utf8')
  .replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<!--.*?-->/, '');
const logo = (x, y, size, color, k) => `<g transform="translate(${x} ${y}) scale(${size / 200})" fill="none" stroke="${color}" stroke-width="${4 * k}" stroke-linecap="round" stroke-linejoin="round">${LOGO.replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${v * k}"`)}</g>`;
const BGDIR = path.join(SYS, 'usr/share/backgrounds/valhalla');
const bgEntry = file => `(\n    output: "all",\n    source: Path("/usr/share/backgrounds/valhalla/${file}"),\n    filter_by_theme: false,\n    rotation_frequency: 3600,\n    transition_duration: 500,\n    filter_method: Lanczos,\n    scaling_mode: Zoom,\n    sampling_method: Alphanumeric,\n)\n`;
const tmp = fs.mkdtempSync('/tmp/look-');
const themes = [];

for (const P of PALS) {
  const palFile = path.join(tmp, P.slug + '.json'); fs.writeFileSync(palFile, JSON.stringify(P));
  // icon theme
  execFileSync('node', [path.join(__dirname, 'icons-src', 'generate.js'), path.join(SYS, 'usr/share/icons', P.icon_theme), palFile, P.icon_theme], { stdio: ['ignore', 'ignore', 'inherit'] });
  // COSMIC theme builders
  for (const mode of ['dark', 'light']) {
    const v = P[mode];
    let s = fs.readFileSync(path.join(__dirname, 'builders', `template-${mode}.ron`), 'utf8');
    s = s.replace(/name: "[^"]+"/, `name: "${v.name}"`);
    for (const [k, c] of Object.entries(v.palette || {})) s = s.replace(new RegExp(`(\\n\\s+${k}: )"#[0-9A-Fa-f]{8}"`, 'g'), `$1"${c.toUpperCase()}FF"`);
    for (const k of ['neutral_tint', 'bg_color', 'primary_container_bg', 'secondary_container_bg', 'text_tint', 'accent', 'success', 'warning', 'destructive', 'window_hint'])
      s = s.replace(new RegExp(`(\\n\\s+${k}: )(Some\\("#[0-9A-Fa-f]{8}"\\)|None)`), `$1Some("${v[k].toUpperCase()}FF")`);
    s = s.replace(/icon_theme: "[^"]*",?/, `icon_theme: "${P.icon_theme}",\n    cursor_theme: Some("${P.cursor_theme}"),`);
    w(path.join(__dirname, 'builders', `${P.bundle}-${mode}.ron`), s);
    // the Constellation's wallpaper
    w(path.join(SYS, `usr/share/cosmic/com.system76.CosmicThemeBundle.${P.bundle}-${mode}.Background/v1/base`), bgEntry(P.wallpaper_file));
  }
  themes.push(`${P.bundle}:builders/${P.bundle}-dark.ron:builders/${P.bundle}-light.ron`);
  // wallpaper
  const W = P.wallpaper, svgFile = path.join(BGDIR, P.wallpaper_file.replace(/\.png$/, '.svg'));
  w(svgFile, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="200"><stop stop-color="${P.icons.main}"/><stop offset="1" stop-color="${P.icons.end}"/></linearGradient><radialGradient id="glow" cx=".5" cy=".48" r=".6"><stop stop-color="${W.glow}"/><stop offset=".55" stop-color="${W.mid}"/><stop offset="1" stop-color="${W.outer}"/></radialGradient><radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset=".35" stop-color="${W.halo}" stop-opacity="${W.halo_opacity}"/><stop offset=".62" stop-color="${W.halo}" stop-opacity="${W.halo_opacity * 0.45}"/><stop offset="1" stop-color="${W.halo}" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="1000" fill="url(#glow)"/><circle cx="800" cy="500" r="430" fill="url(#halo)"/>${logo(500, 200, 600, 'url(#lg)', 1.1)}</svg>`);
  execFileSync('rsvg-convert', ['-w', '2880', '-h', '1800', svgFile, '-o', path.join(tmp, 'wp.png')]);
  // a little noise keeps the dark gradient from banding
  execFileSync(IM, [path.join(tmp, 'wp.png'), '-attenuate', '0.25', '+noise', 'Uniform', '-strip', '-define', 'png:compression-level=9', path.join(BGDIR, P.wallpaper_file)]);
  console.log(`${P.name}: icons ${P.icon_theme}, cursor ${P.cursor_theme}, Constellations ${P.dark.name} / ${P.light.name}`);
}
const D = PALS[0];

// default wallpaper (desktop, login screen)
for (const id of ['com.system76.CosmicBackground', 'com.system76.CosmicBackground.Dark', 'com.system76.CosmicBackground.Light'])
  w(path.join(SYS, `usr/share/cosmic/${id}/v1/all`), bgEntry(D.wallpaper_file));

// accent swatches: every palette's colours, the default's first
const ron = (title, list) => `// ${title}\n[\n` + list.map(([n, h]) => {
  const [r, g, b] = [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(8));
  return `// ${n}\n(red: ${r}, green: ${g}, blue: ${b}, alpha: 1.0),\n`;
}).join('\n') + ']\n';
const uniq = l => l.filter((x, i) => l.findIndex(y => y[1].toLowerCase() === x[1].toLowerCase()) === i);
const darkSw = uniq([...D.accents_dark, ...PALS.slice(1).map(p => [p.title, p.icons.main])]);
const lightSw = uniq([...D.accents_light, ...PALS.slice(1).map(p => [p.title, p.light.accent.toLowerCase()])]);
const SET = path.join(SYS, 'usr/share/cosmic/com.system76.CosmicSettings/v1');
w(path.join(SET, 'accent_palette_dark'), ron('Valhalla accent swatches (dark)', darkSw));
w(path.join(SET, 'accent_palette_light'), ron('Valhalla accent swatches (light)', lightSw));

// profile picture (default palette)
const A = D.avatar, s = 256 * 0.74;
fs.writeFileSync(path.join(tmp, 'av.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${D.icons.main}"/><stop offset="1" stop-color="${D.icons.end}"/></linearGradient></defs><circle cx="128" cy="128" r="128" fill="${A.disc}"/><circle cx="128" cy="128" r="121.6" fill="none" stroke="url(#ag)" stroke-width="12.8"/>${logo(128 - s / 2, 128 - s / 2, s, A.logo, 1.25)}</svg>`);
execFileSync('rsvg-convert', ['-w', '512', '-h', '512', path.join(tmp, 'av.svg'), '-o', path.join(SYS, 'usr/share/valhalla/branding/valhalla-avatar.png')]);

// what the build needs to know
w(path.join(SYS, 'usr/share/valhalla/look-default.env'),
  `# Written by theme/generate-look.js – the default look of this image\nICON_THEME=${D.icon_theme}\nCURSOR_THEME=${D.cursor_theme}\nWALLPAPER=/usr/share/backgrounds/valhalla/${D.wallpaper_file}\nBUNDLE=${D.bundle}\nICON_THEMES="${PALS.map(p => p.icon_theme).join(' ')}"\nCURSOR_THEMES="${PALS.map(p => p.cursor_theme).join(' ')}"\nBUNDLES="${PALS.map(p => p.bundle).join(' ')}"\n`);
w(path.join(__dirname, 'builders', 'themes.list'), themes.join('\n') + '\n');
fs.rmSync(tmp, { recursive: true });
console.log(`default: ${D.name}`);
