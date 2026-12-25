/**
 * Headlines that fit, in every language. The titles are set as large as the window allows,
 * and a long German or Russian word would then run off a phone. A headline's own page knows
 * its words when it is built, so it says how wide the longest of them is and the CSS sets the
 * headline no larger than that word allows (`--word`, in global.css). The home page's two
 * lines are fitted whole (`--line`).
 *
 * Widths are in ems of the title face, near enough and never much too narrow: measured
 * against SF Pro at the titles' weight in all ten languages. A phone's narrower setting of
 * the face takes 0.86 of the room; Chinese, Japanese and Korean characters are always square.
 */
import { mark } from './phrases';

const SQUARE = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
const HANGUL = /[\uac00-\ud7af]/;
const KANA = /[\u3040-\u30ff]/;
const NARROW = 0.86;

function width(text: string, stretch = 1): number {
  let em = 0;
  for (const ch of text) {
    if (SQUARE.test(ch)) em += 1.02;
    else if (/\s/.test(ch)) em += 0.4 * stretch;
    else if (/[«»]/.test(ch)) em += 0.86 * stretch;
    else if (/[—?]/.test(ch)) em += 0.8 * stretch;
    else if (/[.,:;!'’"“”„()\-–·¡¿]/.test(ch)) em += 0.46 * stretch;
    else if (/[ilIjtfr1]/.test(ch)) em += 0.56 * stretch;
    else if (/[mwMWЖШЩЮМжшщюмы]/.test(ch)) em += 1.24 * stretch;
    else if (/\p{Lu}/u.test(ch)) em += 1.03 * stretch;
    else em += 0.88 * stretch;
  }
  return em;
}

/** A headline without its tags. */
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, '\u00a0');

/** How wide the longest thing in a text that shouldn't be broken is: a word, or in Japanese a
 *  phrase. Chinese may break anywhere but in a foreign word. */
function longest(text: string): number {
  const pieces = KANA.test(text)
    ? mark(text).split('<wbr>')
    : text.split(/[ \n\t-]+/).flatMap((word) => (HANGUL.test(word) || !SQUARE.test(word) ? [word] : word.split(SQUARE)));
  return Math.max(1, ...pieces.map((piece) => width(piece, NARROW)));
}

/** The style attribute of a headline that may wrap: how wide its longest word is on a phone. */
export function fitWords(html: string): string {
  return `--word:${longest(plain(html)).toFixed(2)}`;
}

/** The same for a headline whose lines are given (`<br>`) and should not wrap on a wide window.
 *  In characters that are all square a line is short, so it is kept whole on a phone too. */
export function fitLines(html: string): string {
  const lines = html.split(/<br\s*\/?>/).map((line) => plain(line).trim());
  const word = Math.max(...lines.map((line) => (SQUARE.test(line) ? width(line) : longest(line))));
  return `--word:${word.toFixed(2)};--line:${Math.max(1, ...lines.map((line) => width(line))).toFixed(2)}`;
}

/** Words that belong on one line, such as a date. */
export const whole = (text: string) => text.replaceAll(' ', '\u00a0');

/** Several of them in a row, such as a byline, with a dot between: no line starts with the dot. */
export const dotted = (parts: string[]) => parts.map(whole).join('\u00a0· ');
