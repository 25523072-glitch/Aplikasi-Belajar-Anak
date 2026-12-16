let timerInterval;
function bindTimer() {
    clearInterval(timerInterval);
    const timer = document.querySelector('[data-elapsed]');
    if (!timer) return;
    const loadedAt = performance.now();
    const update = () => {
        const seconds = Number(timer.dataset.elapsed) + Math.floor((performance.now() - loadedAt) / 1000);
        timer.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    };
    update();
    timerInterval = setInterval(update, 250);
}

function bindSpeech() {
    if (!('speechSynthesis' in window)) return;
    document.querySelectorAll('[data-say]').forEach(button => {
        button.hidden = false;
        button.addEventListener('click', () => {
            const status = document.querySelector('#audio-status');
            const voice = speechSynthesis.getVoices().find(item => /^id(?:[-_]|$)/i.test(item.lang));
            if (!voice) {
                status.textContent = 'Suara Bahasa Indonesia belum tersedia di perangkat ini.';
                return;
            }
            status.textContent = '';
            speechSynthesis.cancel();
            const phrase = new SpeechSynthesisUtterance(button.dataset.say);
            phrase.voice = voice;
            phrase.lang = 'id-ID';
            phrase.rate = 0.8;
            phrase.onerror = event => {
                if (event.error !== 'canceled' && event.error !== 'interrupted') {
                    status.textContent = 'Audio belum bisa diputar.';
                }
            };
            speechSynthesis.speak(phrase);
        });
    });
}

document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
function bindActivityView() {
    bindTimer();
    bindSpeech();
}

bindActivityView();
document.addEventListener('tamankata:game-view', () => {
    window.speechSynthesis?.cancel();
    bindActivityView();
});
