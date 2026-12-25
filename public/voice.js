const lettersID =
  "a be ce de e ef ge ha i je ka el em en o pe ki er es te u fe we eks ye zet".split(
    " ",
  );
function pronounce(value) {
  let t = String(value)
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replaceAll("−", " dikurangi ")
    .replaceAll("+", " ditambah ")
    .replaceAll("=", " sama dengan ")
    .replaceAll("·", ", ")
    .replaceAll("…", " ... ")
    .replace(/\s+/g, " ")
    .trim();
  t = t.replace(/\b[A-Z]\b/g, (c) => lettersID[c.charCodeAt(0) - 65]);
  return t
    .replace(/\s+,/g, ",")
    .replace(/bunyi awal (ku|ka|sa|i)$/, "bunyi awal, $1!")
    .trim();
}
let narration,
  voices = [],
  speechId = 0;
function refreshVoices() {
  voices =
    window.speechSynthesis
      ?.getVoices()
      .filter((v) => /^(id|in)(-|_|$)/i.test(v.lang)) || [];
}
refreshVoices();
window.speechSynthesis?.addEventListener("voiceschanged", refreshVoices);
function stopVoice() {
  speechId++;
  if (narration) {
    narration.pause();
    narration = null;
  }
  window.speechSynthesis?.cancel();
}
// Use a single narrator across devices. Only new or missing clips use device speech.
function say(value) {
  stopVoice();
  if (muted) return;
  document.querySelector(".invite")?.classList.remove("invite");
  const id = speechId,
    text = pronounce(value);
  if (!text) return;
  const file = Object.hasOwn(audioFiles, text) ? audioFiles[text] : null;
  const warn = () =>
    notify("Suara bahasa Indonesia belum tersedia untuk bagian ini.");
  function device() {
    if (id !== speechId || muted) return;
    refreshVoices();
    const voice =
      voices.find((v) => /Gadis/i.test(v.name)) ||
      voices.find((v) => /natural|neural|premium/i.test(v.name)) ||
      voices[0];
    if (!voice) return warn();
    const line = /^[A-Z]$/.test(value) ? "Ini huruf " + value + "." : text;
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "id-ID";
    u.voice = voice;
    u.rate = line.length < 12 ? 0.82 : /!$/.test(line) ? 0.98 : 0.9;
    u.pitch = /[!?]$/.test(line) ? 1.14 : 1.04;
    u.onerror = (e) => {
      if (
        id === speechId &&
        !muted &&
        !["interrupted", "canceled"].includes(e.error)
      )
        warn();
    };
    speechSynthesis.speak(u);
  }
  if (!file) return device();
  const clip = (narration = new Audio("suara/" + file + ".mp3?v=gadis2"));
  clip.play().catch((e) => {
    if (id !== speechId || muted) return;
    if (e.name !== "NotAllowedError") return device();
    const listen = $("#round [data-do=listen]");
    if (listen) listen.classList.add("invite");
    else notify("Ketuk lagi untuk mendengar suara.");
  });
}
