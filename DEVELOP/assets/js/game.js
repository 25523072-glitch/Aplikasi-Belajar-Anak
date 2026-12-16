(() => {
    const main = document.querySelector('main');
    if (!main?.querySelector('[data-activity]')) return;

    const Audio = window.AudioContext || window.webkitAudioContext;
    const preference = 'tamankata-game-muted';
    let muted = false;
    try { muted = localStorage.getItem(preference) === '1'; } catch { }
    let audio, output, music;
    let busy = false;
    let beat = 0;
    const tune = [60, 64, 67, 64, 62, 65, 69, 65, 64, 67, 72, 67, 62, 65, 67, 0];

    function note(pitch, length, delay = 0, volume = .05) {
        if (!audio || muted || !pitch) return;
        const start = audio.currentTime + delay;
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(volume, start + .025);
        envelope.gain.exponentialRampToValueAtTime(.001, start + length);
        oscillator.connect(envelope).connect(output);
        oscillator.start(start);
        oscillator.stop(start + length);
    }

    function unlock() {
        if (!Audio || muted) return;
        try {
            if (!audio) {
                audio = new Audio();
                output = audio.createGain();
                output.connect(audio.destination);
            }
            audio.resume().catch(() => { });
        } catch {
            audio = undefined;
        }
    }

    function updateSound() {
        const toggle = main.querySelector('[data-activity-mute]');
        if (toggle) {
            toggle.hidden = !Audio;
            toggle.textContent = muted ? '🔇 Nyalakan suara' : '🔊 Matikan suara';
        }
        main.querySelectorAll('[data-say]').forEach(button => { button.disabled = muted; });
        if (output) output.gain.value = muted ? 0 : 1;
        if (muted || !audio || document.hidden || !main.querySelector('.activity')) {
            clearInterval(music);
            music = undefined;
            return;
        }
        if (music) return;
        const playBeat = () => {
            note(tune[beat], .32, 0, .026);
            if (beat % 4 === 0) note(tune[beat] - 12, .58, 0, .016);
            beat = (beat + 1) % tune.length;
        };
        playBeat();
        music = setInterval(playBeat, 365);
    }

    async function navigate(url, options, chime = false) {
        if (busy) return;
        busy = true;
        const error = main.querySelector('[data-activity-error]');
        if (error) error.textContent = '';
        main.setAttribute('aria-busy', 'true');
        try {
            const response = await fetch(url, options);
            if (!response.ok) throw new Error(String(response.status));
            const page = new DOMParser().parseFromString(await response.text(), 'text/html');
            const content = page.querySelector('main');
            if (!content?.querySelector('[data-activity]')) {
                location.assign(response.url);
                return;
            }
            document.body.className = page.body.className;
            const nav = document.querySelector('header nav');
            const nextNav = page.querySelector('header nav');
            if (nav && nextNav) nav.replaceChildren(...nextNav.childNodes);
            main.replaceChildren(...content.childNodes);
            document.title = page.title;
            history.replaceState(null, '', response.url);
            document.dispatchEvent(new Event('tamankata:game-view'));
            updateSound();
            if (chime && main.querySelector('.correct-feedback')) {
                [76, 81, 83].forEach((pitch, index) => note(pitch, .32, index * .085, .085));
            }
            scrollTo(0, 0);
            const title = main.querySelector('h1');
            title?.setAttribute('tabindex', '-1');
            title?.focus({ preventScroll: true });
        } catch {
            if (error) error.textContent = 'Halaman belum bisa dimuat. Muat ulang untuk melanjutkan.';
        } finally {
            busy = false;
            main.removeAttribute('aria-busy');
        }
    }

    main.addEventListener('submit', event => {
        const form = event.target;
        if (!form.closest('[data-activity]')) return;
        event.preventDefault();
        unlock();
        updateSound();
        navigate(form.action, { method: 'POST', body: new FormData(form, event.submitter) },
            event.submitter?.name === 'choice');
    });

    main.addEventListener('click', event => {
        if (event.target.closest('[data-activity-mute]')) {
            muted = !muted;
            try { localStorage.setItem(preference, muted ? '1' : '0'); } catch { }
            if (muted) window.speechSynthesis?.cancel();
            else unlock();
            updateSound();
            return;
        }
        if (event.target.closest('[data-say]')) { unlock(); updateSound(); }
        const link = event.target.closest('a[data-activity-link]');
        if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        unlock();
        navigate(link.href);
    });

    main.addEventListener('pointerdown', event => {
        if (event.target.closest('.activity') && !event.target.closest('[data-activity-mute]')) {
            unlock();
            updateSound();
        }
    });
    document.addEventListener('visibilitychange', updateSound);
    addEventListener('pagehide', () => {
        clearInterval(music);
        music = undefined;
    });
    addEventListener('pageshow', updateSound);
    updateSound();
})();