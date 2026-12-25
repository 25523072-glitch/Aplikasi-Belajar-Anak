const $ = (s) => document.querySelector(s),
  main = $("main");
const names = [
  "Rimba Huruf",
  "Sungai Angka",
  "Lembah Kupu-kupu",
  "Jalur Daun",
  "Kebun Buah",
  "Gua Gema",
  "Puncak Bintang",
  "Safari Bunyi",
  "Kebun Ingatan",
  "Keranjang Pipi",
];
const keys = ["baca", "hitung", "game", "daun", "buah", "gema", "puncak"];
const desc = [
  "Kenali huruf dan bunyi awal kata.",
  "Ayo hitung benda satu per satu.",
  "Temukan arti kata lewat gambar.",
  "Ikuti urutan dan lengkapi pola.",
  "Belajar tambah dan kurang.",
  "Dengarkan suku kata dan rima.",
  "Gabungkan semua yang kamu pelajari.",
  "Dengar bunyi dan temukan hewannya.",
  "Ingat letak gambar dan huruf awalnya.",
  "Isi keranjang sesuai pesanan Pipi.",
];
const pics = ["📚", "🔢", "🦋", "🍃", "🍎", "🎵", "🏆", "🐯", "🃏", "🧺"];
let data,
  route,
  num,
  active,
  selected,
  timer,
  toast,
  run,
  muted = localStorage.tkMute === "1",
  revision = 0;
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (url, t, c = "btn") => `<a class="${c}" href="#${url}">${t}</a>`;
const btn = (action, t, c = "btn") =>
  `<button class="${c}" data-do="${action}">${t}</button>`;
