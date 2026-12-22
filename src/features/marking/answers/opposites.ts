/**
 * Words with a clear opposite, for spotting a written answer that uses a mark-scheme
 * point's words the wrong way round ("infrared has a shorter wavelength"). Each pair is
 * two sides; a word belongs to at most one side. "*" matches any ending.
 */
const PAIRS: Array<[string, string]> = [
  [
    "more|most|greater|greatest|high|higher|highest|large|larger|largest|big|bigger|biggest|increas*|gain|gains|gained|gaining|rise|rises|rising|rose",
    "less|least|fewer|fewest|low|lower|lowest|lowers|small|smaller|smallest|decreas*|reduc*|lose|loses|losing|lost|fall|falls|falling|fell|drops|dropped"
  ],
  ["strong|stronger|strongest|strongly", "weak|weaker|weakest|weakly"],
  ["fast|faster|fastest|quick|quicker|quickly|rapid|rapidly", "slow|slower|slowest|slowly"],
  ["long|longer|longest|lengthen*", "short|shorter|shortest|shorten*"],
  ["same|equal|identical|unchanged", "different|differ|differs|unequal"],
  ["positive|positively", "negative|negatively"],
  ["hot|hotter|hottest", "cold|colder|coldest|cool|cooler"],
  ["close|closer|closest|near|nearer|nearest", "far|further|farther|furthest"]
];
const SIDES = PAIRS.map((pair) => pair.map((side) => side.split("|")));

function onSide(word: string, side: string[]): boolean {
  return side.some((w) => (w.endsWith("*") ? word.startsWith(w.slice(0, -1)) : word === w));
}

/** Which side of a pair each of its words is on, in order: "less … more" is [1, 0]. */
function order(words: string[], pair: string[][]): number[] {
  return words.flatMap((w) => (onSide(w, pair[0]) ? [0] : onSide(w, pair[1]) ? [1] : []));
}

/**
 * Whether a sentence may say the opposite of the point: it uses only the opposite of one of the
 * point's words, or, for a point with both sides ("one store decreases and the other increases"),
 * uses them in another order. Words the matched phrasing itself lists never count. The rules can't
 * tell which it is, so this makes a point unsure, never not met.
 */
export function mayBeOpposite(point: string[], sentence: string[], phrasing: string[]): boolean {
  return SIDES.some((pair) => {
    const wanted = order(point, pair);
    if (wanted.length === 0) return false;
    const listed = new Set(order(phrasing, pair));
    const said = order(sentence, pair);
    if (new Set(wanted).size === 2) return said.length >= 2 && new Set(said).size === 2 && said[0] !== wanted[0];
    const [side] = wanted;
    return said.length > 0 && !said.includes(side) && !listed.has(1 - side);
  });
}
