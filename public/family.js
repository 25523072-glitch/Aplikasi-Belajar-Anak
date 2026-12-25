function childForm(k) {
  const edit = !!k;
  return `<form class="panel narrow" autocomplete="off" data-op="${edit ? "editChild" : "add"}">
 <h2>${edit ? "Edit profil anak" : "Tambah profil anak"}</h2>
 <label>Nama pengguna anak<input required name="nickname" autocomplete="off" autocapitalize="none" spellcheck="false" pattern="[a-zA-Z0-9_]{3,24}" maxlength="24" value="${esc(k?.login || "")}" placeholder="Nama tanpa spasi"></label>
 ${edit ? "<p>Setelah disimpan, anak perlu masuk kembali. Progres tetap tersimpan.</p>" : '<label>PIN anak (4–6 angka)<input type="password" required name="childPin" autocomplete="new-password" maxlength="6" pattern="[0-9]{4,6}" inputmode="numeric"></label>'}
 <button class="btn yellow">${edit ? "Simpan perubahan" : "Simpan profil"}</button></form>`;
}
function familyDashboard() {
  const kids = data.kids,
    chosen = location.hash.split("/")[1];
  const kid = kids.find((k) => String(k.id) === chosen) || kids[0];
  const back = kid
    ? link("account/" + kid.id, "← Kembali ke progres", "plain")
    : "";
  main.innerHTML += `<div id="family-space"></div>`;
  const area = $("#family-space");
  if (!kid || chosen === "add") {
    area.innerHTML =
      back +
      `<div class="family welcome">
   <article class="card journey">
    <div><small>PANDUAN PENDAMPING</small><h2>Mulai petualangan bersama Pipi</h2></div>
    <ol><li><b>Buat profil anak</b><p>Pilih nama pengguna dan PIN yang mudah diingat anak.</p></li>
    <li><b>Jelajahi Hutan Bintang</b><p>Keluar dari akun pendamping, lalu masuk bersama anak memakai profilnya.</p></li>
    <li><b>Ikuti perkembangannya</b><p>Kembali ke sini untuk melihat grafik nilai, bintang, dan waktu belajar anak.</p></li></ol>
    <div class="story" aria-hidden="true">${picture("🌱")}${chick}${illustration(0)}${picture("🦋")}</div>
   </article>${childForm()}</div>`;
  } else {
    const h = kid.history,
      q = h.filter((r) => r.level_no < 7);
    const best = Array(7).fill(0);
    for (const r of q) best[r.level_no] = Math.max(best[r.level_no], +r.points);
    const avg = q.length
      ? Math.round((sum(q.map((r) => r.points)) * 20) / q.length)
      : null;
    area.innerHTML = `<div class="child-switch">${kids.map((k) => link("account/" + k.id, picture("🐥") + esc(k.login), "btn " + (k.id === kid.id ? "" : "pale"))).join("")}${link("account/add", "+ Tambah anak", "plain")}</div>
   <div class="family progress-view"><article class="card">
    <h3>Perkembangan ${esc(kid.login)}</h3>
    <div class="family-stats"><div><b>${sum(best)} / 35</b>Bintang terbaik</div><div><b>${avg === null ? "—" : avg + "/100"}</b>Rata-rata kuis</div><div><b>${time(sum(h.map((r) => r.duration)))}</b>Menit:detik</div></div>
    <label>Nilai kuis<select id="mission-filter"><option value="">Semua misi</option>${names
      .slice(0, 7)
      .map((n, i) => `<option value="${i}">${n}</option>`)
      .join("")}</select></label>
    <div id="trend"></div>
    </article><div class="family-side"><article class="card"><h3>Pengaturan profil</h3>
    <details><summary>Edit nama anak</summary>${childForm(kid)}</details>
    ${codePanel(kid.id)}<details><summary>Reset PIN anak</summary><form data-op="resetChildPin" autocomplete="off">
     <label>PIN baru (4–6 angka)<input required type="password" autocomplete="new-password" name="secret" inputmode="numeric" maxlength="6" pattern="[0-9]{4,6}"></label>
     <label>Ulangi PIN baru<input required type="password" autocomplete="new-password" name="repeat" inputmode="numeric" maxlength="6" pattern="[0-9]{4,6}"></label>
     <label>Kata sandi pendamping<input required type="password" name="parentPass" autocomplete="current-password"></label>
     <p>Anak perlu masuk kembali setelah PIN diganti.</p><button class="btn">Ganti PIN</button></form></details>
    </article><article class="card"><h3>Riwayat kegiatan</h3>${historyList(h)}</article></div></div>`;
    const filter = $("#mission-filter");
    filter.onchange = () =>
      drawTrend(
        q.filter((r) => filter.value === "" || +r.level_no === +filter.value),
      );
    filter.onchange();
  }
  area.onsubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.target,
      op = form.dataset.op,
      values = Object.fromEntries(new FormData(form));
    let props = { id: kid?.id };
    if (op === "resetChildPin") {
      if (values.secret !== values.repeat)
        return notify("Kedua PIN belum sama.");
      props.secret = values.secret;
      props.parentPass = values.parentPass;
    } else if (op === "editChild") {
      props.login = values.nickname;
    } else props = { name: values.nickname, pass: values.childPin };
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const response = await api(op, props);
      if (!area.isConnected) return;
      form.reset();
      if (op === "add") location.hash = "account/" + response.id;
      else await render();
      notify(
        op === "resetChildPin"
          ? "PIN anak berhasil diganti."
          : "Profil anak disimpan.",
      );
    } catch (error) {
      problem(error);
    } finally {
      button.disabled = false;
    }
  };
}
function drawTrend(rows) {
  const panel = $("#trend");
  const latest = rows.slice(0, 7).reverse();
  if (!latest.length) {
    panel.innerHTML = `<div class="no-scores">${illustration(0)}<h3>Belum ada nilai kuis</h3><p>Grafik akan muncul setelah anak menyelesaikan kuis dengan profil ini.</p></div>`;
    return;
  }
  const date = (r) => r.played.slice(8, 10) + "/" + r.played.slice(5, 7);
  panel.innerHTML = `<p>${latest.length} kuis terakhir, dari yang terlama ke terbaru. Ketuk batang untuk melihat rinciannya.</p>
 <div class="plot"><div class="axis"><span>100</span><span>50</span><span>0</span></div><div class="bars">${latest.map((r, i) => `<button aria-label="${names[r.level_no]}, ${r.played}, nilai ${20 * r.points}" data-index="${i}"><span style="height:${20 * r.points}%"><b>${20 * r.points}</b></span><em>${date(r)}</em></button>`).join("")}</div></div>
 <div class="point-info" aria-live="polite"></div>`;
  const bars = panel.querySelectorAll("button");
  function select(i) {
    const r = latest[i];
    bars.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    panel.querySelector(".point-info").innerHTML =
      `<b>${names[r.level_no]} · ${20 * r.points}/100</b><br>${date(r)}/${r.played.slice(0, 4)} · ${r.played.slice(11, 16)} WIB · ${r.points} dari 5 benar`;
  }
  bars.forEach((b, i) => (b.onclick = () => select(i)));
  select(latest.length - 1);
}
