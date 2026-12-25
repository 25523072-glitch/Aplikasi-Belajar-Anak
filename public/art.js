// All four mascots use the same silhouette and limb pivots.
function mascot(
  color,
  belly,
  ears,
  features,
  [left, right, step],
  hands = color,
  feet = hands,
  behind = "",
) {
  const limb = (d, fill, angle, x, y) =>
    `<path fill="${fill}" transform="rotate(${angle} ${x} ${y})" d="${d}"/>`;
  return `<g stroke="#693e29" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
 ${limb("M31 86q-17 8-9 12t20-5", feet, step, 34, 89)}
 ${limb("M60 88q22 14 22 4l-14-9", feet, step, 66, 89)}
 ${limb("M17 55Q5 44 3 52q-3 13 15 21", hands, left, 17, 62)}
 ${limb("M79 56q17-22 18-7 1 15-16 23", hands, right, 81, 62)}
 ${behind}<path fill="${color}" d="M38 22${ears}C94 22 108 92 52 93S3 31 38 22Z"/>
 <path fill="${belly}" stroke="none" d="M24 82Q46 52 78 80Q55 99 24 82"/>
 ${features}
 <path stroke="#ff9171" stroke-width="6" d="M22 59h6m44 0h6"/></g>`;
}
const chick =
  '<svg viewBox="0 0 100 104" aria-hidden="true">' +
  mascot(
    "#ffda48",
    "#ffefa0",
    "Q17 3 38 7l9 9Q54-7 62 6l-6 14",
    '<path d="M33 47v5m34-5v5" stroke-width="6"/><path fill="#ff913a" d="M40 56Q48 46 60 56q-10 16-20 0Z"/>',
    [0, 0, 0],
    "#ffce36",
    "#ff9338",
  ) +
  "</svg>";
