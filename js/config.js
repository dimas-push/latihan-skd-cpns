export const SUBTESTS = {
  TWK: { name: 'Tes Wawasan Kebangsaan', max: 150, pass: 65, color: '#b8102a' },
  TIU: { name: 'Tes Intelegensia Umum', max: 175, pass: 80, color: '#2d6a5f' },
  TKP: { name: 'Tes Karakteristik Pribadi', max: 225, pass: 166, color: '#3a3a8c' },
};

// bank: soal dari file data, generated: soal buatan generator
export const MODES = {
  sim: { name: 'Simulasi SKD', minutes: 100, parts: { TWK: { bank: 16, generated: 14 }, TIU: { bank: 8, generated: 27 }, TKP: { bank: 45 } } },
  TWK: { name: 'Latihan TWK', minutes: 15, parts: { TWK: { bank: 7, generated: 8 } } },
  TIU: { name: 'Latihan TIU', minutes: 20, parts: { TIU: { bank: 4, generated: 11 } } },
  TKP: { name: 'Latihan TKP', minutes: 15, parts: { TKP: { bank: 15 } } },
};

export const POINTS_PER_QUESTION = 5;
export const LOW_TIME_MS = 5 * 60 * 1000;
export const TEXT_SIZES = ['1', '1.15', '1.3'];

export const ADVICE = {
  'Kasus dan konsep': 'Pilih jawaban yang paling sesuai aturan dan kepentingan bangsa.',
  'Bahasa Indonesia': 'Hafalkan kata baku yang sering keluar dan cek KBBI saat ragu.',
  'Pasal UUD 1945': 'Utamakan Pasal 1, 27 sampai 34, dan 35 sampai 37.',
  'Lembaga negara': 'Bedakan dulu wewenang MK, MA, dan KY.',
  'Pengamalan Pancasila': 'Cocokkan perilaku dengan kata kunci tiap sila.',
  'Sejarah': 'Buat garis waktu 1908 sampai 1959 dan ulangi.',
  'Verbal': 'Perbanyak kosakata serapan. Untuk analogi, rumuskan dulu hubungan pasangan pertama.',
  'Logika': 'Tulis premis dengan simbol, gambar soal urutan di kertas buram.',
  'Deret angka': 'Cek selisih, selisih tingkat dua, lalu pola selang-seling.',
  'Hitungan soal cerita': 'Latih persen, perbandingan, kecepatan, dan kerja bersama tanpa kalkulator.',
  'Perbandingan kuantitatif': 'Hitung P dan Q terpisah. Variabel dengan dua nilai sering berarti tidak dapat ditentukan.',
  'Figural': 'Amati satu unsur sekaligus: putaran, jumlah, lalu cerminan.',
  'Pelayanan publik': 'Tetap layani dengan ramah dan sesuai prosedur, jangan lempar ke pihak lain.',
  'Jejaring kerja': 'Pilih yang membangun kerja sama langsung, bukan menunggu.',
  'Sosial budaya': 'Pilih yang menghargai perbedaan dan aktif menyesuaikan diri.',
  'Teknologi informasi': 'Mau belajar teknologi baru dan menjaga keamanan data.',
  'Profesionalisme': 'Jujur, akui kesalahan, tolak pelanggaran meski dari atasan.',
  'Antiradikalisme': 'Tolak, beri penjelasan, lalu laporkan.',
};
