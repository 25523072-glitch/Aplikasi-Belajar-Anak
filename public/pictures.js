// Shared shapes for the field guide, picture quizzes and games.
const ink = "#523d2e",
  cream = "#fff4d7",
  green = "#68aa65",
  sun = "#f7c74d",
  red = "#ed644c";
const shape = (d, fill = "none") => `<path d="${d}" fill="${fill}"/>`;
const oval = (x, y, w, h, c) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const dot = (x, y, r, c) => oval(x, y, r, r, c);
const stamp = (label, content, height = 100) =>
  `<svg viewBox="0 0 100 ${height}" role="img" aria-label="${label}" class="drawing" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
const face =
  shape("M34 52v4m32-4v4m-23 9q7 8 14 0") +
  '<path stroke="#ef9580" stroke-width="6" d="M24 64h6m40 0h6"/>';
const head = (color, ears, detail = face) =>
  ears + oval(50, 57, 39, 33, color) + detail;
const sprout =
  shape("M50 33Q45 15 55 9") + shape("M50 22Q55 2 77 11Q68 28 50 22", green);
const apple = (color) =>
  shape("M50 29C-5 6 5 86 37 90Q50 86 63 90C95 86 105 6 50 29Z", color) +
  sprout +
  '<path d="M26 49q1-9 10-11" stroke="#fff3cc" stroke-width="6"/>';
const leaf = (c) =>
  shape("M16 81Q-1 23 86 11Q94 85 16 81Z", c) +
  shape("M9 91L71 29M34 66L33 44M47 53L66 54");
const petals = (c, n) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<g transform="rotate(${(360 * i) / n} 50 50)">${oval(50, 26, 15, 21, c)}</g>`,
  ).join("") + dot(50, 50, 17, sun);
const badge = (text, c) =>
  `<g transform="rotate(-7 50 50)"><rect x="8" y="14" width="84" height="72" rx="16" fill="${c}"/><text x="50" y="63" text-anchor="middle" font-family="Nunito,sans-serif" font-size="37" font-weight="950" fill="${ink}" stroke="none">${text}</text></g>`;
