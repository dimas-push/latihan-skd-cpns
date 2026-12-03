import { formatNumber, round2, shuffle } from '../util.js';

export const OPTION_COUNT = 5;
const FULL = 5;

/** Soal pilihan ganda: satu jawaban benar (5 poin), sisanya 0. */
export const choice = (text, correct, wrongs, explanation) => ({
  text,
  explanation,
  options: [{ text: correct, score: FULL }, ...wrongs.map((w) => ({ text: w, score: 0 }))],
});

/** Soal dengan urutan opsi tetap, misalnya perbandingan kuantitatif atau sila. */
export const fixedChoice = (text, labels, correctIndex, explanation) => ({
  text,
  explanation,
  fixedOrder: true,
  options: labels.map((label, i) => ({ text: label, score: i === correctIndex ? FULL : 0 })),
});

/** Soal hitungan: opsi salah diambil dari kandidat, lalu ditambah angka di sekitar jawaban bila kurang. */
export function numeric(text, answer, candidates, explanation, format = formatNumber) {
  const correct = round2(answer);
  const labels = [format(correct)];
  const tryAdd = (c) => {
    const label = format(round2(c));
    if (labels.length < OPTION_COUNT && c > 0 && !labels.includes(label)) labels.push(label);
  };
  candidates.forEach(tryAdd);
  const step = Math.max(1, Math.round(correct * 0.05));
  for (let k = 1; labels.length < OPTION_COUNT; k++) tryAdd(correct + step * Math.ceil(k / 2) * (k % 2 ? 1 : -1));
  return choice(text, labels[0], labels.slice(1), explanation);
}

/** Ambil satu entri dan beberapa entri lain yang berbeda dari tabel data. */
export function pickWithOthers(list, count = 4) {
  const [target, ...rest] = shuffle(list);
  return [target, rest.slice(0, count)];
}

/** Bungkus generator agar setiap soal membawa label topik untuk ulasan hasil. */
export const withTopic = (topic, make) => ({ topic, make: () => ({ ...make(), topic }) });
