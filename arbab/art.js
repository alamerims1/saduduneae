// Drawn pieces: button pictures and the cup on the counter.
const svg = s => `<svg viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`;
const bag = (fill, mark) => svg(`<path d="M15 14h34l3 42a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="${fill}"/><path d="M15 14l2-9h30l2 9Z" fill="#3b2518"/><path d="M17 26h30v22H17Z" fill="#f2eadb"/>${mark}`);
const bean = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="8" ry="5.6" fill="#4a2a1a"/><path d="M-7 0q3.5-2.6 7 0t7 0" fill="none" stroke="#a87650" stroke-width="1.5"/></g>`;
export const STAR = on => `<svg viewBox="0 0 24 24"${on ? ' class="on"' : ''}><path d="M12 2.800l2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800Z"/></svg>`;
export const ART = {
  cup: { name: 'كوب', svg: svg('<path d="M12 10h40l-6 48H18Z" fill="#2b1c14"/><path d="M14 26h36l-2 14H16Z" fill="#b23a22"/><path d="M18 33l5-5 5 5-5 5ZM27 33l5-5 5 5-5 5ZM36 33l5-5 5 5-5 5Z" fill="#f2eadb"/><ellipse cx="32" cy="10" rx="20" ry="5" fill="#6b4630"/>') },
  ice: { name: 'ثلج', svg: svg('<g stroke="#6e97a0" stroke-width="2.4" stroke-linejoin="round"><path d="M22 8l18 4-3 19-19-4Z" fill="#d3e9ea"/><path d="M8 33l19-3 3 20-19 4Z" fill="#e4f3f2"/><path d="M36 34l19 3-4 20-19-4Z" fill="#c2dfe2"/></g><path d="M25 13l8 2M13 38l8-1M41 40l8 1" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>') },
  lid: { name: 'غطا', svg: svg('<path d="M15 24h34l4 14H11Z" fill="#2b1c14"/><path d="M7 37h50a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3Z" fill="#4a3022"/><path d="M27 29h10" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/>') },
  v60: { name: 'بن V60', svg: bag('#c98a50', '<text x="32" y="42" text-anchor="middle" font-family="IBM Plex Sans Arabic,sans-serif" font-weight="700" font-size="14.5" fill="#3b2518">V60</text>') },
  today: { name: 'بن اليوم', svg: bag('#b23a22', '<circle cx="32" cy="37" r="5.4" fill="#b23a22"/><path d="M32 27.500v2.500M32 44v2.500M22.500 37h2.500M39 37h2.500M25.300 30.300l1.800 1.800M36.900 41.900l1.800 1.800M38.700 30.300l-1.800 1.800M27.100 41.900l-1.800 1.800" stroke="#b23a22" stroke-width="2.4" stroke-linecap="round"/>') },
  water: { name: 'ماي حار', svg: svg('<path d="M32 22Q50 42 50 48a18 13 0 0 1-36 0Q14 42 32 22Z" fill="#6fa3ab"/><path d="M23 47q1 7 8 8" stroke="#e4f3f2" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M18 18q-5-6 0-12M32 14q-5-6 0-12M46 18q-5-6 0-12" stroke="#8a5a3b" stroke-width="3.4" fill="none" stroke-linecap="round"/>') },
};

// outer cup: mouth y 30, foot y 160
const hot = `<path d="M14 30h92l-13 126q-1 6-7 6H34q-6 0-7-6Z" fill="#2b1c14"/><path d="M19.500 78h81l-4 38H23.500Z" fill="#b23a22"/><path d="M19.500 78h81M23.500 116h73" stroke="#f2eadb" stroke-width="3"/>${[36, 60, 84].map(x => `<path d="M${x} 83l12 14-12 14-12-14Z" fill="#f2eadb"/><path d="M${x} 90l6 7-6 7-6-7Z" fill="#2b1c14"/>`).join('')}<ellipse cx="60" cy="30" rx="46" ry="10" fill="#6b4630"/><ellipse cx="60" cy="31" rx="41" ry="7.500" fill="#1c110b"/>`;
const clear = '<path d="M14 30h92l-13 126q-1 6-7 6H34q-6 0-7-6Z" fill="#fff9" stroke="#fffc" stroke-width="3"/><ellipse cx="60" cy="30" rx="46" ry="9" fill="#fff5" stroke="#fff" stroke-width="3"/>';
const cube = (x, y, r) => `<rect x="-13" y="-13" width="26" height="26" rx="5" transform="translate(${x} ${y}) rotate(${r})" fill="#e6f4f3e6" stroke="#9cc3c8" stroke-width="2"/>`;
const beans = y => [[34, 2, 20], [50, -3, -30], [66, 3, 10], [82, 0, -20], [44, 7, 70], [60, 6, 0], [75, 8, 40]].map(([x, d, r]) => bean(x, y + d, r, .9)).join('');
const lid = '<path d="M22 6h76l8 18H14Z" fill="#2b1c14"/><rect x="8" y="22" width="104" height="13" rx="5" fill="#4a3022"/><path d="M50 13h20" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/>';
const stream = '<path d="M56 -60h8V34h-8Z" fill="#8fbfc6"/>';
export const cupArt = iced => iced
  ? `<g data-i="cup" class="drop">${clear}</g><g data-i="water" class="rise"><path d="M18 52h84l-9.500 101q-1 6-7 6H34.500q-6 0-7-6Z" fill="#5a2f18dd"/></g><g data-i="ice" class="drop">${cube(44, 138, 12)}${cube(74, 136, -16)}${cube(40, 108, -20)}${cube(70, 104, 14)}${cube(56, 78, 30)}${cube(83, 74, -8)}</g><g data-i="v60" class="drop">${beans(48)}</g><g data-i="water" class="pour">${stream}</g><g data-i="lid" class="drop">${lid}</g>`
  : `<g data-i="cup" class="drop">${hot}</g><g data-i="v60" class="drop">${beans(27)}</g><g data-i="today" class="drop">${beans(27)}</g><g data-i="water" class="rise"><ellipse cx="60" cy="30" rx="41" ry="7.500" fill="#5a2f18"/></g><g data-i="water" class="pour">${stream}</g><g data-i="lid" class="drop">${lid}</g>`;
