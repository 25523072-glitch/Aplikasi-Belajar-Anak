"""Uji integrasi melalui HTTP. Jalankan hanya pada database uji yang sudah diberi seed."""
import html
import os
import re
import sys
import uuid
from http.cookiejar import CookieJar
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPCookieProcessor, Request

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8787"
tag = uuid.uuid4().hex[:8]

def browser():
    client = build_opener(HTTPCookieProcessor(CookieJar()))
    def visit(path, data=None, status=200):
        request = Request(BASE + path, data=None if data is None else urlencode(data).encode())
        try:
            response = client.open(request, timeout=8)
        except HTTPError as error:
            response = error
        with response:
            content = response.read().decode("utf-8")
            assert response.status == status, (path, response.status, content[:500])
            return content
    return visit

def value(page, name):
    return re.search(r'name="' + name + r'" value="([^"]+)"', page)[1]

def submit(client, path, page, status=200, **fields):
    return client(path, dict(csrf=value(page, "csrf"), **fields), status)

def play(client, page, reply, finish, expected, duplicate=False):
    for i, label in enumerate(expected):
        choices = {html.unescape(re.sub(r"<[^>]+>", "", text)).strip(): key for key, text in re.findall(r'name="choice" value="([^"]+)">(.*?)</button>', page)}
        assert len(choices) == 4
        data = dict(attempt=value(page, "attempt"), round=value(page, "round"), choice=choices[label])
        assert data["round"] == str(i)
        if duplicate and i == 0:
            submit(client, finish, page, status=409, attempt=data["attempt"])
        feedback = submit(client, reply, page, **data)
        assert "Jawabanmu benar!" in feedback
        if duplicate and i == 0:
            submit(client, reply, page, status=409, **data)
        if i+1 < len(expected):
            link = re.search(r'href="([^"]+)"[^>]*>(?:Soal|Ronde) berikutnya', feedback)[1]
            page = client(html.unescape(link))
    if finish == "/kuis/selesai.php":
        assert "Skor sudah tersimpan" in feedback
        assert child in client("/skor/leaderboard.php")
    result = submit(client, finish, feedback, attempt=value(feedback, "attempt"))
    assert "100/100" in result
    return result

child = f"Uji-{tag}"
anon = browser()
registration = "/akun/daftar.php"
home = submit(anon, registration, anon(registration), nama=child, avatar="kelinci", pin="1234")
assert child in home and "Ayo belajar" in home
anon("/admin/", status=403)
submit(anon, "/akun/logout.php", home)
duplicate = submit(anon, registration, anon(registration), nama=child, avatar="kelinci", pin="1234")
assert "Nama pengguna sudah dipakai" in duplicate
assert "Selamat Datang di TamanKata" in anon("/akun/pendamping.php?daftar")
assert "Selamat Datang di TamanKata" in anon("/skor/pendamping.php")
anon("/materi/", status=403)
anon("/akun/login.php", {"nama": child}, status=403)
bad_name = submit(anon, "/akun/login.php", anon("/"), nama=child+"-salah", avatar="kelinci", pin="1234")
assert "Nama pengguna atau PIN belum cocok" in bad_name and 'role="alert"' in bad_name
bad_pin = submit(anon, "/akun/login.php", bad_name, nama=child, avatar="rubah", pin="4321")
assert "Nama pengguna atau PIN belum cocok" in bad_pin
assert f'value="{child}"' in bad_pin and 'value="rubah" checked' in bad_pin
home = submit(anon, "/akun/login.php", bad_pin, nama=child, avatar="rubah", pin="1234")
assert child in home and "🦊" in home
submit(anon, "/akun/logout.php", home)
missing_avatar = submit(anon, "/akun/login.php", anon("/"), nama=child, pin="1234")
assert "Pilih satu avatar dulu, ya!" in missing_avatar and 'class="panel stack login-error"' in missing_avatar
assert f'value="{child}"' in missing_avatar and "PIN belum cocok" not in missing_avatar
invalid_avatar = submit(anon, "/akun/login.php", missing_avatar, nama=child, avatar="lain", pin="1234")
assert "Pilih satu avatar dulu, ya!" in invalid_avatar
home = submit(anon, "/akun/login.php", invalid_avatar, nama=child, avatar="panda", pin="1234")
assert child in home and "🐼" in home
no_avatar = browser()
blank = submit(no_avatar, registration, no_avatar(registration), nama=child+"-tanpa-avatar", pin="1234")
assert child+"-tanpa-avatar" in blank
submit(no_avatar, "/akun/logout.php", blank)
blank = submit(no_avatar, "/akun/login.php", no_avatar("/"), nama=child+"-tanpa-avatar", avatar="kucing", pin="1234")
assert child+"-tanpa-avatar" in blank
for n in range(1, 9):
    assert "Mulai Kuis" in anon(f"/materi/lihat.php?id={n}")
