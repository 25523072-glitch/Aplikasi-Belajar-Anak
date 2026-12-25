let destroyMap, focusSpot, audioContext;
const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
function enableAudio() {
  if (muted || !window.AudioContext) return;
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
}
function footstep(hit = false, leg = 0) {
  if (muted) return;
  enableAudio();
  const ctx = audioContext;
  if (!ctx) return;
  const now = ctx.currentTime;
  function pulse(freq, end, duration, volume, type) {
    const node = ctx.createOscillator(),
      env = ctx.createGain();
    node.type = type;
    node.frequency.setValueAtTime(freq, now);
    node.frequency.exponentialRampToValueAtTime(end, now + duration);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    node.connect(env).connect(ctx.destination);
    node.start(now);
    node.stop(now + duration);
  }
  if (hit) {
    pulse(245, 47, 0.36, 0.46, "triangle");
    pulse(680, 120, 0.19, 0.17, "square");
  } else {
    pulse(leg % 2 ? 158 : 190, 56, 0.135, 0.32, "sine");
    pulse(520, 155, 0.061, 0.055, "triangle");
  }
}
function setupMap() {
  const view = $(".scroll"),
    stage = $(".stage"),
    p = $(".pipi");
  const trail = stage.querySelector(".world path[stroke-dasharray]");
  const length = trail.getTotalLength();
  const marks = spots.map(([x, y]) => {
    let nearest = 0,
      min = Infinity;
    for (let n = 0; n < length; n += 2) {
      const q = trail.getPointAtLength(n),
        d = (q.x - x) ** 2 + (q.y - y) ** 2;
      if (d < min) {
        min = d;
        nearest = n;
      }
    }
    return nearest;
  });
  view.tabIndex = 0;
  view.setAttribute(
    "aria-label",
    "Peta hutan. Geser ke samping dengan dua jari di touchpad, seret dengan mouse, atau gunakan tombol panah.",
  );
  stage.insertAdjacentHTML(
    "beforeend",
    '<div class="barrier" hidden aria-hidden="true"><b>✦</b></div>',
  );
  const barrier = $(".barrier");
  let w,
    frame,
    busy = false,
    disposed = false,
    follow = true;
  function center(q) {
    view.scrollLeft = (q.x * w) / 1200 - view.clientWidth / 2;
  }
  function point(i) {
    return { x: spots[i][0], y: spots[i][1] };
  }
  function place(el, q) {
    el.style.left = q.x / 12 + "%";
    el.style.top = q.y / 4 + "%";
  }
  function rest() {
    place(p, point(selected));
    p.style.translate = "";
    p.style.rotate = "";
    barrier.hidden = true;
    barrier.classList.remove("hit");
    busy = false;
  }
  function resize() {
    const mobile = matchMedia("(max-width:1000px)").matches;
    if (mobile) {
      const nav = $("header nav"),
        mission = $("#mission");
      const room =
        nav.getBoundingClientRect().bottom -
        nav.offsetHeight +
        scrollY -
        mission.getBoundingClientRect().bottom +
        view.clientHeight -
        14;
      const height = Math.max(
        198,
        Math.min(innerWidth <= 700 ? 350 : 400, Math.floor(room)),
      );
      view.style.height = height + "px";
      view.classList.toggle("compact", height < 325);
    } else {
      view.style.height = "";
      view.classList.remove("compact");
    }
    w = Math.max(
      view.clientWidth * 1.14,
      view.clientHeight * 3,
      mobile ? 920 : 0,
    );
    stage.style.width = w + "px";
    stage.style.height = "100%";
    center(point(selected));
  }
  resize();
  rest();
  const observer = new ResizeObserver(resize);
  observer.observe(view);
  for (const el of [$("#mission"), $("header"), $(".top"), $("header nav")])
    observer.observe(el);
  window.addEventListener("resize", resize);
  // Native horizontal scrolling handles touchscreens and two-finger trackpad gestures.
  let start = null,
    drag = false;
  view.onpointerdown = (e) => {
    if (e.button !== 0) return;
    enableAudio();
    drag = false;
    if (e.pointerType === "touch") {
      follow = false;
      return;
    }
    start = { id: e.pointerId, x: e.clientX, left: view.scrollLeft };
  };
  view.onpointermove = (e) => {
    if (start?.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (!drag && Math.abs(dx) < 5) return;
    drag = true;
    follow = false;
    view.setPointerCapture(e.pointerId);
    view.classList.add("dragging");
    view.scrollLeft = start.left - dx;
  };
  view.onpointerup =
    view.onpointercancel =
    view.onlostpointercapture =
    view.onpointerleave =
      (e) => {
        if (e.type === "pointerleave" && view.hasPointerCapture(e.pointerId))
          return;
        start = null;
        view.classList.remove("dragging");
      };
  view.addEventListener(
    "click",
    (e) => {
      if (drag && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  view.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        return;
      }
      if (e.deltaX || e.shiftKey) follow = false;
    },
    { passive: false },
  );
  view.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    follow = false;
    view.scrollLeft += e.key === "ArrowRight" ? 100 : -100;
  };
  function animate(ms, draw) {
    return new Promise((resolve) => {
      const start = performance.now();
      function tick(t) {
        if (disposed) return;
        const f = Math.max(0, Math.min(1, (t - start) / ms));
        draw(f);
        if (f < 1) frame = requestAnimationFrame(tick);
        else resolve();
      }
      frame = requestAnimationFrame(tick);
    });
  }
  async function walk(from, to) {
    const steps = Math.min(
      12,
      Math.max(3, Math.round(Math.abs(to - from) / 43)),
    );
    let prev = -1;
    await animate(steps * 155, (f) => {
      const q = trail.getPointAtLength(from + (to - from) * f);
      const step = Math.floor(f * steps);
      if (step !== prev && step < steps) {
        footstep(false, step);
        prev = step;
      }
      place(p, q);
      p.style.translate =
        "0 " + -Math.abs(Math.sin(f * steps * Math.PI)) * 13 + "px";
      p.style.rotate = 8 * Math.sin(f * steps * Math.PI) + "deg";
      if (follow) center(q);
    });
  }
  focusSpot = async (i) => {
    if (busy || disposed || i < 0 || i >= spots.length) return;
    enableAudio();
    follow = true;
    if (i === selected) {
      center(point(i));
      return;
    }
    busy = true;
    const locked = i > active,
      start = marks[selected];
    const target = locked ? (marks[active] + marks[active + 1]) / 2 : marks[i];
    if (locked) {
      place(barrier, trail.getPointAtLength(target + 18));
      barrier.hidden = false;
    }
    if (!reduceMotion()) await walk(start, target);
    if (disposed) return;
    if (locked) {
      footstep(true);
      notify(
        data.admin
          ? "Misi ini terkunci untuk admin."
          : "Raih satu bintang di " + names[active] + " dulu, yuk!",
      );
      barrier.classList.add("hit");
      if (!reduceMotion()) {
        await animate(420, (f) => {
          p.style.translate =
            -18 * Math.sin(f * Math.PI) +
            "px " +
            -24 * Math.sin(f * Math.PI) +
            "px";
          p.style.rotate = -28 * Math.sin(f * Math.PI) + "deg";
        });
        await walk(target, start);
      }
    } else {
      showMission(i);
      if (route === "permainan") {
        route = "peta";
        header();
      }
      history.replaceState(null, "", "#misi-" + keys[i]);
    }
    if (follow) center(point(selected));
    rest();
  };
  destroyMap = () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("resize", resize);
  };
}
let navigation = 0;
async function changePage() {
  const id = ++navigation;
  destroyMap?.();
  stopVoice();
  const previous = document.querySelector(".clouds");
  const start = previous ? Number(getComputedStyle(previous).opacity) : 0;
  previous?.remove();
  if (reduceMotion()) return render();
  const veil = document.createElement("div");
  veil.className = "clouds";
  veil.setAttribute("aria-hidden", "true");
  const night = document.documentElement.hasAttribute("data-dark");
  const sky = night
    ? '<path fill="#ffdf8a" d="M53 17A44 44 0 1 0 103 75A39 39 0 0 1 53 17Z"/><path fill="#fff4bc" d="M81 15Q83 30 96 32Q83 34 81 49Q79 34 66 32Q79 30 81 15M102 46L105 53L112 56L105 59L102 66L99 59L92 56L99 53Z"/>'
    : '<g stroke="#ffdd65" stroke-width="7" stroke-linecap="round">' +
      Array.from(
        { length: 12 },
        (_, i) =>
          '<path transform="rotate(' + i * 30 + ' 60 60)" d="M60 7v10"/>',
      ).join("") +
      '</g><circle cx="60" cy="60" r="33" fill="#ffce43" stroke="#ffed99" stroke-width="4"/><path d="M40 55Q43 43 54 41" fill="none" stroke="#fff1ae" stroke-width="5" stroke-linecap="round"/>';
  veil.innerHTML =
    '<svg viewBox="0 0 120 120">' + sky + "</svg><div></div><div></div>";
  const pendingState = api("state");
  pendingState.catch(() => {}); // render handles failures once the sky covers the page
  document.body.append(veil);
  await veil.animate([{ opacity: start }, { opacity: 1 }], {
    duration: (night ? 340 : 290) * (1 - start),
    easing: "ease-in-out",
    fill: "forwards",
  }).finished;
  if (id !== navigation) return;
  try {
    await render({ pendingState });
    if (id !== navigation) return;
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: night ? 420 : 380,
      easing: "cubic-bezier(.22,.18,.45,1)",
      fill: "forwards",
    }).finished;
  } finally {
    veil.remove();
  }
}
