import { MODES, SUBTESTS, LOW_TIME_MS } from './config.js';
import { session, preferences } from './storage.js';
import { $, showView } from './ui.js';
import { formatClock } from './util.js';

const LETTERS = 'ABCDE';
let state = null;
let ticker = null;
let onTimeUp = () => {};

export const setTimeUpHandler = (handler) => { onTimeUp = handler; };
export const isRunning = () => Boolean(state) && !state.finished;
export const currentState = () => state;

export function startExam(mode, questions) {
  state = {
    mode,
    questions,
    answers: Array(questions.length).fill(-1),
    current: 0,
    endsAt: Date.now() + MODES[mode].minutes * 60000,
    participantNo: 'SIM' + String(Date.now()).slice(-8),
  };
  open();
}

export function resumeExam(saved) {
  state = { ...saved };
  open();
}

export function finishExam() {
  clearInterval(ticker);
  state.finished = true;
  session.clear();
  return state;
}

function open() {
  state.pending = null;
  $('info-number').textContent = state.participantNo;
  $('info-name').textContent = preferences.name().toUpperCase();
  $('info-limit').textContent = `${MODES[state.mode].minutes} menit`;
  showView('exam');
  render();
  persist();
  clearInterval(ticker);
  ticker = setInterval(tick, 500);
  tick();
}

const persist = () => {
  if (!isRunning()) return;
  const { pending, ...saved } = state;
  session.save(saved);
};

function tick() {
  const left = state.endsAt - Date.now();
  const low = left < LOW_TIME_MS;
  $('timer').textContent = $('mini-timer').textContent = formatClock(left);
  $('timer-label').textContent = low ? 'Waktu hampir habis' : 'Sisa Waktu';
  $('timer-box').classList.toggle('is-low', low);
  $('mini-timer').classList.toggle('is-low', low);
  if (left <= 0) {
    clearInterval(ticker);
    onTimeUp();
  }
}

// ---------- Interaksi ----------
export function select(index) {
  if (index < state.questions[state.current].options.length) {
    state.pending = index;
    render();
  }
}

/** Simpan pilihan (jika ada) lalu pindah ke soal berikutnya; setelah soal terakhir kembali ke nomor 1. */
export function next(save) {
  if (save && state.pending !== null) state.answers[state.current] = state.pending;
  goTo((state.current + 1) % state.questions.length);
}

export function goTo(index) {
  state.pending = null;
  state.current = index;
  render();
  persist();
  if (window.innerWidth < 1100) $('q-subtest').scrollIntoView({ block: 'start' });
}

export const unansweredCount = () => state.answers.filter((a) => a < 0).length;

// ---------- Tampilan ----------
const putContent = (el, option) => {
  if (option.svg) el.innerHTML = option.svg;
  else el.textContent = option.text;
};

function render() {
  const { questions, answers, current, pending } = state;
  const q = questions[current];
  const selected = pending ?? answers[current];

  $('q-subtest').textContent = SUBTESTS[q.subtest].name + (q.subtest === 'TKP' ? ` · ${q.topic}` : '');
  $('q-number').textContent = `Soal Nomor ${current + 1}`;
  $('mini-progress').textContent = `${current + 1}/${questions.length}`;
  $('q-text').textContent = q.text;
  $('q-figure').innerHTML = q.figure;

  $('q-options').innerHTML = q.options.map((_, i) =>
    `<button class="option" role="radio" aria-checked="${selected === i}" data-option="${i}"><i></i><b>${LETTERS[i]}.</b><span></span></button>`).join('');
  [...$('q-options').children].forEach((btn, i) => putContent(btn.querySelector('span'), q.options[i]));

  const answered = answers.filter((a) => a >= 0).length;
  $('info-total').textContent = questions.length;
  $('info-answered').textContent = answered;
  $('info-empty').textContent = questions.length - answered;
  $('btn-finish').disabled = answered < questions.length;

  $('q-grid').innerHTML = questions.map((_, i) => {
    const done = answers[i] >= 0;
    return `<button data-goto="${i}" class="${done ? 'is-done' : 'is-empty'}${i === current ? ' is-current' : ''}" aria-label="Soal ${i + 1}, ${done ? 'sudah' : 'belum'} dijawab">${i + 1}</button>`;
  }).join('');
}

export { putContent };
