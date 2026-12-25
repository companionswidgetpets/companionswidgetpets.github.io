/**
 * Where a Japanese heading may break. The language has no spaces, so a browser breaks a line
 * anywhere, and a headline's "ウィジェット" ends up half on one line and half on the next. This
 * marks the places between its phrases (<wbr>), and global.css asks for a break only there.
 *
 * Works on a page's HTML: its headings, questions, opening lines and small print, their text
 * only.
 */
const words = new Intl.Segmenter('ja', { granularity: 'word' });

const OPENING = /[「『（(“‘]$/;
const PAUSE = /[、。！？!?：；…]$/;
/** A word that can start a line. A particle or an ending in hiragana belongs to what is before it. */
const STARTS = /^[\p{Script=Han}\p{Script=Katakana}\p{Script=Latin}\d「『（(]/u;
/** Counters and endings that belong to what is before them, as in 14種類, 3分 and iPhone用. */
const ENDING = /^[用選種匹分年月日個的化版中前後上内製側系型別度回本枚色]$/;

/** A Japanese text with a <wbr> wherever a new phrase begins. */
export function mark(text: string): string {
  let out = '';
  for (const { segment } of words.segment(text)) {
    const before = out.replace(/<wbr>$/, '');
    const opens = STARTS.test(segment) && !ENDING.test(segment) && !/\d$/.test(before);
    if (before && !OPENING.test(before) && (opens || (PAUSE.test(before) && /^[\p{L}\d「『（(]/u.test(segment)))) out += '<wbr>';
    out += segment;
  }
  return out;
}

/** A short link and the comma or full stop after it. Safari would put them on separate lines. */
const HELD = /<a\b[^>]*>(?:[^<]|<wbr>){1,16}<\/a>[、。！？]/g;

const PARTS = /(<(h[1-3]|summary)\b[^>]*>|<p class="(?:lead|meta)"[^>]*>)([\s\S]*?)(<\/(?:h[1-3]|summary|p)>)/g;

export function phrases(html: string): string {
  return html.replace(PARTS, (_, open, _tag, inner, close) => {
    const marked = inner.split(/(<[^>]*>|&[^;\s]+;)/).map((part: string, i: number) => (i % 2 ? part : mark(part))).join('');
    return open + marked.replace(HELD, '<span class="held">$&</span><wbr>') + close;
  });
}
