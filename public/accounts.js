async function accountsPage(area) {
  const { accounts } = await api("directory");
  if (!area.isConnected) return;
  const base = "admin/accounts";
  const ref = location.hash.split("/")[2];
  const selected = accounts.find((a) => String(a.id) === ref);
  const parents = accounts.filter((a) => !+a.parent);
  const children = accounts.filter((a) => +a.parent);
  const find = (id) => accounts.find((a) => +a.id === +id);
  const name = (a) => esc(a?.login || "Tidak ditemukan");
  const avatar = (a) => (+a.parent ? picture("🐥") : icon("user"));
  const open = (a) =>
    link(
      base + "/" + a.id,
      `<div class="person">${avatar(a)}<div><b>${name(a)}</b><small>${+a.parent ? "Anak · " + name(find(a.parent)) : "Pendamping · " + children.filter((c) => +c.parent === +a.id).length + " anak"}</small></div></div><span class="state">${+a.disabled ? "Nonaktif" : "Aktif"} ${icon("arrow")}</span>`,
      "person-row",
    );
  const secretFields = (child) => {
    const title = child ? "PIN" : "Kata sandi";
    const attrs = child
      ? 'pattern="[0-9]{4,6}" inputmode="numeric"'
      : 'minlength="8" maxlength="72"';
    return `<label>${title} baru ${child ? "(4–6 angka)" : "(minimal 8 karakter)"}<input required type="password" name="secret" ${attrs} autocomplete="new-password"></label>
  <label>Ulangi ${title.toLowerCase()} baru<input required type="password" name="repeat" ${attrs} autocomplete="new-password"></label>`;
  };
  function profile(child, a) {
    return `<form data-action="${a ? "editUser" : "createUser"}">
  <label>${child ? "Nama pengguna anak" : "Email pendamping"}<input required name="login" value="${a ? name(a) : ""}" ${child ? 'pattern="[a-zA-Z0-9_]{3,24}" placeholder="Nama tanpa spasi"' : 'type="email" maxlength="180"'}></label>
  ${child && !a ? `<label>Pendamping<select required name="parent"><option value="">Pilih pendamping</option>${parents.map((p) => `<option value="${p.id}">${name(p)}</option>`).join("")}</select></label>` : ""}
  ${a ? "<p>Perubahan profil akan mengakhiri sesi akun ini.</p>" : secretFields(child)}
  <button class="btn">${a ? "Simpan perubahan" : "Buat akun"}</button></form>`;
  }
  const back = link(base, "← Semua akun", "plain");
  const creating = ["adult", "child"].includes(ref);
  const child = selected ? !!+selected.parent : ref === "child";
  if (creating) {
    area.innerHTML =
      back +
      `<article class="card account-form"><h3>Tambah ${child ? "anak" : "pendamping"}</h3>${child && !parents.length ? link(base + "/adult", "Buat pendamping terlebih dahulu", "plain") : profile(child)}</article>`;
  } else if (selected) {
    const a = selected,
      disabled = !!+a.disabled;
    const kids = children.filter((k) => +k.parent === +a.id);
    const kind = child ? "PIN" : "kata sandi";
    area.innerHTML =
      back +
      `<div class="account-detail"><article class="card"><div class="person">${avatar(a)}<div><small>${child ? "Anak" : "Pendamping"} · ${disabled ? "Nonaktif" : "Aktif"}</small><h3>${name(a)}</h3></div></div>
    ${child ? link(base + "/" + a.parent, "Pendamping · " + name(find(a.parent)), "plain") : ""}
    <details><summary>Edit profil</summary>${profile(child, a)}</details>
    ${codePanel(a.id)}<details><summary>Reset ${kind}</summary>
    <form data-action="resetSecret"><p>Pastikan identitas pendamping sudah diperiksa. Sesi lama akan berakhir dan progres tetap tersimpan.</p>
    ${secretFields(child)}
    <label>Kata sandi admin<input required type="password" name="adminPass" autocomplete="off"></label>
    <button class="btn">Reset ${kind}</button></form></details>
    <details><summary>${disabled ? "Aktifkan kembali" : "Nonaktifkan akun"}</summary>
    <form data-action="statusUser"><p>Hanya akses akun ini yang berubah. Riwayat belajar dan akun lain tetap tersimpan.</p>
    <button class="btn pale">${disabled ? "Aktifkan" : "Nonaktifkan"}</button></form></details></article>
    <article class="card" id="child-info">${child ? "Memuat progres…" : "<h3>Profil anak</h3>" + (kids.map(open).join("") || "<p>Belum ada profil anak.</p>")}</article></div>`;
    if (child) {
      const { history } = await api("progress", { id: a.id });
      if (!area.isConnected) return;
      const quizzes = history.filter((h) => h.level_no < 7);
      const best = names
        .slice(0, 7)
        .map((_, i) =>
          quizzes.reduce(
            (score, h) =>
              +h.level_no === i ? Math.max(score, +h.points) : score,
            0,
          ),
        );
      $("#child-info").innerHTML =
        `<h3>Progres belajar</h3><p>${sum(best)} / 35 bintang terbaik · ${best.filter(Boolean).length} / 7 misi selesai</p>
    <progress max="35" value="${sum(best)}" aria-label="Bintang terbaik"></progress>
    <p>${quizzes.length} kuis · ${history.length - quizzes.length} permainan · ${time(sum(history.map((h) => h.duration)))} menit:detik</p>
    <p>Rata-rata kuis · ${quizzes.length ? Math.round((20 * sum(quizzes.map((h) => h.points))) / quizzes.length) + "/100" : "Belum ada nilai"}</p>
    ${best.map((n, i) => `<div class="mission-score"><b>${names[i]}</b>${stars(n)}</div>`).join("")}
    <h3>Riwayat kegiatan</h3>${historyList(history)}`;
    }
  } else {
    area.innerHTML = `<article class="card"><div class="actions">${link(base + "/adult", "+ Pendamping")}${link(base + "/child", "+ Anak", "btn pale")}</div>
  <div class="account-search"><label>Cari akun<input id="search-user" type="search" placeholder="Nama anak atau email pendamping"></label>
  <label>Jenis akun<select id="user-role"><option value="">Semua akun</option><option value="adult">Pendamping</option><option value="child">Anak</option></select></label></div>
  <div id="directory"></div></article>`;
    function search() {
      const q = $("#search-user").value.toLowerCase().trim(),
        role = $("#user-role").value;
      const matches = accounts.filter(
        (a) =>
          (!role || role === (+a.parent ? "child" : "adult")) &&
          [a.login, find(a.parent)?.login || ""].some((v) =>
            v.toLowerCase().includes(q),
          ),
      );
      $("#directory").innerHTML =
        `<p>${matches.length} akun</p>` +
        (matches.map(open).join("") || "Belum ada akun yang cocok.");
    }
    $("#search-user").oninput = search;
    $("#user-role").onchange = search;
    search();
  }
  area.onsubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.target,
      op = form.dataset.action,
      props = Object.fromEntries(new FormData(form));
    if (props.secret !== props.repeat)
      return notify("Isian baru dan pengulangan belum sama.");
    delete props.repeat;
    if (selected) props.id = selected.id;
    else props.role = ref;
    if (op === "statusUser") props.disabled = !+selected.disabled;
    if (
      (op === "statusUser" || op === "resetSecret") &&
      !confirm(
        form.querySelector("button").textContent +
          " untuk " +
          selected.login +
          "?",
      )
    )
      return;
    const submit = form.querySelector("button");
    submit.disabled = true;
    try {
      const response = await api(op, props);
      if (!area.isConnected) return;
      form.reset();
      if (creating) location.hash = base + "/" + response.id;
      else await accountsPage(area);
      notify(
        op === "resetSecret"
          ? "Reset berhasil. Gunakan data masuk yang baru."
          : "Perubahan disimpan.",
      );
    } catch (error) {
      problem(error);
    } finally {
      submit.disabled = false;
    }
  };
}
