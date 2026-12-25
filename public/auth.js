function loginType(value) {
  const name = value.trim().toLowerCase();
  return name === "admin"
    ? "adminLogin"
    : name.includes("@")
      ? "login"
      : "child";
}
function welcomeScene(register) {
  return `<section class="welcome-scene">
 <div class="welcome-copy"><strong>Hutan Bintang</strong>
 <h2>${register ? "Temani anak<br> belajar" : "Ayo belajar<br> bersama Pipi!"}</h2>
 <p>${register ? "Buat profil anak dan ikuti perkembangannya dari misi pertama." : "Baca kata, hitung buah, dan kumpulkan bintang di tujuh misi."}</p></div>
 <div class="welcome-art" aria-hidden="true">
 <div class="welcome-pipi">${chick}${illustration(0)}</div>
 <img src="forest.svg" alt="">
 </div></section>`;
}
function auth() {
  const reset = route === "recover",
    register = route === "register";
  const op = reset ? "recover" : register ? "register" : "signin";
  const showScene = !reset;
  return `${showScene ? '<div class="login-home">' + welcomeScene(register) : ""}<form class="panel narrow sign" data-op="${op}">
 ${showScene ? "" : brandMark}<h2>${reset ? "Pulihkan akun" : register ? "Daftar pendamping" : "Masuk ke TamanKata"}</h2>
 <label>${register ? "Email pendamping" : "Nama pengguna atau email"}
 <input name="name" required maxlength="180" type="${register ? "email" : "text"}" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${register ? "nama@contoh.com" : "Nama anak, email, atau admin"}"></label>
 ${
   reset
     ? `<p id="hint">Masukkan nama pengguna atau email untuk melihat cara mendapatkan kode.</p>
 <button type="button" class="btn pale" id="email-code">Kirim kode ke email</button><p role="status" id="email-status"></p>
 <label>Kode pemulihan<input name="code" required autocomplete="one-time-code" maxlength="16" pattern="[a-fA-F0-9]{16}"></label>`
     : ""
 }
 <label><span id="pass-label">${reset ? "Kata sandi atau PIN baru" : register ? "Kata sandi (minimal 8 karakter)" : "Kata sandi atau PIN"}</span>
 <input type="password" required name="${reset ? "newPass" : "pass"}" maxlength="72" autocomplete="${reset || register ? "new-password" : "current-password"}" ${register ? 'minlength="8"' : ""}></label>
 ${op === "signin" ? '<small id="pin-help" hidden>Belum punya PIN? Minta pendamping mengatur PIN di profil anak.</small>' : ""}
 ${reset ? '<label>Ulangi kata sandi atau PIN baru<input required type="password" name="repeat" autocomplete="new-password"></label>' : ""}
 <button class="btn yellow">${reset ? "Simpan dan masuk kembali" : register ? "Buat akun" : "Masuk"}</button>
 <div class="login-links">${reset || register ? link("child-login", register ? "Sudah punya akun? Masuk" : "Kembali ke halaman masuk", "plain") : link("recover", "Lupa kata sandi atau PIN?", "plain") + link("register", "Daftar pendamping", "plain")}</div></form>${showScene ? "</div>" : ""}`;
}
function syncLogin(form) {
  const value = form.elements.namedItem("name").value.trim();
  const type = loginType(value),
    child = !!value && type === "child";
  const reset = form.dataset.op === "recover";
  if (reset) {
    $("#email-status").textContent = "";
    $("#hint").textContent = !value
      ? "Masukkan nama pengguna atau email."
      : (child
          ? "Kode akan dikirim ke email pendamping."
          : type === "login"
            ? "Kode akan dikirim ke email akun ini."
            : "Kode akan dikirim ke email admin.") + " Berlaku 15 menit.";
  }
  if (!reset) form.querySelector("#pin-help").hidden = !child;
  const input = form.elements.namedItem(reset ? "newPass" : "pass");
  const min = type === "adminLogin" ? 12 : 8;
  input.required = true;
  input.inputMode = child ? "numeric" : "text";
  input.minLength = reset ? (child ? 4 : min) : 0;
  if (child) input.pattern = "[0-9]{4,6}";
  else input.removeAttribute("pattern");
  $("#pass-label").textContent = reset
    ? child
      ? "PIN baru (4–6 angka)"
      : "Kata sandi baru (minimal " + min + " karakter)"
    : child
      ? "PIN anak (4–6 angka)"
      : value
        ? "Kata sandi"
        : "Kata sandi atau PIN";
}
document.addEventListener("input", (e) => {
  if (e.target.matches('.sign:not([data-op="register"]) input[name="name"]'))
    syncLogin(e.target.form);
});
function codePanel(id) {
  return `<details><summary>Buat kode pemulihan</summary><form data-code="${Number(id)}">
 <label>Kata sandi Anda<input type="password" required autocomplete="off" name="proof"></label>
 <button class="btn pale">Buat kode</button><p role="status"></p></form></details>`;
}
document.addEventListener(
  "submit",
  async (e) => {
    const form = e.target;
    if (!form.matches("form[data-code]")) return;
    e.preventDefault();
    e.stopPropagation();
    const button = form.querySelector("button"),
      out = form.querySelector("p");
    button.disabled = true;
    out.textContent = "";
    try {
      const result = await api("issueCode", {
        id: form.dataset.code,
        proof: form.elements.proof.value,
      });
      out.textContent =
        "Kode sekali pakai " +
        result.code +
        " berlaku 15 menit. Berikan hanya kepada pemilik akun.";
    } catch (err) {
      problem(err);
    } finally {
      form.reset();
      button.disabled = false;
    }
  },
  true,
);

document.addEventListener("click", async (e) => {
  const button = e.target.closest("#email-code");
  if (!button) return;
  const form = button.form,
    input = form.elements.namedItem("name"),
    name = input.value.trim();
  if (!name) {
    input.focus();
    return notify("Isi nama pengguna atau email terlebih dahulu.");
  }
  const status = $("#email-status");
  button.disabled = true;
  status.textContent = "Meminta kode...";
  try {
    await api("mailCode", { name });
    if (input.value.trim() === name)
      status.textContent =
        "Jika akun terdaftar, cek kotak masuk atau folder spam. Kode hanya berlaku sekali.";
  } catch (err) {
    if (input.value.trim() === name) status.textContent = err.message;
  } finally {
    button.disabled = false;
  }
});