const sum = (a) => a.reduce((a, b) => a + Number(b), 0);
const time = (s) =>
  [Math.floor(s / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");
const stars = (n) =>
  `<span class="stars" aria-label="${n} bintang">${Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? "gold" : ""}">${icon("star")}</span>`).join("")}</span>`;
function notify(t) {
  clearTimeout(toast);
  $("#notice").hidden = false;
  $("#notice").textContent = t;
  toast = setTimeout(() => ($("#notice").hidden = true), 3600);
}
async function api(op, props = {}) {
  let res = await fetch("api.php", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Taman": "1" },
    body: JSON.stringify({ op, ...props }),
  });
  let out = await res.json();
  if (out.error) throw Error(out.error);
  return out;
}
function problem(e) {
  notify(e.message || "Cek koneksi lalu coba lagi.");
}
window.addEventListener("offline", () =>
  notify("Koneksi terputus. Periksa internet bersama pendamping."),
);
const brandMark =
  '<img class="brand-mark" src="tamankata.svg?v=2" width="44" height="44" alt="">';
function header() {
  let user = data.me;
  const accountName = esc(
    data.admin
      ? "Admin"
      : user
        ? +user.parent
          ? user.login
          : user.login.split("@")[0]
        : "Akun",
  );
  const accountLabel =
    '<span class="account-name" title="' +
    accountName +
    '">' +
    accountName +
    "</span>";
  $("header").innerHTML =
    `<div class="wrap">${link("peta", brandMark + "<b>Taman<span>Kata</span></b>", "logo")}
 <nav aria-label="Menu utama">${[
   ["peta", "map", "Peta Hutan"],
   ["learn", "book", "Materi"],
   ["scores", "star", "Bintang"],
 ]
   .map(([url, k, t]) =>
     link(
       url,
       icon(k) + t,
       route === url ||
         (url === "peta" && route.startsWith("misi")) ||
         (url === "learn" && route === "lesson") ||
         (url === "peta" && ["play", "permainan"].includes(route))
         ? "on"
         : "",
     ),
   )
   .join(
     "",
   )}${link(data.admin ? "admin" : user ? "account" : "child-login", icon("user") + accountLabel, "mobile-account" + (["admin", "account", "guardian", "child-login", "register", "recover"].includes(route) ? " on" : ""))}</nav>
 <div class="tools"><button class="round" aria-label="Pengaturan" aria-haspopup="dialog" onclick="document.querySelector('#prefs').showModal()"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path stroke-linejoin="round" d="M10 2h4l.5 2.5 1.7.8 2.3-1.2 2.6 3.3-1.7 2 .4 1.7 2.2 1-.9 4-2.6.1-1.1 1.4.5 2.5-3.7 1.7-1.5-2h-1.4l-1.5 2-3.7-1.7.5-2.5-1.1-1.4-2.6-.1-.9-4 2.2-1 .4-1.7-1.7-2 2.6-3.3 2.3 1.2 1.7-.8Z"/><circle cx="12" cy="12" r="3.4"/></svg></button>${link(data.admin ? "admin" : user ? "account" : "child-login", icon("user") + (data.admin || user ? accountLabel : "Masuk"))}</div></div>`;
  $("nav .on")?.setAttribute("aria-current", "page");
}
function home() {
  selected = keys.indexOf(route.replace("misi-", ""));
  if (selected < 0 || selected > active) selected = active;
  let child = +data.me?.parent,
    rank = data.board.findIndex((r) => r.child == data.me?.id) + 1;
  main.innerHTML = `${child ? link("scores", "Halo, " + esc(data.me.login) + "!" + (rank ? " · Peringkat TamanKata #" + rank : ""), "plain") : ""}<div class="row top"><h1>Hutan Bintang</h1><div class="progress">${data.admin ? "Admin &middot; Misi 1&ndash;5 terbuka" : `${icon("star")} ${sum(data.best)} / 35 <span></span>${data.best.filter(Boolean).length} / 7 misi`}</div></div>
 <section class="map"><div class="scroll"><div class="stage">${landscape()}
 <div class="fireflies night-details" aria-hidden="true">${Array.from({ length: 32 }, (_, i) => '<i style="left:' + (2 + ((i * 37) % 96)) + "%;top:" + (32 + ((i * 29) % 64)) + "%;animation-delay:-" + i * 0.71 + "s;animation-duration:" + (3 + (i % 5) * 0.6) + 's"></i>').join("")}</div>
 ${spots.map(([x, y], i) => `<button data-do="spot:${i}" class="pin ${i > active ? "locked" : ""}" style="left:${x / 12}%;top:${y / 4}%"><b>${i > active ? icon("lock") : i + 1}</b><span>${i + 1}. ${names[i]}</span></button>`).join("")}
 <div class="pipi">${chick}</div></div></div>
 <div class="controls">${btn("prev", '‹<span class="sr">Misi sebelumnya</span>', "round")}${btn("active", icon("map") + "Misi aktif", "plain")}${btn("next", '›<span class="sr">Misi berikutnya</span>', "round")}</div></section>
 <div id="mission"></div>
 <h2 id="games">Permainan Hutan</h2><div class="grid">${[7, 8, 9].map((i) => link("play/" + i, `${illustration(i)}<h3>${names[i]}</h3><p>${desc[i]}</p><span>Mulai bermain ${icon("arrow")}</span>`, "card tint" + i)).join("")}</div>`;
  setupMap();
  showMission(selected);
  if (route !== "permainan") window.scrollTo(0, 0);
  if (route === "permainan") $("#games").scrollIntoView();
}
function showMission(i) {
  selected = i;
  $("[data-do=prev]").disabled = i === 0;
  $("[data-do=next]").disabled = i === 6;
  document
    .querySelectorAll(".pin")
    .forEach((el, j) => el.classList.toggle("chosen", selected === j));
  let copy = desc[i];
  $("#mission").innerHTML =
    `<div class="medal">${i === 0 ? illustration(0) : picture(pics[i])}</div><div class="info"><small>MISI ${i + 1} DARI 7</small><h2>${names[i]} ${stars(data.best[i])}</h2><p>${copy}</p></div><div class="actions">${link("learn/" + i, icon("book") + "Belajar", "btn pale") + link("play/" + i, icon("play") + "Mulai kuis", "btn yellow")}</div>`;
}
const lessonEntries = () => Object.entries(data.lessons);
function learn() {
  let math = [1, 3, 4].includes(num);
  if (math && active < 1) return (location.hash = "peta");
  main.innerHTML = `<h1>Materi belajar</h1><div class="actions">${link("learn/0", "Membaca", math ? "btn pale" : "btn")}${active ? link("learn/1", "Berhitung", math ? "btn" : "btn pale") : btn("locked", icon("lock") + "Berhitung", "btn pale")}</div><br>
 <div class="grid lessons">${lessonEntries()
   .filter(([i]) => math === (+i >= 6 && +i < 12) || +i >= 12)
   .map(([i, [title, pic]]) =>
     link(
       "lesson/" + i + "/" + num,
       `<strong>${illustrated(pic)}</strong><h3>${esc(title)}</h3><span>Buka materi ${icon("arrow")}</span>`,
       "card",
     ),
   )
   .join("")}</div><br>${link("play/" + num, "Mulai kuis · " + names[num])}`;
}
function lesson() {
  let [title, pic, items] = data.lessons[num],
    l = +location.hash.split("/")[2] || 0;
  main.innerHTML = `${link("learn/" + l, "← Materi", "plain")}<div class="panel lesson lesson-${num}"><h1>${esc(title)}</h1><div class="big" id="example">${illustrated(pic)}</div><p>Ketuk untuk mendengar.</p><div class="choices">${items.map((t, i) => btn("read:" + i, illustrated(t), "tile")).join("")}</div><br>${link("play/" + l, "Mulai kuis")}</div>`;
  if (practice[num]) exercise(0);
}
const practice = {
  4: [
    ["Mana yang berbunyi awal sama dengan buku?", "Bulan", "Sapi"],
    ["Mana yang berima dengan sapi?", "Topi", "Bola"],
  ],
  5: [
    ["Apel termasuk apa?", "Buah", "Hewan"],
    ["Apa warna apel ini? 🍎", "Merah", "Hijau"],
  ],
  7: [
    ["Berapa banyak stroberi? 🍓🍓🍓", "3", "2"],
    ["Berapa banyak apel? 🍎🍎", "2", "4"],
  ],
  8: [
    ["Mana yang lebih banyak?", "🍏🍏🍏", "🍏"],
    ["Mana yang lebih sedikit?", "🍊", "🍊🍊"],
  ],
  9: [
    ["Dua ditambah satu?", "3", "1"],
    ["Satu ditambah satu?", "2", "3"],
  ],
  10: [
    ["Tiga dikurangi dua?", "1", "2"],
    ["Empat dikurangi satu?", "3", "2"],
  ],
};
function exercise(i) {
  let [q, a, b] = practice[num][i];
  $("#example").innerHTML =
    `<h3>${illustrated(q)}</h3>${btn("hear:" + i, icon("sound") + "Dengar", "plain")}<div class="choices">${(Math.random() < 0.5 ? [a, b] : [b, a]).map((t) => btn("try:" + i, illustrated(t), "tile " + (t === a ? "match" : "other"))).join("")}</div>`;
}
function historyList(rows) {
  return rows.length
    ? `<div class="history">${rows.map((r) => `<div class="row"><span>${names[r.level_no]}<small>${esc(r.played)} WIB</small></span><b>${r.points} / ${[4, 3, 3][r.level_no - 7] || 5} · ${time(r.duration)}</b></div>`).join("")}</div>`
    : "<p>Belum ada kegiatan selesai.</p>";
}
function account() {
  let m = data.me;
  if (!m) return (location.hash = "child-login");
  const child = +m.parent;
  const tools =
    link("child-login", icon("user") + " Ganti akun", "plain") +
    btn("logout", "Keluar", "btn pale");
  main.innerHTML = `<div class="row profile-header"><div><h2>${child ? "Profil anak" : "Ruang pendamping"}</h2>${child ? "" : '<p class="guardian-id">' + esc(m.login) + "</p>"}</div><div class="actions">${tools}</div></div>`;
  if (child) {
    const done = data.best.filter(Boolean).length;
    main.innerHTML += `<div class="kid-layout"><article class="card child-overview"><div class="kid-id">${picture("🐥")}<h2>${esc(m.login)}</h2></div>
   <div class="family-stats"><div><b>${sum(data.best)} / 35</b>Bintang</div><div><b>${done} / 7</b>Misi selesai</div><div><b>${data.history.length}</b>Sesi belajar</div></div>
   <div class="actions">${link("peta", icon("map") + " Lanjut belajar", "btn yellow")}${link("scores", icon("star") + " Bintangku", "btn pale")}</div></article>
   <article class="card latest"><h3>Kegiatan terakhir</h3>${data.history.length ? historyList(data.history.slice(0, 3)) : "<p>Mulai kuis di Hutan Bintang untuk melihat hasil belajarmu di sini.</p>" + link("learn", icon("book") + " Buka materi", "plain")}</article></div>`;
    return;
  }
  familyDashboard();
}
function scores() {
  const { best, me, history, board } = data;
  const total = sum(best),
    done = best.filter(Number).length;
  const child = me && +me.parent;
  const next = best.findIndex((n, i) => !n && i <= active);
  const target =
    next >= 0
      ? next
      : Math.max(
          0,
          best.findIndex((n, i) => n < 5 && i <= active),
        );
  const album = best
    .map((points, i) => {
      const locked = i > active;
      const content = `<span class="badge-art">${picture(pics[i])}</span><b>${names[i]}</b>${locked ? '<span class="badge-lock">' + icon("lock") + " Terkunci</span>" : stars(points)}`;
      return locked
        ? '<div class="badge-item closed">' + content + "</div>"
        : link(
            "misi-" + keys[i],
            content,
            "badge-item" + (points ? " won" : ""),
          );
    })
    .join("");
  main.innerHTML = `<div class="album-head">
 <h1>Bintangku</h1>
 <section class="card star-banner">
 <div class="star-mascot" aria-hidden="true">${chick}</div>
 <div class="star-count"><h2>${icon("star")} ${total} / 35 bintang</h2>
 <progress max="35" value="${total}" aria-label="Bintang terkumpul"></progress>
 <p>${total === 35 ? "Semua bintang terkumpul!" : done ? done + " dari 7 misi selesai" : "Ayo raih bintang pertamamu!"}</p></div>
 <div class="star-action">${link("misi-" + keys[target], icon("map") + (next < 0 ? "Main lagi" : total ? "Lanjutkan misi" : "Mulai misi"), "btn yellow")}
 ${!me && !data.admin ? link("child-login", "Masuk untuk menyimpan progres", "plain") : ""}</div>
 </section>
 <section class="card album"><h3>Koleksi misi</h3><div class="badge-list">${album}</div></section></div>
 <div class="scores-grid">
 <article class="card"><h3>Riwayat belajar</h3>${history.length ? historyList(history) : "<p>Selesaikan kuis atau permainan untuk melihat hasilnya di sini.</p>"}</article>
 <article class="card"><h3>Peringkat TamanKata</h3>${
   board
     .slice(0, 10)
     .map(
       (r, i) =>
         `<div class="rank-line"><b>${i + 1}</b><span>${r.child == me?.id ? "Kamu" : "Penjelajah " + r.child}</span><strong>${r.total} ${icon("star")}</strong></div>`,
     )
     .join("") || "<p>Belum ada peserta. Ayo jadi yang pertama!</p>"
 }</article>
 </div>${child && total ? certificate(me, total) + btn("print", "Cetak sertifikat") : ""}`;
}

function certificate(child, total) {
  const title =
    total === 35
      ? "Juara Hutan"
      : total >= 10
        ? "Penjelajah Hebat"
        : "Penjelajah Cilik";
  const date = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `<section id="cert" aria-label="Sertifikat penghargaan">
 <div class="award-top"><b>Taman<span>Kata</span></b><strong>Hutan Bintang</strong></div>
 <div class="ribbon">${chick}</div>
 <h2>Sertifikat ${title}</h2>
 <div class="sparkles" aria-hidden="true">${icon("star").repeat(3)}</div>
 <div>Diberikan kepada</div>
 <h3>${esc(child.login)}</h3>
 <div>untuk semangat belajar dan keberhasilan meraih</div>
 <strong class="earned">${icon("star")} ${total} bintang</strong>
 <div>Teruslah menjelajah dan belajar bersama Pipi!</div>
 <time>${date}</time>
 <img src="forest.svg" alt="">
 </section>`;
}
