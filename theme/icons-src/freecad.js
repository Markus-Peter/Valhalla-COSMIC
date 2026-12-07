// FreeCAD after the original: upper-left block, lower-right gear half, big F.
const F = 'M18 15H43V23H27V30H39V37H27V50H18Z';
const upper = 'M12 13Q12 10 15 10H45Q48 10 48 13V19L13 54H12Z';
const lower = 'M48 18V51Q48 54 45 54H12Z';
const gear = 'M52.80 40.99L56.47 41.98L55.98 45.23L52.18 45.09L50.17 49.10L52.56 52.06L50.25 54.40L47.26 52.06L43.27 54.12L43.47 57.92L40.22 58.46L39.18 54.80L34.75 54.13L32.67 57.32L29.73 55.84L31.04 52.27L27.84 49.12L24.29 50.48L22.77 47.56L25.93 45.44L25.20 41.01L21.53 40.02L22.02 36.77L25.82 36.91L27.83 32.90L25.44 29.94L27.75 27.60L30.74 29.94L34.73 27.88L34.53 24.08L37.78 23.54L38.82 27.20L43.25 27.87L45.33 24.68L48.27 26.16L46.96 29.73L50.16 32.88L53.71 31.52L55.23 34.44L52.07 36.56Z';
const teeth = 'M48 24H53Q54.5 24 54.5 25.5V29.5Q54.5 31 53 31H48ZM48 35H53Q54.5 35 54.5 36.5V40.5Q54.5 42 53 42H48ZM48 46H53Q54.5 46 54.5 47.5V50Q54.5 54 51 54H48Z';
const wrap = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="fl"><path d="M66 0V66H0Z"/></clipPath><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4c6ef5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>
<g transform="translate(1.5 2)" fill="#1b1f2e"><path d="${upper}"/><path d="${lower}"/><path d="${gear}" clip-path="url(#fl)"/></g>${inner}</svg>`;
const FREECAD = [
  { n: 'Gradient block, gold gear half, pale F (after the original)', raw: wrap(`<path d="${upper}" fill="url(#fg)"/><path d="${lower}" fill="#f6c453"/><path d="${gear}" fill="#f6c453" clip-path="url(#fl)"/><path d="${F}" fill="#1b1f2e" transform="translate(1.2 1.4)"/><path d="${F}" fill="#eef0ff"/>`) },
  { n: 'Violet block, blue gear half, gold F', raw: wrap(`<path d="${upper}" fill="#7c3aed"/><path d="${lower}" fill="#4c6ef5"/><path d="${gear}" fill="#4c6ef5" clip-path="url(#fl)"/><path d="${F}" fill="#1b1f2e" transform="translate(1.2 1.4)"/><path d="${F}" fill="#f6c453"/>`) },
  { n: 'All gradient, split by a line, gold F', raw: wrap(`<path d="${upper}" fill="url(#fg)"/><path d="${lower}" fill="url(#fg)"/><path d="${gear}" fill="url(#fg)" clip-path="url(#fl)"/><path d="M12.5 54.5L48.5 18.5" stroke="#1b1f2e" stroke-width="2"/><path d="${F}" fill="#1b1f2e" transform="translate(1.2 1.4)"/><path d="${F}" fill="#f6c453"/>`) },
];
module.exports = { FREECAD };