const artSet = {
  "🍎": ["apel", apple(red)],
  "🍏": ["apel hijau", apple("#a4c95e")],
  "🍊": [
    "jeruk",
    dot(50, 57, 36, "#ffa839") +
      sprout +
      shape("M25 52q2-10 11-13m29 31h1m-5 6h1"),
  ],
  "🍓": [
    "stroberi",
    shape("M50 93C10 73-9 13 50 24C109 13 90 73 50 93Z", red) +
      shape(
        "M50 18L31 8L34 19L19 29L41 28L51 40L60 28L81 28L66 18L68 6Z",
        green,
      ) +
      shape("M32 43v3m34-3v3M41 55v3m15-3v3m-7 10v3"),
  ],
  "⚽": [
    "bola",
    dot(50, 50, 42, "#fffefa") +
      shape(
        "M50 30L70 44L62 65H38L30 44Z M35 12L50 24L65 12Q50 5 35 12M9 40L22 48L11 63M91 40L78 48L89 63M33 88L34 76L20 78M67 88L66 76L80 78",
        "#385b54",
      ) +
      shape("M50 22V30M20 48L30 44M70 44L78 48M38 65L34 76M62 65L66 76"),
  ],
  "🐄": [
    "sapi",
    head(
      "#fffaf0",
      shape("M25 41Q7 14 28 7Q25 21 44 27M75 41Q93 14 72 7Q75 21 56 27", sun) +
        oval(18, 37, 15, 9, "#85634c") +
        oval(82, 37, 15, 9, "#85634c"),
      oval(68, 45, 14, 16, "#584d43") +
        dot(66, 48, 3, cream) +
        dot(32, 48, 2, ink) +
        oval(50, 73, 28, 16, "#f5b9a3") +
        shape("M39 70v4m22-4v4"),
    ),
  ],
  "🐟": [
    "ikan",
    shape("M30 50L6 24L7 77Z M38 28Q53 4 72 18L64 34", "#f29850") +
      oval(56, 51, 36, 27, sun) +
      shape("M61 27Q45 50 61 75M42 52L31 44V62Z", "#f18a45") +
      dot(73, 45, 3, ink) +
      shape("M78 59q6 5 11 0"),
  ],
  "🐘": [
    "gajah",
    oval(22, 49, 18, 30, "#90b9c6") +
      oval(78, 49, 18, 30, "#90b9c6") +
      oval(50, 45, 30, 32, "#aacbd2") +
      shape("M40 62Q32 103 73 86L69 74Q56 82 58 62", "#aacbd2") +
      shape("M35 44v4m30-4v4M40 69h8m-9 6h8"),
  ],
  "🦆": [
    "bebek",
    oval(47, 35, 26, 24, "#478773") +
      shape("M26 46Q9 54 28 59L20 43M22 43L4 39Q3 57 28 51", sun) +
      shape("M31 54Q55 65 90 46Q94 91 42 89Q4 85 31 54", cream) +
      oval(58, 69, 19, 10, "#ba8152") +
      dot(36, 31, 3, ink),
  ],
  "👩": [
    "ibu",
    head(
      "#f4bd88",
      oval(50, 48, 45, 43, "#583e31"),
      shape(
        "M11 46Q14 4 51 12Q90 13 89 46Q61 40 48 23Q39 42 11 46",
        "#583e31",
      ) + face,
    ),
  ],
  "🍃": ["daun", leaf("#91c764")],
  "🍂": ["daun kuning", leaf("#efa74a")],
  "🌿": ["daun hijau", leaf("#41936b")],
  "🍁": [
    "daun merah",
    shape(
      "M47 77L11 53L24 50L16 27L39 38L50 6L62 38L84 27L77 50L90 53L53 77V92H47Z",
      red,
    ),
  ],
  "🌻": ["bunga matahari", petals("#f5b62e", 8) + dot(50, 50, 15, "#a86942")],
  "🌸": ["bunga", petals("#ffacaa", 5)],
  "🌱": [
    "tunas",
    shape("M50 89V46Q13 55 9 19Q49 12 50 46Q55 8 92 11Q89 53 50 46", green),
  ],
  "🐝": [
    "lebah",
    oval(36, 32, 15, 22, cream) +
      oval(62, 32, 15, 22, cream) +
      oval(51, 60, 38, 24, sun) +
      shape(
        "M32 40Q22 60 32 80L39 82Q30 60 39 38ZM51 36Q42 60 51 84H58Q50 60 58 37Z",
        ink,
      ) +
      dot(74, 56, 2, ink),
  ],
  "🍄": [
    "jamur",
    oval(50, 65, 20, 27, cream) +
      shape("M8 57C7 0 93 0 92 57Q53 65 8 57", red) +
      dot(36, 37, 9, cream) +
      dot(67, 44, 6, cream),
  ],
  "🌵": [
    "kaktus",
    shape(
      "M40 90V65Q9 65 12 40A8 8 0 0 1 28 40Q27 51 40 50V20A10 10 0 0 1 60 20V54Q73 55 73 38A8 8 0 0 1 89 38Q88 70 60 70V90Z",
      green,
    ),
  ],
  "🦋": [
    "kupu-kupu",
    shape(
      "M50 46C-6-29-4 56 25 56C0 88 44 97 50 64C56 97 100 88 75 56C104 56 106-29 50 46",
      "#ea9071",
    ) +
      dot(28, 38, 10, sun) +
      dot(72, 38, 10, sun) +
      oval(50, 55, 5, 19, ink) +
      shape("M50 42L38 22M50 42L62 22"),
  ],
  "🌊": [
    "ombak",
    shape("M4 74Q32 5 79 21Q41 59 96 67Q63 96 4 74", "#70c4d1") +
      shape("M23 68Q39 47 48 46Q39 80 76 74"),
  ],
  "🐾": [
    "jejak kaki",
    oval(50, 65, 30, 21, "#bb8759") +
      [18, 39, 61, 82]
        .map((x, i) => oval(x, i === 1 || i === 2 ? 24 : 36, 9, 13, "#bb8759"))
        .join(""),
  ],
  "🔤": ["huruf", badge("Aa", "#ffdb88")],
  "🔢": ["angka", badge("123", "#a8d4c2")],
  "🌙": [
    "bulan",
    shape("M65 7C-5 4-9 93 57 91Q79 91 93 67Q22 78 65 7", sun) +
      shape("M72 17l5 10 12 2-9 9 2 12-10-6-10 6 2-12-9-9 12-2Z", "#ffc959"),
  ],
  "🎵": [
    "nada",
    shape("M31 71V24L80 12V64M31 39L80 27V12L31 24Z", "#58947b") +
      oval(21, 75, 12, 10, "#58947b") +
      oval(70, 66, 12, 10, "#58947b"),
  ],
  "👂": [
    "telinga",
    shape(
      "M21 42C13-6 90-4 78 48Q76 60 62 69Q57 91 43 89Q24 89 25 69",
      "#ffc38a",
    ) + shape("M32 40C33 10 75 23 63 45Q43 51 45 70M35 47Q53 46 45 62"),
  ],
  "⚖": [
    "bandingkan",
    shape(
      "M50 10V85M26 86H74M14 24H86M20 25L5 57H35L20 25M80 25L65 57H95L80 25",
    ) + shape("M5 57Q20 87 35 57ZM65 57Q80 87 95 57Z", sun),
  ],
  "🧮": ["penjumlahan", badge("1+2", "#ffd58a")],
  "🏆": [
    "piala",
    shape("M29 25H8Q10 55 37 53M71 25H92Q90 55 63 53M50 63V84M30 86H70") +
      shape("M23 13H77Q76 66 50 66Q24 66 23 13", sun),
  ],
};
const petEyes = '<path d="M33 47v5m34-5v5" stroke-width="6"/>';
const petSmile =
  shape("M46 55h8l-4 4Z", "#ef9785") + shape("M50 59q-4 7-9 2m9-2q4 7 9 2");
