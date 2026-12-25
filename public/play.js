async function play(version) {
  const payload = await api("start", { level: num });
  if (version !== revision) return;
  run = {
    ...payload,
    index: 0,
    score: 0,
    count: 0,
    found: [],
    turned: [],
    start: Date.now(),
  };
  main.innerHTML = `<div class="row">${link(num >= 7 ? "permainan" : "peta", "← Kembali", "plain")}<b id="clock">00:00</b><b id="score"></b></div><article class="panel game-${num}" id="round"></article>`;
  timer = setInterval(
    () =>
      ($("#clock").textContent = time(
        Math.floor((Date.now() - run.start) / 1000),
      )),
    1000,
  );
  round();
}
function round() {
  const r = run;
  $("#score").textContent =
    "★ " + r.score + " / " + (num === 8 ? 3 : r.questions.length);
  if (num === 8) {
    r.prompt = "Ingat letak kartu. Cari gambar dan huruf awalnya.";
    $("#round").innerHTML =
      `<h1>Kebun Ingatan</h1><p>${r.prompt}</p>${btn("listen", icon("sound") + "Dengarkan", "plain")}<div class="memory"></div><div id="feedback" role="status">${btn("hide", "Sudah siap, tutup kartu")}</div><br>${btn("restart", "Acak dan ulangi", "plain")}`;
    memory(true);
  } else {
    const [prompt, pic, options] = r.questions[r.index];
    r.prompt = prompt;
    $("#round").innerHTML =
      `<small>${names[num]} · ${r.index + 1} dari ${r.questions.length}</small><h1>${illustrated(prompt)}</h1>${btn("listen", icon("sound") + "Dengarkan", "plain")}
 <div class="big">${illustrated(pic)}</div>
 ${num === 9 ? `<div class="actions">${btn("minus", "−")}<b id="amount">0</b>${btn("plus", "+")}</div><p id="basket">${emptyBasket}</p>${btn("check", "Cek keranjang", "btn yellow")}` : `<div class="choices">${options.map((o, i) => btn("answer:" + i, illustrated(o), "tile")).join("")}</div>`}
 <div id="feedback" role="status"></div>`;
  }
  say(r.prompt);
}
function memory(show = false) {
  $(".memory").innerHTML = run.cards
    .map((card, i) =>
      btn(
        "flip:" + i,
        show || run.found.includes(i) || run.turned.includes(i)
          ? illustrated(card)
          : picture("🍃"),
        "tile " + (run.found.includes(i) ? "right" : ""),
      ),
    )
    .join("");
}
async function answer(value, target) {
  const r = run;
  if (r.busy || r.done) return;
  r.busy = true;
  try {
    const a = await api("answer", {
      token: r.token,
      index: r.index,
      answer: value,
    });
    if (run !== r) return;
    r.score = a.score;
    $("#score").textContent =
      "★ " + a.score + " / " + (num === 8 ? 3 : r.questions.length);
    if (a.result) clearInterval(timer);
    const msg = a.ok
      ? ["Hebat, benar!", "Wah, kamu berhasil!", "Hore, tepat sekali!"][
          r.index % 3
        ]
      : num < 7
        ? "Yuk, ingat jawabannya. " + a.correct
        : "Coba lagi, ya!";
    say(!a.ok && num < 7 ? "Yuk, ingat jawabannya." : msg);
    if (num === 8) {
      if (a.ok) r.found.push(...value);
      else await new Promise((resolve) => setTimeout(resolve, 900));
      if (run !== r) return;
      r.turned = [];
      memory();
    } else if (target) {
      target.classList.add(a.ok ? "right" : "wrong");
      if (num < 7)
        document.querySelectorAll(".tile").forEach((b) => {
          if (
            r.questions[r.index][2][+b.dataset.do.split(":")[1]] === a.correct
          )
            b.classList.add("right");
        });
    }
    r.done = !!a.result || (num !== 8 && (a.ok || num < 7));
    r.result = a.result;
    $("#feedback").innerHTML =
      `<h3>${illustrated(msg)}</h3>${r.done ? btn("continue", a.result ? "Lihat hasil" : num === 9 ? "Pesanan berikutnya" : "Lanjut " + icon("arrow"), "btn yellow") : ""}`;
  } catch (e) {
    if (run === r && num === 8) {
      r.turned = [];
      memory();
    }
    throw e;
  } finally {
    r.busy = false;
  }
}
function result() {
  let a = run.result,
    total = num === 8 ? 3 : run.questions.length,
    q = data.history.filter((r) => r.level_no === num);
  let record = q.length && a.points > sum(q.map((r) => r.points)) / q.length;
  main.innerHTML = `<article class="panel">${chick}<h1>${a.points ? "Kerja bagus!" : "Yuk, coba lagi!"}</h1>${num < 7 ? stars(a.points) : ""}<h2>${names[num]}</h2><p>${a.points} dari ${total} · ${time(a.duration)} · ${Math.round((100 * a.points) / total)} poin</p>
 <p>${record ? "Di atas rata-rata pribadimu! " : ""}${!data.admin && num < 6 && a.points && !data.best[num] ? names[num + 1] + " sudah terbuka!" : ""}</p>
 <div class="actions">${btn("restart", "Ulangi", "btn pale")}${link(num >= 7 ? "permainan" : "peta", num >= 7 ? "Permainan" : "Peta Hutan")}${link("scores", "Bintangku", "btn yellow")}</div></article>`;
}
async function render({ pendingState } = {}) {
  destroyMap?.();
  destroyMap = null;
  let version = ++revision;
  clearInterval(timer);
  run = null;
  stopVoice();
  let parts = location.hash.slice(1).split("/");
  route = parts[0] || "peta";
  num = Number(parts[1]) || 0;
  try {
    const next = await (pendingState || api("state"));
    if (version !== revision) return;
    data = next;
    active = data.maxUnlocked;
    header();
    window.scrollTo(0, 0);
    if (route === "play") {
      main.innerHTML = "<p>Menyiapkan kegiatan…</p>";
      await play(version);
    } else if (route === "learn" && data.admin && num > active)
      location.hash = "peta";
    else if (route === "learn") learn();
    else if (route === "lesson") lesson();
    else if (route === "scores") scores();
    else if (route === "admin") await adminPanel();
    else if (route === "account") account();
    else if (["register", "guardian", "child-login", "recover"].includes(route))
      main.innerHTML = auth();
    else home();
  } catch (e) {
    main.innerHTML = `<article class="panel"><p>${esc(e.message)}</p>${btn("restart", "Coba lagi")} ${link("peta", "Ke peta")}</article>`;
  }
}
function loginError(form) {
  if (
    !form ||
    !["signin", "recover", "adminLogin", "child", "login"].includes(
      form.dataset.op,
    )
  )
    return;
  const frames = reduceMotion() ? [0, 0] : [0, -7, 7, -5, 5, -2, 0];
  form.animate(
    frames.map((x, i) => ({
      translate: x + "px 0",
      outline:
        i === frames.length - 1 ? "3px solid transparent" : "3px solid #cf5439",
    })),
    { duration: 460 },
  );
}
document.addEventListener("invalid", (e) => loginError(e.target.form), true);
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  let form = e.target,
    fd = new FormData(form),
    op = form.dataset.op,
    props = Object.fromEntries(fd);
  if (op === "signin") {
    props.name = props.name.trim().toLowerCase();
    op = loginType(props.name);
  }
  if (op === "recover" && props.newPass !== props.repeat) {
    loginError(form);
    return notify("Kedua isian baru harus sama.");
  }
  if (op === "changePassword" && props.newPass !== props.repeat)
    return notify("Kata sandi baru tidak sama.");
  if (op === "edit") {
    let v = fd.getAll("field").map((t) => t.trim());
    if (v.length === 3) v[2] = v[2].trim().split(/\r?\n/);
    props = { item: form.dataset.id, value: v };
  }
  let b = form.querySelector("button:not([type=button])");
  b.disabled = true;
  try {
    const result = await api(op, props);
    if (op === "recover") {
      localStorage.tkSession = Date.now();
      location.hash = "child-login";
      notify("Berhasil disimpan. Silakan masuk kembali.");
      return;
    }
    if (op === "adminLogin" && route !== "admin") {
      localStorage.tkSession = Date.now();
      location.hash = "admin";
      return;
    }
    if (
      ["login", "register", "child", "adminLogin", "changePassword"].includes(
        op,
      )
    )
      localStorage.tkSession = Date.now();
    if (op === "add") {
      location.hash = "account/" + result.id;
      notify("Profil anak disimpan.");
    } else if (op === "edit") {
      await render();
      notify("Tersimpan.");
    } else if (op === "adminLogin" || op === "changePassword") {
      await render();
      if (op === "changePassword") notify("Kata sandi sudah diubah.");
    } else location.hash = op === "child" ? "peta" : "account";
  } catch (e) {
    loginError(form);
    problem(e);
  } finally {
    b.disabled = false;
  }
});
document.addEventListener("click", async (e) => {
  const tab = e.target.closest("header a");
  if (tab && tab.hash === location.hash) {
    e.preventDefault();
    if (route === "permainan") $("#games")?.scrollIntoView();
    else {
      window.scrollTo(0, 0);
      if (route === "peta") focusSpot?.(selected);
    }
    return;
  }
  let b = e.target.closest("[data-do]");
  if (!b) return;
  e.preventDefault();
  let [action, arg] = b.dataset.do.split(":"),
    i = +arg,
    r = run;
  try {
    switch (action) {
      case "hear":
        say(practice[num][i][0]);
        break;
      case "try": {
        let ok = b.classList.contains("match");
        let msg = ok ? "Betul!" : "Ayo coba lagi.";
        say(msg);
        notify(msg);
        if (ok) exercise(1 - i);
        break;
      }

      case "spot":
        focusSpot(i);
        break;
      case "next":
        focusSpot(selected + 1);
        break;
      case "prev":
        focusSpot(selected - 1);
        break;
      case "active":
        focusSpot(active);
        break;
      case "locked":
        footstep(true);
        if (!reduceMotion())
          b.animate(
            [0, -6, 6, -4, 4, 0].map((x) => ({
              transform: "translateX(" + x + "px) rotate(" + x / 2 + "deg)",
            })),
            { duration: 390 },
          );
        notify("Raih satu bintang di Rimba Huruf dahulu.");
        break;
      case "read": {
        let t = String(data.lessons[num][2][i]);
        if (!practice[num]) $("#example").innerHTML = illustrated(t);
        say(
          num === 11
            ? [
                "Daun, bunga, daun, bunga.",
                "Tunas, tunas, daun kuning, tunas, tunas, daun kuning.",
                "Daun merah, daun kuning, daun hijau, daun merah, daun kuning, daun hijau.",
              ][i] || t
            : num === 7
              ? t.split(" ")[0]
              : t,
        );
        break;
      }
      case "logout":
        await api("logout");
        localStorage.tkSession = Date.now();
        if (route === "admin") await render();
        else location.hash = "peta";
        break;
      case "print":
        window.print();
        break;
      case "listen":
        if (muted) notify("Aktifkan suara di bagian atas.");
        else say(r.prompt);
        break;
      case "restart":
        await render();
        break;
      case "answer":
        await answer(r.questions[r.index][2][i], b);
        break;
      case "continue":
        if (r.result) result();
        else {
          r.index++;
          r.count = 0;
          r.done = false;
          round();
        }
        break;
      case "hide":
        r.ready = true;
        memory();
        $("#feedback").textContent = "Cari pasangannya!";
        break;
      case "flip":
        if (!r.ready || r.busy || r.found.includes(i) || r.turned.includes(i))
          break;
        r.turned.push(i);
        memory();
        say(r.cards[i]);
        if (r.turned.length === 2) await answer(r.turned);
        break;
      case "plus":
      case "minus":
        if (!r.done && !r.busy) {
          r.count = Math.max(
            0,
            Math.min(8, r.count + (action === "plus" ? 1 : -1)),
          );
          $("#amount").textContent = r.count;
          $("#basket").innerHTML =
            emptyBasket + picture(r.questions[r.index][1]).repeat(r.count);
          say(String(r.count));
        }
        break;
      case "check":
        await answer(String(r.count));
        break;
      case "export":
        if (data.admin) exportReport();
        break;
      case "remove":
        if (confirm("Hapus entri ini?")) {
          await api("edit", { item: arg, value: null });
          await render();
        }
        break;
    }
  } catch (err) {
    problem(err);
  }
});
window.addEventListener("hashchange", changePage);
render();

window.addEventListener("storage", (e) => {
  if (e.key === "tkSession") location.reload();
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});

const audioToggle = $("#audio-enabled");
audioToggle.checked = !muted;
audioToggle.onchange = () => {
  muted = !audioToggle.checked;
  localStorage.tkMute = muted ? "1" : "0";
  stopVoice();
  if (!muted) footstep();
};

// Ignore small direction changes from touch scrolling and edge bounce.
const mobileMenu = matchMedia("(max-width:1000px)");
let scrollAnchor = 0;
function updateMobileMenu() {
  const nav = $("header nav");
  if (!nav) return;
  const y = Math.max(
    0,
    Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
  );
  if (!mobileMenu.matches || y < 16) {
    nav.classList.remove("compact-nav");
    scrollAnchor = y;
  } else if (Math.abs(y - scrollAnchor) >= 14) {
    nav.classList.toggle("compact-nav", y > scrollAnchor);
    scrollAnchor = y;
  }
}
window.addEventListener("scroll", updateMobileMenu, { passive: true });
mobileMenu.addEventListener("change", updateMobileMenu);
