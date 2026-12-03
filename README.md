# Latihan SKD CPNS

Website latihan Seleksi Kompetensi Dasar (SKD) CPNS dengan layar menyerupai CAT.

Situs: https://dimas-push.github.io/latihan-skd-cpns/
Statistik pengunjung: https://latihanskd.goatcounter.com

## Fitur
- Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit, serta latihan per subtes
- Nilai dibandingkan dengan passing grade formasi umum, ulasan per topik, dan pembahasan
- Jawaban tetap tersimpan saat tombol Back, refresh, atau tab tertutup
- Ramah pengguna lansia dan buta warna, dengan pengatur ukuran teks

## Struktur
```
index.html            Kerangka halaman: beranda, layar ujian, hasil
css/style.css         Seluruh tampilan, dikelompokkan per bagian
data/                 Bank soal (JSON), mudah ditambah tanpa menyentuh kode
  twk.json            Soal TWK: q, options, answer, explanation
  tiu.json            Soal TIU verbal dan logika
  tkp.json            Soal TKP: opsi urut dari skor 5 ke 1
  leksikon.json       Tabel untuk generator (kata baku, pasal, sinonim, dll.)
js/
  main.js             Titik masuk: memuat bank soal, menghubungkan tombol dan navigasi
  config.js           Mode latihan, passing grade, dan saran per topik
  bank.js             Memuat data dan menyusun soal ujian
  generators/         Pembuat soal acak (deret, hitungan, figural, bahasa, pasal)
  exam.js             Layar ujian: timer, jawaban, navigasi nomor soal
  scoring.js          Perhitungan nilai per subtes dan per topik
  result.js           Halaman hasil, ulasan, dan pembahasan
  home.js             Beranda: riwayat dan lanjutkan ujian
  storage.js          Akses localStorage yang aman
  ui.js, util.js      Fungsi bantu tampilan dan umum
```

## Menambah soal
Tambahkan objek baru di file JSON pada folder `data/`. Untuk TKP, tulis lima opsi berurutan dari sikap terbaik (5 poin) sampai terburuk (1 poin). Urutan opsi diacak otomatis saat ujian.

## Menjalankan di komputer
Modul JavaScript dan file JSON perlu dibuka lewat server, bukan langsung dari file:
```
python -m http.server 8000
```
lalu buka http://localhost:8000.

Website ini latihan mandiri dan tidak berafiliasi dengan BKN. Soal disusun untuk latihan, bukan soal resmi.
