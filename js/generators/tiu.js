import { randomInt as R, pick, shuffle, formatNumber as num, formatRupiah as rp } from '../util.js';
import { numeric, fixedChoice, choice, pickWithOthers, withTopic } from './common.js';
import { arrow, letterF, questionMark, angleKey } from './svg.js';

const COMPARE_LABELS = ['P > Q', 'P < Q', 'P = Q', 'P = 2Q', 'Hubungan P dan Q tidak dapat ditentukan'];
const series = (list) => `${list.join(', ')}, ...`;

// ---------- Deret angka ----------
function arithmeticSeries() {
  const a = R(2, 20), d = R(3, 12);
  const s = [0, 1, 2, 3, 4].map((i) => a + i * d), next = a + 5 * d;
  return numeric(series(s), next, [next + d, next - 1, next + 2, next - d + 1], `Bertambah ${d} setiap suku: ${s[4]} + ${d} = ${next}.`);
}

function growingGapSeries() {
  const a = R(1, 10), d = R(1, 4), k = R(1, 3);
  const s = [a];
  let gap = d;
  for (let i = 0; i < 4; i++) { s.push(s[i] + gap); gap += k; }
  const next = s[4] + gap;
  return numeric(series(s), next, [next + k, next - k, next + 1, next + 2 * k], `Selisihnya bertambah ${k} setiap langkah. ${s[4]} + ${gap} = ${next}.`);
}

function alternatingSeries() {
  const a = R(1, 9), p = R(2, 5), b = R(20, 40), q = R(2, 4);
  const s = [a, b, a + p, b - q, a + 2 * p, b - 2 * q, a + 3 * p], next = b - 3 * q;
  return numeric(series(s), next, [a + 4 * p, next - q, next + q, next + 1], `Dua deret berselang-seling. Deret kedua turun ${q}: ${b}, ${b - q}, ${b - 2 * q}, lalu ${next}.`);
}

function geometricSeries() {
  const a = R(1, 5), r = pick([2, 3]);
  const s = [0, 1, 2, 3, 4].map((i) => a * r ** i), next = a * r ** 5;
  return numeric(series(s), next, [next + a * r, next - a * r, s[4] * (r + 1), next + r], `Setiap suku dikali ${r}: ${s[4]} × ${r} = ${next}.`);
}

// ---------- Soal cerita ----------
function stackedDiscount() {
  const price = R(8, 40) * 10000, p = pick([10, 20, 25, 30, 40]), q = pick([10, 20]);
  const afterFirst = price * (1 - p / 100), final = afterFirst * (1 - q / 100);
  return numeric(`Harga tas ${rp(price)} didiskon ${p}%, lalu didiskon lagi ${q}% dari harga baru. Harga akhirnya...`,
    final, [price * (1 - (p + q) / 100), afterFirst, price * (1 - q / 100), final - price * 0.05],
    `${rp(price)} × ${100 - p}% = ${rp(afterFirst)}, lalu × ${100 - q}% = ${rp(final)}. Diskon bertingkat tidak sama dengan diskon ${p + q}%.`, rp);
}

function workTogether() {
  const [a, b] = pick([[6, 3], [12, 6], [10, 15], [12, 4], [20, 30], [6, 12], [18, 9], [24, 12], [15, 10], [30, 20]]);
  const days = (a * b) / (a + b);
  return numeric(`Pak Ahmad mengecat ruangan dalam ${a} hari, Pak Budi dalam ${b} hari. Jika bekerja bersama, selesai dalam ... hari.`,
    days, [(a + b) / 2, Math.abs(a - b), days + 1, days + 2, days - 1], `1/${a} + 1/${b} = ${a + b}/${a * b}, jadi waktunya ${a * b}/${a + b} = ${days} hari.`);
}

function distance() {
  const speed = pick([40, 48, 60, 72, 80]), hours = R(1, 3), minutes = pick([15, 30, 45]);
  const km = speed * (hours + minutes / 60);
  return numeric(`Mobil melaju ${speed} km/jam selama ${hours} jam ${minutes} menit. Jaraknya ... km.`,
    km, [speed * hours + minutes, speed * (hours + minutes / 100), speed * hours, km + speed / 4, km - speed / 4],
    `${minutes} menit = ${num(minutes / 60)} jam. ${speed} × ${num(hours + minutes / 60)} = ${num(km)} km.`);
}

function ratioDifference() {
  const a = R(2, 5), b = a + R(1, 4), unit = R(5, 20) * 10000, total = (a + b) * unit, diff = (b - a) * unit;
  return numeric(`Uang Rina dan Sari berbanding ${a} : ${b} dengan jumlah ${rp(total)}. Selisih uang mereka...`,
    diff, [a * unit, b * unit, diff + unit, diff * 2], `Satu bagian = ${rp(unit)}. Selisih ${b - a} bagian = ${rp(diff)}.`, rp);
}

function targetAverage() {
  const avg = R(70, 80), target = avg + R(2, 4), needed = target * 5 - avg * 4;
  return numeric(`Rata-rata 4 ujian Dewi ${avg}. Agar rata-rata 5 ujian menjadi ${target}, nilai ujian kelima harus...`,
    needed, [target, needed - 5, needed + 5, needed - 2], `Butuh total ${target * 5}, sudah ${avg * 4}. Nilai kelima ${needed}.`);
}

