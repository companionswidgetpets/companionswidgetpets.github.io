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
const SQUARE = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
const NARROW = 0.86;

function width(text: string, stretch = 1): number {
  let em = 0;
  for (const ch of text) {
    if (SQUARE.test(ch)) em += 1.02;
    else if (/\s/.test(ch)) em += 0.4 * stretch;
    else if (/[.,:;!?'’"“”„«»()\-–—·¡¿]/.test(ch)) em += 0.46 * stretch;
    else if (/[ilIjtfr1]/.test(ch)) em += 0.56 * stretch;
    else if (/[mwMWЖШЩЮМжшщюмы]/.test(ch)) em += 1.24 * stretch;
    else if (/\p{Lu}/u.test(ch)) em += 1.03 * stretch;
    else em += 0.88 * stretch;
  }
  return em;
}

/** A headline without its tags. */
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, '\u00a0');

/** The style attribute of a headline that may wrap: how wide its longest word is on a phone. */
export function fitWords(html: string): string {
  // Japanese and Chinese wrap anywhere and Korean between its short words, so they always fit.
  const words = plain(html)
    .split(/[ \n\t-]+/)
    .map((word) => (SQUARE.test(word) ? 0 : width(word, NARROW)));
  return `--word:${Math.max(1, ...words).toFixed(2)}`;
}

/** The same for a headline whose lines are given (`<br>`) and should not wrap on a wide window. */
export function fitLines(html: string): string {
  const lines = html.split(/<br\s*\/?>/).map((line) => width(plain(line).trim()));
  return `${fitWords(html)};--line:${Math.max(1, ...lines).toFixed(2)}`;
}
