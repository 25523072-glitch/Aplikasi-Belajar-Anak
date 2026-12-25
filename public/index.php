<!doctype html>
<html lang="id">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fffcef">
<link rel="icon" type="image/svg+xml" href="tamankata.svg?v=2">
<title>TamanKata • Hutan Bintang</title>
<link rel="stylesheet" href="style.css?v=20261218am">
<link rel="stylesheet" href="phone.css?v=4">
<div class="page-sky" aria-hidden="true">
    <svg viewBox="0 0 120 120">
        <g class="day-details" fill="#ffd373">
            <circle cx="60" cy="60" r="35" />
            <path stroke="#ffc260" stroke-width="6" stroke-linecap="round" d="M60 6v9m0 90v9M6 60h9m90 0h9M22 22l6 6m64 64 6 6M22 98l6-6m64-64 6-6" />
            <path d="M39 52q4-11 16-14" fill="none" stroke="#fff1b5" stroke-width="5" stroke-linecap="round" />
        </g>
        <g class="night-details" fill="#ffecaf">
            <path d="M70 14A46 46 0 1 0 105 77A42 42 0 0 1 70 14" />
            <path d="M91 19Q92 32 103 33Q92 34 91 47Q90 34 79 33Q90 32 91 19M75 46l2 6 5 2-5 2-2 6-2-6-5-2 5-2z" />
        </g>
    </svg>
    <div class="fireflies night-details"><i style="left:1%;top:34%;animation-duration:4s;animation-delay:-0s"></i><i style="right:8%;top:57%;animation-duration:5s;animation-delay:-0.73s"></i><i style="left:2%;top:80%;animation-duration:6s;animation-delay:-1.46s"></i><i style="right:9%;top:38%;animation-duration:7s;animation-delay:-2.19s"></i><i style="left:3%;top:61%;animation-duration:4s;animation-delay:-2.92s"></i><i style="right:10%;top:84%;animation-duration:5s;animation-delay:-3.65s"></i><i style="left:4%;top:42%;animation-duration:6s;animation-delay:-4.38s"></i><i style="right:11%;top:65%;animation-duration:7s;animation-delay:-5.109999999999999s"></i><i style="left:5%;top:88%;animation-duration:4s;animation-delay:-5.84s"></i><i style="right:12%;top:46%;animation-duration:5s;animation-delay:-6.57s"></i><i style="left:6%;top:69%;animation-duration:6s;animation-delay:-7.3s"></i><i style="right:13%;top:92%;animation-duration:7s;animation-delay:-8.03s"></i><i style="left:7%;top:50%;animation-duration:4s;animation-delay:-8.76s"></i><i style="right:1%;top:73%;animation-duration:5s;animation-delay:-9.49s"></i><i style="left:8%;top:96%;animation-duration:6s;animation-delay:-10.219999999999999s"></i><i style="right:2%;top:54%;animation-duration:7s;animation-delay:-10.95s"></i><i style="left:9%;top:77%;animation-duration:4s;animation-delay:-11.68s"></i><i style="right:3%;top:35%;animation-duration:5s;animation-delay:-12.41s"></i></div>
</div>
<dialog id="prefs" aria-labelledby="prefs-title">
    <div>
        <h2 id="prefs-title">Pengaturan</h2>
        <label>Suara<input type="checkbox" id="audio-enabled"></label>
        <label>Mode gelap<input type="checkbox" id="dark"></label>
        <label>Ukuran teks<select id="size">
                <option value="small">Lebih kecil</option>
                <option selected value="normal">Normal</option>
                <option value="large">Besar</option>
                <option value="xl">Lebih besar</option>
            </select></label>
        <button type="button" class="btn" onclick="this.closest('dialog').close()">Selesai</button>
    </div>
</dialog>
<script>
    for (const id of ['dark', 'size']) {
        const input = document.getElementById(id),
            key = 'tk-' + id
        if (id === 'size') input.value = localStorage[key] || 'normal'
        else input.checked = localStorage[key] === 'yes'

        function apply() {
            if (id === 'size') document.documentElement.dataset.size = input.value
            else document.documentElement.toggleAttribute('data-' + id, input.checked)
        }
        input.onchange = () => {
            apply();
            localStorage[key] = id === 'size' ? input.value : input.checked ? 'yes' : 'no'
        }
        apply()
    }
</script>
<header></header>
<main>
    <p>Menyiapkan taman…</p>
</main>
<footer aria-hidden="true"></footer>
<div id="notice" role="status" hidden></div>
<script src="art.js?v=20261218am"></script>
<script src="pictures.js?v=20261218am"></script>
<script src="audio-list.js?v=20261218am"></script>
<script src="voice.js?v=20261218am"></script>
<script src="app.js?v=20261218am"></script>
<script src="auth.js?v=20261218am"></script>
<script src="map.js?v=20261218am"></script>
<script src="family.js?v=20261218am"></script>
<script src="accounts.js?v=20261218am"></script>
<script src="admin.js?v=20261218am"></script>
<script src="play.js?v=20261218am"></script>

</html>