// ---------- Perbandingan kuantitatif ----------
function comparePercent() {
  if (Math.random() < 0.4) {
    const a = pick([12, 15, 25, 40, 60]), b = pick([20, 30, 48, 75, 80]);
    return fixedChoice(`P = ${a}% dari ${b}\nQ = ${b}% dari ${a}`, COMPARE_LABELS, 2, `Keduanya sama dengan ${a} × ${b} / 100 = ${num((a * b) / 100)}.`);
  }
  let a, b, c, d, P, Q;
  do {
    a = pick([10, 20, 25, 30, 40, 50]); b = R(4, 30) * 10; c = pick([10, 20, 25, 30, 40, 50]); d = R(4, 30) * 10;
    P = (a * b) / 100; Q = (c * d) / 100;
  } while (P === Q || P === 2 * Q);
  return fixedChoice(`P = ${a}% dari ${b}\nQ = ${c}% dari ${d}`, COMPARE_LABELS, P > Q ? 0 : 1, `P = ${num(P)} dan Q = ${num(Q)}.`);
}

function compareQuadratic() {
  const r1 = R(1, 6), r2 = r1 + R(2, 5), where = R(0, 2);
  const q = [R(0, r1 - 1), R(r2 + 1, r2 + 5), R(r1 + 1, r2 - 1)][where];
  const reason = [`kedua akar lebih besar dari ${q}`, `kedua akar lebih kecil dari ${q}`, `${q} ada di antara kedua akar`][where];
  return fixedChoice(`x² − ${r1 + r2}x + ${r1 * r2} = 0\nP = x\nQ = ${q}`, COMPARE_LABELS, [0, 1, 4][where], `Akarnya x = ${r1} atau x = ${r2}, dan ${reason}.`);
}

// ---------- Figural ----------
function rotationSeries() {
  const step = pick([45, 90, 135]), start = pick([0, 45, 90]), dots0 = R(1, 2);
  const frameAt = (i) => [(start + i * step) % 360, dots0 + i];
  const [angle, dots] = frameAt(4);
  const used = new Set([angleKey(angle, dots)]);
  const wrongs = [];
  for (const [a, n] of shuffle([[angle + 45, dots], [angle, dots - 1], [angle + 90, dots], [angle, dots + 1], [angle + 180, dots], [angle - 45, dots]])) {
    if (wrongs.length < 4 && !used.has(angleKey(a, n))) { used.add(angleKey(a, n)); wrongs.push(arrow(a, n)); }
  }
  return {
    text: 'Gambar manakah yang melanjutkan pola berikut?',
    figure: `<div class="fig-row">${[0, 1, 2, 3].map((i) => arrow(...frameAt(i))).join('')}${questionMark()}</div>`,
    options: [{ svg: arrow(angle, dots), score: 5 }, ...wrongs.map((svg) => ({ svg, score: 0 }))],
    explanation: `Panah berputar ${step}° searah jarum jam dan titiknya bertambah satu.`,
  };
}

function oddOneOut() {
  const angles = shuffle([0, 45, 90, 135, 180, 225, 270, 315]);
  return {
    text: 'Gambar manakah yang berbeda dari yang lain?',
    options: [{ svg: letterF(angles[4], true), score: 5 }, ...angles.slice(0, 4).map((a) => ({ svg: letterF(a, false), score: 0 }))],
    explanation: 'Empat gambar hanya diputar. Satu gambar dicerminkan, jadi tidak bisa didapat dengan memutar.',
  };
}

// ---------- Verbal ----------
export function createTiuGenerators(lex) {
  const synonym = () => {
    const [[word, meaning], others] = pickWithOthers(lex.sinonim);
    return choice(`${word.toUpperCase()} = ...`, meaning, others.map((o) => o[1]), `${word} bermakna ${meaning}.`);
  };
  const antonym = () => {
    const flip = Math.random() < 0.5;
    const [pair, others] = pickWithOthers(lex.antonim);
    const [word, opposite] = flip ? pair : [pair[1], pair[0]];
    return choice(`Lawan kata ${word.toUpperCase()} adalah...`, opposite, others.map((o) => o[flip ? 1 : 0]), `${word} berlawanan dengan ${opposite}.`);
  };
  const analogy = () => {
    const [[a, b, c, d], others] = pickWithOthers(lex.analogi);
    return choice(`${a.toUpperCase()} : ${b.toUpperCase()} = ${c.toUpperCase()} : ...`, d, others.map((o) => o[3]),
      `Hubungan ${a.toLowerCase()} dengan ${b.toLowerCase()} sama dengan ${c.toLowerCase()} dengan ${d.toLowerCase()}.`);
  };

  return [
    ...[arithmeticSeries, growingGapSeries, alternatingSeries, geometricSeries].map((f) => withTopic('Deret angka', f)),
    ...[stackedDiscount, workTogether, distance, ratioDifference, targetAverage].map((f) => withTopic('Hitungan soal cerita', f)),
    ...[comparePercent, compareQuadratic].map((f) => withTopic('Perbandingan kuantitatif', f)),
    ...[rotationSeries, oddOneOut].map((f) => withTopic('Figural', f)),
    ...[synonym, antonym, analogy].map((f) => withTopic('Verbal', f)),
  ];
}
