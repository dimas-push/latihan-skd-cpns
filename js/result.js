import { MODES, SUBTESTS, ADVICE, POINTS_PER_QUESTION } from './config.js';
import { history } from './storage.js';
import { scoreExam, topicsOf, pointsOf } from './scoring.js';
import { $, showView } from './ui.js';
import { putContent } from './exam.js';
import { formatNumber } from './util.js';

const LETTERS = 'ABCDE';
const WEAK_RATIO = { TWK: 0.7, TIU: 0.7, TKP: 0.8 };
let finished = null;
let filter = 'all';

export function showResult(state) {
  finished = state;
  const scores = scoreExam(state);
  const keys = Object.keys(scores);
  const total = keys.reduce((t, k) => t + scores[k].score, 0);
  const max = keys.reduce((t, k) => t + SUBTESTS[k].max, 0);
  const passed = keys.every((k) => scores[k].passed);

  $('result-mode').textContent = MODES[state.mode].name;
  $('result-total').textContent = total;
  $('result-max').textContent = `dari ${max}`;
  $('result-verdict').textContent = passed ? 'Lolos passing grade' : 'Belum lolos passing grade';
  $('result-verdict').className = `verdict ${passed ? 'is-pass' : 'is-fail'}`;
  $('result-bars').innerHTML = keys.map((k) => barHtml(k, scores[k])).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    for (const f of document.querySelectorAll('.bar-fill')) f.style.width = f.dataset.width + '%';
  }));
  $('insights').innerHTML = keys.map((k) => insightHtml(k, scores[k], state)).join('');

  history.add({ d: Date.now(), m: state.mode, r: Object.fromEntries(keys.map((k) => [k, scores[k].score])), t: total, l: passed });
  setFilter('all');
  showView('result');
}

function barHtml(key, s) {
  const { max, pass, color } = SUBTESTS[key];
  const status = s.passed ? '✓ aman' : `✕ kurang ${pass - s.score} poin`;
  return `<div class="bar">
    <div class="bar-label"><span>${key}</span><span>${s.score} / ${max}</span></div>
    <div class="bar-track"><div class="bar-fill" style="background:${s.passed ? 'var(--ok)' : color}" data-width="${(s.score / max) * 100}"></div><div class="bar-pass" style="left:${(pass / max) * 100}%"></div></div>
    <small>Batas ${pass} · ${status}</small></div>`;
}

function insightHtml(key, s, state) {
  const { name, max, pass } = SUBTESTS[key];
  const topics = topicsOf(key, state);
  const weak = topics.filter((t) => t.ratio < WEAK_RATIO[key]).slice(0, 3);
  const empty = topics.reduce((n, t) => n + t.empty, 0);
  const target = key === 'TKP'
    ? `Perlu rata-rata 3,7 poin per soal. Anda ${formatNumber(s.raw / s.count)}.`
    : `Perlu ${Math.ceil((pass / max) * 100)}% benar. Anda ${Math.round((s.raw / s.maxRaw) * 100)}% (${s.raw / POINTS_PER_QUESTION} dari ${s.count}).`;
  const rows = topics.map((t) => `<div class="topic">
      <span>${t.topic}</span><span class="topic-value">${key === 'TKP' ? `${formatNumber(t.points / t.count)} dari 5` : `${t.points / POINTS_PER_QUESTION} dari ${t.count}`}</span>
      <div class="meter"><i style="width:${t.ratio * 100}%"></i></div></div>`).join('');
  const advice = weak.length
    ? `<ul>${weak.map((t) => `<li><b>${t.topic}.</b> ${ADVICE[t.topic] || ''}</li>`).join('')}</ul>`
    : '<p>Semua topik sudah kuat.</p>';
  return `<article class="insight">
    <h3>${name}</h3>
    <p class="insight-status ${s.passed ? 'is-pass' : 'is-fail'}">${s.passed ? `✓ Lolos, ${s.score - pass} poin di atas batas.` : `✕ Kurang ${pass - s.score} poin.`}</p>
    <p>${target}</p>
    <h4>Per topik</h4>${rows}
    <h4>Perlu diperbaiki</h4>${advice}
    ${empty ? `<p class="note">${empty} soal kosong. Jawaban salah tidak mengurangi nilai, jadi tetap jawab.</p>` : ''}
  </article>`;
}

// ---------- Pembahasan ----------
const FILTERS = {
  all: () => true,
  wrong: (q, a) => a >= 0 && pointsOf(q, a) < POINTS_PER_QUESTION,
  empty: (q, a) => a < 0,
};

export function setFilter(name) {
  filter = name;
  for (const b of document.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed', String(b.dataset.filter === name));
  const { questions, answers } = finished;
  const items = questions.map((q, i) => (FILTERS[filter](q, answers[i]) ? reviewHtml(q, i, answers[i]) : '')).join('');
  $('review').innerHTML = items || '<p class="note">Tidak ada soal di bagian ini.</p>';
  for (const el of $('review').querySelectorAll('[data-q]')) {
    const q = questions[el.dataset.q];
    el.querySelector('.review-text').textContent = q.text;
    el.querySelector('.review-figure').innerHTML = q.figure;
    el.querySelector('.review-explanation').textContent = q.explanation;
    el.querySelectorAll('[data-o]').forEach((span) => putContent(span, q.options[span.dataset.o]));
  }
}

function reviewHtml(q, i, answer) {
  const best = Math.max(...q.options.map((o) => o.score));
  const options = q.options.map((o, k) => {
    const cls = o.score === best ? 'is-key' : k === answer ? 'is-wrong' : '';
    return `<li class="${cls}"><b>${LETTERS[k]}</b><span data-o="${k}"></span>
      ${o.score === best ? `<span class="tag">✓ ${q.subtest === 'TKP' ? 'terbaik' : 'kunci'}</span>` : ''}
      ${q.subtest === 'TKP' ? `<span class="meta">${o.score} poin</span>` : ''}
      ${k === answer ? '<span class="meta">jawaban Anda</span>' : ''}</li>`;
  }).join('');
  return `<div class="review-item" data-q="${i}">
    <div class="review-head"><span class="pill" style="background:${SUBTESTS[q.subtest].color}">${q.subtest}</span>Nomor ${i + 1}
      <span class="meta">${answer < 0 ? 'Kosong · 0' : `Skor ${pointsOf(q, answer)}`}</span></div>
    <p class="review-text"></p><div class="review-figure"></div><ul>${options}</ul><p class="review-explanation"></p></div>`;
}

export const finishedMode = () => finished?.mode;
