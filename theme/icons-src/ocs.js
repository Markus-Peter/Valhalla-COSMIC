const letters = (o, cs, w = 4) => `<rect x="12" y="15" width="9" height="14" rx="3.2" fill="none" stroke="${o}" stroke-width="${w}"/>
<path d="M36.5 15H30.5Q26.8 15 26.8 18.6V25.4Q26.8 29 30.5 29H36.5" fill="none" stroke="${cs}" stroke-width="${w}" stroke-linecap="square"/>
<path d="M51 15H44.6Q41 15 41 18.5Q41 22 44.6 22H47.4Q51 22 51 25.5Q51 29 47.4 29H41" fill="none" stroke="${cs}" stroke-width="${w}" stroke-linecap="square"/>`;
const cross = (c, sq) => `<path d="M43 36V41.5M43 46.5V52M35 44H40.5M45.5 44H51" stroke="${c}" stroke-width="2" stroke-linecap="round"/><rect x="40.8" y="41.8" width="4.4" height="4.4" fill="none" stroke="${sq}" stroke-width="1.8"/>`;
const tile = (fill, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4c6ef5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient><clipPath id="oc"><rect x="4" y="4" width="56" height="56" rx="9"/></clipPath></defs>
<rect x="5.5" y="6" width="56" height="56" rx="9" fill="#1b1f2e"/><g clip-path="url(#oc)"><rect x="4" y="4" width="56" height="56" fill="${fill}"/>${inner}</g></svg>`;
const OCS = [
  { n: 'Dark tile, gradient O and corner, gold cursor square (after the original)', raw: tile('#1b1f2e', `<path d="M4 38L30 60H4Z" fill="url(#og)"/>${letters('url(#og)', '#eef0ff')}${cross('#eef0ff', '#f6c453')}`) },
  { n: 'Our gradient tile, gold O, pale letters, dark corner', raw: tile('url(#og)', `<path d="M4 38L30 60H4Z" fill="#1b1f2e"/>${letters('#f6c453', '#eef0ff')}${cross('#eef0ff', '#f6c453')}`) },
  { n: 'Slate tile, gold O and corner, pale cursor', raw: tile('#2a2d3a', `<path d="M4 38L30 60H4Z" fill="#f6c453"/>${letters('#f6c453', '#eef0ff')}${cross('#a9b8fb', '#4c6ef5')}`) },
];
module.exports = { OCS };