for _ in range(2):
    quiz = submit(anon, "/kuis/soal.php?id=1", anon("/materi/lihat.php?id=1"))
    result = play(anon, quiz, "/kuis/jawab.php", "/kuis/selesai.php", ["A","b","Gajah","I","Z"], duplicate=True)
    assert "Jawaban benar 5 dari 5" in result
certificate = re.search(r'href="(sertifikat.php\?id=\d+)">Cetak sertifikat', result)[1]
assert child in anon("/skor/" + certificate)
assert child in anon("/skor/leaderboard.php")
games = [
    ["🍎 Apel","⚽ Bola","🐘 Gajah","🐟 Ikan","🐸 Kodok"],
    ["3","2","4","1","5"],
    ["BA","MI","SU","BO","SA"],
]
for i, choices in enumerate(games, 1):
    game = submit(anon, "/game/", anon("/game/"), id=i)
    assert "Bermain kembali" in play(anon, game, "/game/?aksi=jawab", "/game/?aksi=selesai", choices)
summary = anon("/skor/")
assert "Tebak Suku Kata" in summary
assert summary.count("Huruf A sampai Z") == 2
submit(anon, "/akun/logout.php", anon("/"))
anon("/skor/", status=403)
print("LULUS — akun, peran, 8 materi, kuis ulang, penolakan replay, 3 game, skor, riwayat, leaderboard, sertifikat, logout.")

# Gunakan kredensial admin dari database uji bila tersedia.
admin_email = os.getenv("TAMANKATA_TEST_ADMIN_EMAIL")
if admin_email:
    admin = browser()
    page = submit(admin, "/admin/login.php", admin("/admin/login.php"),
                  email=admin_email, password=os.environ["TAMANKATA_TEST_ADMIN_PASSWORD"])
    assert "Kelola TamanKata" in page
    assert "Durasi kuis selesai" in page
    page = submit(admin, "/admin/", page, op="materi", id=0, judul="Materi Uji " + tag,
                  kategori="membaca", isi="Belajar bersama.", gambar="🌻", urutan=20)
    assert "Belum memiliki soal" in page
    mid = value(page, "id")
    path = "/admin/?id=" + mid
    fields = dict(op="soal", id=mid, qid=0, pertanyaan="Pilih A", gambar="🔤",
                  pilihan0="A", pilihan1="B", pilihan2="C", pilihan3="D")
    rejected = submit(admin, path, page, benar="8", **fields)
    assert "empat pilihan berbeda" in rejected
    updated = submit(admin, path, rejected, benar="0", **fields)
    assert "Soal dan pilihan disimpan" in updated
    qid = value(updated, "qid")
    fields.update(qid=qid, pertanyaan="Pilih D")
    updated = submit(admin, path, updated, benar="3", **fields)
    assert "Pilih D" in updated
    updated = submit(admin, path, updated, op="hapus_soal", id=mid, qid=qid)
    assert "Soal dan pilihannya dihapus" in updated
    deleted = submit(admin, path, updated, op="hapus_materi", id=mid)
    assert "Materi dihapus" in deleted
    protected = submit(admin, "/admin/?id=1", admin("/admin/?id=1"), op="hapus_materi", id=1)
    assert "masih terkait percobaan" in protected
    print("LULUS — akses admin, CRUD materi dan soal, validasi opsi, laporan, perlindungan riwayat.")
