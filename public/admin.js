function adminPanel() {
  const section = location.hash.split("/")[1] || "report";
  if (!data.admin) {
    main.innerHTML = auth();
    return;
  }
  const tabs = [
    ["report", "Ringkasan"],
    ["accounts", "Akun & progres"],
    ["materials", "Materi"],
    ["questions", "Bank soal"],
    ["settings", "Kata sandi"],
  ];
  main.innerHTML = `<div class="row"><h2>Ruang admin</h2>${btn("logout", "Keluar", "btn pale")}</div><div class="admin-preview">${link("peta", icon("map") + " Coba peta", "btn pale")}<span>Misi 1&ndash;5 terbuka. Misi 6 dan 7 terkunci untuk admin.</span></div><div class="admin-tabs">${data.firstLogin ? "" : tabs.map(([slug, label]) => link("admin/" + slug, label, section === slug ? "btn" : "btn pale")).join("")}</div><section id="workspace"></section>`;
  const menuIcons = ["star", "user", "book", "game", "lock"];
  document.querySelectorAll(".admin-tabs a").forEach((item, i) => {
    item.insertAdjacentHTML("afterbegin", icon(menuIcons[i]));
    if (tabs[i][0] === section) item.setAttribute("aria-current", "page");
  });
  const area = $("#workspace");
  if (data.firstLogin || section === "settings") {
    area.innerHTML = `<div class="password-layout"><form class="panel narrow" data-op="changePassword"><h3>Ganti kata sandi</h3>
    <p>${data.firstLogin ? "Untuk membuka dasbor, ganti kata sandi sementara dengan kata sandi pribadi." : "Sesi admin lain akan berakhir setelah perubahan ini."}</p>
    <label>Kata sandi saat ini<input name="pass" type="password" autocomplete="current-password" required></label>
    <label>Kata sandi baru<input name="newPass" type="password" autocomplete="new-password" required minlength="12" maxlength="72" placeholder="Minimal 12 karakter"></label>
    <label>Ulangi kata sandi baru<input name="repeat" type="password" autocomplete="new-password" required></label>
    <button class="btn">Simpan kata sandi</button></form>
    <aside class="password-guide">
    <div class="guide-title"><svg viewBox="0 0 72 76" width="62" height="66" aria-hidden="true">
      <path d="M36 4Q51 13 65 14V33Q65 58 36 72Q7 58 7 33V14Q21 13 36 4Z" fill="#24735b"/>
      <path d="M36 11Q49 18 58 19V33Q58 53 36 64Q14 53 14 33V19Q24 18 36 11Z" fill="#49a17b"/>
      <path d="M27 35v-6a9 9 0 0 1 18 0v6" stroke="#fff9de" stroke-width="5" fill="none"/>
      <rect x="21" y="32" width="30" height="21" rx="5" fill="#ffcf62"/>
      <path d="M36 41v5" stroke="#634920" stroke-width="5" stroke-linecap="round"/>
    </svg><h3>Syarat kata sandi</h3></div>
    <ul aria-live="polite"><li>Minimal 12 karakter</li><li>Berbeda dari kata sandi saat ini</li><li>Kedua isian kata sandi baru sama</li></ul>
    <p>Gunakan beberapa kata acak yang mudah kamu ingat. Hindari nama anak atau tanggal lahir.</p>
    </aside></div>`;
    const fields = area.querySelector("form").elements;
    const rules = area.querySelectorAll(".password-guide li");
    function updateRules() {
      const current = fields.pass.value,
        next = fields.newPass.value;
      const validLength =
        Array.from(next).length >= 12 &&
        new TextEncoder().encode(next).length <= 72;
      const checks = [
        validLength,
        current && next && current !== next,
        next && next === fields.repeat.value,
      ];
      fields.newPass.setCustomValidity(
        next && !validLength
          ? "Gunakan minimal 12 karakter dan maksimal 72 byte."
          : "",
      );
      rules.forEach((rule, i) => rule.classList.toggle("met", !!checks[i]));
    }
    area.querySelector("form").oninput = updateRules;
    updateRules();
    return;
  }
  if (section === "accounts") return accountsPage(area);
  if (section === "materials" || section === "questions") {
    const quiz = section === "questions";
    const level = Math.min(
      6,
      Math.max(0, parseInt(location.hash.split("/")[2]) || 0),
    );
    const rows = quiz ? Object.entries(data.bank[level]) : lessonEntries();
    const prefix = quiz ? "q-" + level + "-" : "m-0-";
    area.innerHTML = `<div class="card"><h3>${quiz ? "Bank soal" : "Materi belajar"} · ${rows.length}</h3>
    ${
      quiz
        ? `<label>Pilih misi<select id="level">${names
            .slice(0, 7)
            .map(
              (v, i) =>
                `<option value="${i}" ${level === i ? "selected" : ""}>${i + 1}. ${v}</option>`,
            )
            .join("")}</select></label>`
        : ""
    }
    <p>${quiz ? "Setiap kuis mengambil lima soal acak. Masukkan satu jawaban benar dan tiga pilihan berbeda." : "Isi satu contoh per baris. Materi baru tampil di kedua kategori."} Teks baru memakai suara Indonesia dari perangkat jika tersedia.</p>
    ${editor(prefix + Date.now(), quiz ? ["", "", "", "", "", ""] : ["", "", ""], false)}
    ${rows.map(([id, v]) => editor(prefix + id, quiz ? v : [v[0], v[1], v[2].join("\n")], true)).join("")}</div>`;
    if (quiz)
      $("#level").onchange = (e) =>
        (location.hash = "admin/questions/" + e.target.value);
    return;
  }
  const sessions = sum(data.report.map((r) => r.amount));
  area.innerHTML = `<div class="grid overview-stats">${[
    ["Pendamping", data.counts.adults],
    ["Profil anak", data.counts.children],
    ["Sesi selesai", sessions],
  ]
    .map(
      ([k, v]) =>
        `<article class="card"><small>${k}</small><h2>${v}</h2></article>`,
    )
    .join("")}</div>
  <article class="card"><div class="row"><h3>Laporan kegiatan</h3>${btn("export", "Unduh CSV", "btn pale")}</div>
  <p>Hasil akun anak untuk seluruh periode. Waktu menunjukkan total durasi kegiatan selesai.</p>
  ${data.report.length ? data.report.map((r) => `<div class="stat"><b>${names[r.level_no]}</b><span>${r.amount} sesi</span><span>Rata-rata ${Number(r.mean).toLocaleString("id-ID", { maximumFractionDigits: 2 })} / ${[4, 3, 3][r.level_no - 7] || 5} benar</span><span>${time(r.seconds)} menit:detik</span></div>`).join("") : "Belum ada kegiatan selesai."}</article>`;
}
function editor(id, fields, exists) {
  const quiz = fields.length === 6;
  const labels = quiz
    ? [
        "Pertanyaan",
        "Gambar atau simbol",
        "Jawaban benar",
        "Pilihan lain 1",
        "Pilihan lain 2",
        "Pilihan lain 3",
      ]
    : ["Judul", "Ikon", "Isi per baris"];
  return `<details><summary>${exists ? esc(fields[0]) + " " + illustrated(fields[1]) : "+ Tambah " + (quiz ? "soal" : "materi")}</summary>
  <form data-op="edit" data-id="${id}">${fields.map((v, i) => `<label>${labels[i]}<textarea name="field" rows="${!quiz && i === 2 ? 6 : 1}" required>${esc(v)}</textarea></label>`).join("")}
  <div class="actions"><button class="btn">Simpan</button>${exists ? btn("remove:" + id, "Hapus", "plain danger") : ""}</div></form></details>`;
}
function exportReport() {
  const csv = [
    ["Kegiatan", "Sesi", "Rata-rata benar", "Durasi (detik)"],
    ...data.report.map((r) => [
      names[r.level_no],
      r.amount,
      Number(r.mean).toFixed(2),
      r.seconds,
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv.map((row) => row.join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = "Laporan-TamanKata.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
