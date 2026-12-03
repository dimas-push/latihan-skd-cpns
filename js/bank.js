import { MODES, POINTS_PER_QUESTION } from './config.js';
import { seen } from './storage.js';
import { shuffle } from './util.js';
import { createTiuGenerators } from './generators/tiu.js';
import { createTwkGenerators } from './generators/twk.js';

const DATA_FILES = ['twk', 'tiu', 'tkp', 'leksikon'];

// ---------- Ubah data mentah menjadi bentuk soal yang seragam ----------
const fromChoice = (subtest, topic) => (item) => ({
  subtest,
  topic: item.topic || topic,
  text: item.q,
  explanation: item.explanation,
  options: item.options.map((text, i) => ({ text, score: i === item.answer ? POINTS_PER_QUESTION : 0 })),
});

// Opsi TKP di file data selalu urut dari skor 5 ke 1
const fromTkp = (item) => ({
  subtest: 'TKP',
  topic: item.aspect,
  text: item.q,
  explanation: `Aspek ${item.aspect.toLowerCase()}. Lihat poin setiap pilihan di atas.`,
  options: item.options.map((text, i) => ({ text, score: POINTS_PER_QUESTION - i })),
});

export async function loadBank() {
  const [twk, tiu, tkp, lex] = await Promise.all(DATA_FILES.map(async (name) => {
    const res = await fetch(`data/${name}.json`);
    if (!res.ok) throw new Error(`Gagal memuat data/${name}.json`);
    return res.json();
  }));
  return {
    fixed: { TWK: twk.map(fromChoice('TWK', 'Kasus dan konsep')), TIU: tiu.map(fromChoice('TIU')), TKP: tkp.map(fromTkp) },
    generators: { TWK: createTwkGenerators(lex), TIU: createTiuGenerators(lex) },
  };
}

// ---------- Pilih soal: yang belum pernah keluar didahulukan ----------
const keyOf = (q) => q.text.slice(0, 48);

function pickFresh(pool, count) {
  const shown = seen.load();
  if (pool.filter((q) => !shown.has(keyOf(q))).length < count) pool.forEach((q) => shown.delete(keyOf(q)));
  const picked = shuffle(pool).sort((a, b) => shown.has(keyOf(a)) - shown.has(keyOf(b))).slice(0, count);
  picked.forEach((q) => shown.add(keyOf(q)));
  seen.save(shown);
  return picked;
}

function generate(generators, count) {
  const order = shuffle(generators);
  return Array.from({ length: count }, (_, i) => order[i % order.length].make());
}

const prepare = (subtest) => (q) => ({
  subtest,
  topic: q.topic,
  text: q.text,
  figure: q.figure || '',
  explanation: q.explanation,
  options: q.fixedOrder ? q.options : shuffle(q.options),
});

/** Susun soal sesuai mode: urutan blok TWK, TIU, TKP seperti CAT, isi tiap blok diacak. */
export function buildExam(bank, modeKey) {
  return Object.entries(MODES[modeKey].parts).flatMap(([subtest, part]) => {
    const items = [...pickFresh(bank.fixed[subtest], part.bank), ...generate(bank.generators[subtest] || [], part.generated || 0)];
    return shuffle(items).map(prepare(subtest));
  });
}