const icons = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
  book: "M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14",
  game: "M8 6h8q4 0 5 6l1 6q-1 5-7-1H9q-6 6-7 1l1-6q1-6 5-6 M6 12h4m-2-2v4m8-1h.1m2-3h.1",
  star: "M12 2l3.3 6.4 7.1 1-5.2 5 1.3 7-6.5-3.3-6.5 3.3 1.3-7-5.2-5 7.1-1Z",
  user: "M5 21v-2a7 6 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  sound: "M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  play: "M6 4v16l14-8Z",
};
function icon(k) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" fill="${k === "star" || k === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
}
const spots = [
  [105, 284],
  [267, 175],
  [424, 267],
  [580, 143],
  [743, 241],
  [908, 144],
  [1093, 211],
];
function landscape() {
  let seed = 24;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const repeat = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join("");
  const use = (id, x, y, s = 1) =>
    `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const trees = (x, y, s) =>
    use("tree", x, y, s) + use("pine", x + 40 * s, y + 9 * s, s * 0.8);
  const path =
    "M-30 315 Q40 330 105 284 C178 237 166 177 267 175 S341 270 424 267 S485 135 580 143 S661 250 743 241 S814 141 908 144 S1025 237 1093 211 Q1147 192 1220 110";
  return `<svg class="world" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
<defs>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0c193e"/><stop offset="1" stop-color="#536399"/></linearGradient>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9fd6df"/><stop offset="1" stop-color="#fff1c9"/></linearGradient>
<linearGradient id="grass" x2=".2" y2="1"><stop stop-color="#85b585"/><stop offset=".58" stop-color="#c4db87"/><stop offset="1" stop-color="#99c47b"/></linearGradient>
<g id="cloud" fill="#fffdf2"><path d="M0 0q-6-27 30-25 28-57 64-10 34-5 37 20 29-3 26 15Z"/></g>
<g id="tree">
<ellipse rx="47" ry="10" fill="#408948" opacity=".35"/>
<path stroke="#864d32" stroke-width="14" d="M0 0v-66"/>
<path fill="#256851" d="M-27-35C-68-48-40-128 1-128S78-16-27-35"/>
<path fill="#499663" d="M-36-54Q-59-80-22-116T39-81Q37-45 10-54-12-35-36-54"/>
<path fill="#8ebe64" d="M-36-82Q-40-121-3-131Q21-130 28-103Q11-109 3-90Q-12-101-36-82"/>
<path d="M-18-105l6-5m5 45 4-5m23-3 3-6" stroke="#c4d978" stroke-width="5" stroke-linecap="round"/></g>
<g id="pine"><ellipse rx="35" ry="7" fill="#348455" opacity=".35"/><path stroke="#905239" stroke-width="11" d="M0 0v-30"/><path fill="#235d50" d="M0-132L-42-25Q0-5 42-25Z"/><path fill="#39826b" d="M0-135L-35-54Q0-37 35-54Z"/><path fill="#75ac72" d="M0-135L-25-82Q0-70 25-82Z"/></g>
<g id="flower">${repeat(5, (i) => `<circle transform="rotate(${72 * i})" cy="-5" r="4"/>`)}<circle r="4" fill="#ffb42e"/></g>
<g id="shroom"><rect x="-6" y="-24" width="12" height="25" rx="6" fill="#fff0ca"/><path fill="#f05b40" d="M-21-14Q-14-53 11-36Q38-8 4-12Z"/><circle cx="-6" cy="-28" r="5" fill="white"/><circle cx="10" cy="-21" r="3" fill="white"/></g>
</defs>
<path fill="url(#sky)" d="M0 0h1200v220H0z"/>
<g class="night-details">
<path fill="url(#dusk)" d="M0 0h1200v170H0z"/>
${repeat(95, (i) => '<circle fill="#fff7de" cx="' + ((i * 137) % 1200) + '" cy="' + (5 + ((i * 31) % 82)) + '" r="' + (0.65 + (i % 4) * 0.32) + '"/>')}
${repeat(13, (i) => '<path fill="#ffe4ab" transform="translate(' + (38 + i * 91) + " " + (14 + ((i * 23) % 48)) + ')" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6"/>')}
<path style="filter:drop-shadow(0 0 10px #ffe89399)" fill="#fff0b4" d="M254 12A32 32 0 1 0 275 53A28 28 0 0 1 254 12Z"/>
</g>
<g class="day-details"><circle cx="813" cy="54" r="45" fill="#ffef94" stroke="#fff8bf" stroke-width="9"/>
${use("cloud", 45, 66)}${use("cloud", 347, 52, 0.7)}${use("cloud", 723, 91, 0.8)}${use("cloud", 962, 51, 0.65)}</g>
<g class="terrain">
<path fill="#8cbeb0" d="M0 135Q119-35 310 133Q456-23 603 144Q768 20 857 125Q1038-38 1200 102V200H0"/>
<path fill="#639e89" d="M0 89Q90 42 230 150Q335 64 454 122Q540 31 718 146Q845 55 989 108Q1124 15 1200 78V209H0"/>
<path fill="url(#grass)" d="M0 128Q159 93 355 146Q585 62 794 133Q1029 58 1200 117V400H0Z"/>
${repeat(170, (i) => `<path transform="translate(${rand() * 1200} ${150 + rand() * 250})" fill="#7ea558" opacity=".52" d="M0 0l-4-7 6 5 5-7-2 9Z"/>`)}
<path fill="#77c6ce" stroke="#fff0ac" stroke-width="6" d="M319 138Q480 157 522 214T654 303Q806 332 744 410H530Q671 364 555 303T478 210Q491 169 319 138Z"/>
<path stroke="#cafbff" stroke-width="5" stroke-linecap="round" d="M590 296h16m-5 9h34m39 57h31m-74-17h10M486 190h9"/>
<g transform="translate(503 222) rotate(25)">${repeat(9, (i) => `<rect x="${i * 11 - 50}" y="-27" width="11" height="54" rx="3" fill="#edaa56" stroke="#a7663c" stroke-width="2"/>`)}</g>
${trees(34, 200, 1.24)}${trees(141, 143, 0.73)}${trees(348, 147, 0.62)}${trees(675, 139, 0.66)}${trees(1142, 160, 1.03)}
<g transform="translate(1078 124)"><path fill="#ffefb6" stroke="#c68953" stroke-width="3" d="M-43 0v-44h18v14h14v-43h26v43h16v-14h18V0Z"/><path fill="#ee6053" d="M-51-43l17-28 18 28zm25-29 28-36 26 36zm48 29 18-28 18 28Z"/><path stroke="#71452a" stroke-width="3" d="M2-106v-20"/><path fill="#ffb92a" d="M3-125l25 7-25 6"/><path fill="#874434" d="M-8 0v-10q9-16 18 0V0"/></g>
${["#d89d60", "#f7d395", "#fff7d2"].map((c, i) => `<path d="${path}" fill="none" stroke="${c}" stroke-width="${[40, 34, 5][i]}" ${i === 2 ? 'stroke-dasharray="9 14" stroke-linecap="round"' : ""}/>`).join("")}
${trees(294, 385, 1.04)}${trees(13, 411, 1.05)}${trees(823, 374, 0.94)}${trees(1177, 384, 1.3)}${trees(971, 300, 0.63)}
${repeat(44, (i) => `<g fill="${["#fffef4", "#ff7996", "#ffcc31"][i % 3]}">${use("flower", rand() * 1200, 315 + rand() * 83, 0.45 + rand() * 0.7)}</g>`)}
${[65, 366, 770, 1008, 1120].map((x, i) => use("shroom", x, 367 - (i % 2) * 44, 0.87) + use("shroom", x + 23, 375 - (i % 2) * 44, 0.55)).join("")}
${repeat(43, (i) => `<circle cx="${i * 30}" cy="${411 + rand() * 25}" r="${25 + rand() * 23}" fill="${["#216449", "#43925e", "#2b7257"][i % 3]}"/>`)}
</g>
</svg>`;
}

function illustration(id) {
  const shapes = {
    0: '<path fill="#347d67" d="M7 21Q25 15 48 26Q67 15 89 21V75Q66 70 48 81Q26 70 7 75Z"/><path fill="#fff8dc" d="M12 14Q28 10 48 21Q68 10 84 14V68Q64 65 48 75Q29 65 12 68Z"/><path d="M48 21V75M21 53l8-23 9 23m-14-8h11M58 31h17M58 41h14M58 51h16" stroke="#965334" stroke-width="4"/>',
    7: '<g fill="#dd8940"><circle cx="22" cy="27" r="15"/><circle cx="74" cy="27" r="15"/><rect x="12" y="16" width="72" height="68" rx="31"/></g><path fill="#64462e" d="M36 18l4 15 4-17h8l4 17 4-15M13 45l13 6-13 3m70-9-13 6 13 3"/><ellipse cx="48" cy="64" rx="24" ry="15" fill="#fff2ce" stroke="none"/><path d="M32 46v4m32-4v4" stroke-width="6"/><path fill="#67402c" d="M42 57h12l-6 6z"/><path d="M48 63q-5 9-11 3m11-3q5 9 11 3"/>',
    8: '<g transform="rotate(-15 36 48)"><rect x="12" y="12" width="49" height="67" rx="8" fill="#40876e"/><path d="M22 45q4-18 26-20-4 27-26 20" fill="#c8da84"/></g><g transform="rotate(12 61 49)"><rect x="37" y="18" width="47" height="65" rx="7" fill="#fff2cd"/><path stroke="#cc6244" stroke-width="6" d="M49 64l11-30 12 30M54 55h13"/></g>',
    9: '<path stroke="#9b582f" stroke-width="6" d="M22 55Q25-23 74 55"/><circle cx="33" cy="40" r="18" fill="#dc6442"/><circle cx="64" cy="43" r="18" fill="#9fbd54"/><path fill="#438258" d="M33 26Q11 25 15 12Q33 10 33 26"/><path fill="#e8a74f" d="M12 47H84L75 80H21Z"/><path stroke="#a76337" d="M22 60h52M25 70h46M35 50l3 26m22-26-3 26"/><rect x="8" y="43" width="80" height="11" rx="5" fill="#f7c77c"/>',
  };
  return (
    '<svg class="art" aria-hidden="true" viewBox="0 0 96 96" stroke="#583f2d" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
    shapes[id] +
    "</svg>"
  );
}
