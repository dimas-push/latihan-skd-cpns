import { pick, shuffle } from '../util.js';
import { choice, fixedChoice, pickWithOthers, withTopic } from './common.js';

const SILA = ['Sila pertama', 'Sila kedua', 'Sila ketiga', 'Sila keempat', 'Sila kelima'];

export function createTwkGenerators(lex) {
  const standardWord = () => {
    const [[std], others] = pickWithOthers(lex.baku);
    return choice('Penulisan kata baku yang tepat adalah...', std, others.map((o) => o[1]),
      `Bentuk baku: ${std}. Bentuk baku pilihan lain: ${others.map((o) => o[0]).join(', ')}.`);
  };

  const nonStandardWord = () => {
    const [[std, nonStd], others] = pickWithOthers(lex.baku);
    return choice('Kata berikut yang tidak baku adalah...', nonStd, others.map((o) => o[0]), `${nonStd} tidak baku, seharusnya ${std}.`);
  };

  // Setiap bit mask memilih bentuk tidak baku untuk kata ke-i; mask 0 berarti semua baku
  const standardGroup = () => {
    const words = shuffle(lex.baku).slice(0, 3);
    const group = (mask) => words.map((pair, i) => pair[(mask >> i) & 1]).join(', ');
    return choice('Kelompok kata yang semuanya baku adalah...', group(0), shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 4).map(group), `Bentuk baku: ${group(0)}.`);
  };

  const constitution = () => {
    const [[article, content], others] = pickWithOthers(lex.pasal);
    return choice(`"${content}" diatur dalam UUD 1945...`, article, others.map((o) => o[0]), `Ketentuan ini ada di ${article}.`);
  };

  const institution = () => {
    const [authority, body] = pick(lex.wewenang);
    const wrongs = shuffle(lex.lembaga.filter((l) => l !== body)).slice(0, 4);
    return choice(`Lembaga yang berwenang ${authority} adalah...`, body, wrongs, `Wewenang ini milik ${body}.`);
  };

  const pancasila = () => {
    const [behavior, sila] = pick(lex.sila);
    return fixedChoice(`"${behavior}" adalah pengamalan...`, SILA, sila - 1, `Termasuk butir ${SILA[sila - 1].toLowerCase()}.`);
  };

  const history = () => {
    const [[event, date], others] = pickWithOthers(lex.sejarah);
    return choice(`${event} terjadi pada...`, date, others.map((o) => o[1]), `${event}: ${date}.`);
  };

  return [
    ...[standardWord, nonStandardWord, standardGroup].map((f) => withTopic('Bahasa Indonesia', f)),
    withTopic('Pasal UUD 1945', constitution),
    withTopic('Lembaga negara', institution),
    withTopic('Pengamalan Pancasila', pancasila),
    withTopic('Sejarah', history),
  ];
}
