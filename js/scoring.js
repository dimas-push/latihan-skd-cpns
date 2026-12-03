import { SUBTESTS, POINTS_PER_QUESTION } from './config.js';

export const pointsOf = (question, answer) => (answer >= 0 ? question.options[answer].score : 0);

/** Nilai per subtes. Latihan dengan soal lebih sedikit disetarakan ke skala nilai maksimal ujian asli. */
export function scoreExam({ questions, answers }) {
  const result = {};
  questions.forEach((q, i) => {
    const r = (result[q.subtest] ||= { raw: 0, count: 0 });
    r.raw += pointsOf(q, answers[i]);
    r.count += 1;
  });
  for (const [key, r] of Object.entries(result)) {
    const { max, pass } = SUBTESTS[key];
    r.maxRaw = r.count * POINTS_PER_QUESTION;
    r.score = Math.round((r.raw / r.maxRaw) * max);
    r.passed = r.score >= pass;
  }
  return result;
}

/** Kelompokkan nilai per topik, diurutkan dari yang paling lemah. */
export function topicsOf(subtest, { questions, answers }) {
  const groups = {};
  questions.forEach((q, i) => {
    if (q.subtest !== subtest) return;
    const g = (groups[q.topic] ||= { topic: q.topic, count: 0, points: 0, empty: 0 });
    g.count += 1;
    g.points += pointsOf(q, answers[i]);
    if (answers[i] < 0) g.empty += 1;
  });
  return Object.values(groups)
    .map((g) => ({ ...g, ratio: g.points / (g.count * POINTS_PER_QUESTION) }))
    .sort((a, b) => a.ratio - b.ratio);
}