artSet["🐰"] = [
  "kelinci",
  mascot(
    cream,
    "#ffe1c7",
    "Q48 19 56 20",
    petEyes +
      petSmile +
      '<path d="M33 10v8m31-8v8" stroke="#f59c91" stroke-width="4"/>',
    [29, 18, 9],
    "#ffe0ba",
    undefined,
    oval(33, 19, 9, 16, cream) + oval(64, 19, 9, 16, cream),
  ),
];
artSet["🐱"] = [
  "kucing",
  mascot(
    "#ffc16c",
    cream,
    "Q48 19 56 20",
    petEyes +
      petSmile +
      shape("M39 24l4 9 2-11m10 0 2 11 4-8", "#a86233") +
      shape("M24 62l-13 3m15 2-11 6m61-11 13 3m-15 2 11 6"),
    [-16, -21, -8],
    "#efa253",
    undefined,
    shape("M19 41L18 6L46 25M56 25L82 6L81 41", "#ffc16c"),
  ),
];
artSet["🐸"] = [
  "katak",
  mascot(
    "#90c967",
    "#e8f9ab",
    "Q48 19 56 20",
    [31, 69]
      .map(
        (x) =>
          dot(x, 24, 17, "#a6db79") + dot(x, 24, 9, cream) + dot(x, 24, 4, ink),
      )
      .join("") + shape("M32 52Q50 73 68 52"),
    [-10, 12, 3],
    "#79b855",
  ),
];
function picture(key) {
  if (key === "🐥")
    return (
      '<span class="drawing" role="img" aria-label="ayam">' + chick + "</span>"
    );
  if (key === "📖" || key === "📚") return illustration(0);
  if (key === "🐯") return illustration(7);
  if (key === "🃏") return illustration(8);
  if (key === "🧺") return illustration(9);
  const art = artSet[key === "🏅" ? "🏆" : key];
  return art ? stamp(...art, ["🐰", "🐱", "🐸"].includes(key) ? 104 : 100) : "";
}
function illustrated(value) {
  return esc(value).replace(/[\p{Extended_Pictographic}]\uFE0F?/gu, (k) =>
    picture([...k][0]),
  );
}

const emptyBasket = stamp(
  "keranjang",
  shape("M20 52Q50-30 80 52") +
    shape("M10 43H90L78 85H22Z", "#e9ad5b") +
    shape("M17 57h66M21 71h58M35 46l5 36m24-36-5 36") +
    shape("M8 40H92V49H8Z", "#ffd088"),
);
