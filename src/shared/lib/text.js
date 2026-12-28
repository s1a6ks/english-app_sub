export function normalize(e) {
  return e
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/(\d)[.,](?=\d)/g, "$1·")
    .replace(/[,.!?;:"…]+/g, " ")
    .replace(/\s+-+\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const LOOSE = [
  [/\b(do|does|did|is|are|was|were|have|has|had|could|would|should|must|might)nt\b/g, "$1n't"],
  [/\bcant\b/g, "can't"],
  [/\bwont\b/g, "won't"],
  [/\bim\b/g, "i'm"],
  [/\bive\b/g, "i've"],
  [/\bcolor/g, "colour"],
  [/\bfavorite/g, "favourite"],
  [/\bneighbor/g, "neighbour"],
  [/\bgray\b/g, "grey"],
  [/\bcenter\b/g, "centre"],
  [/\btheater\b/g, "theatre"],
  [/\b(travel|cancel)(ing|ed|er)\b/g, "$1l$2"],
  [/\b(organ|real|recogn|apolog)iz/g, "$1is"],
];

export const CONTRACTIONS = [
  [/\bi'm\b/g, "i am"],
  [/\b(he|she|it|that|there|here|what|who|where|how)'s\b/g, "$1 is"],
  [/\b(you|we|they)'re\b/g, "$1 are"],
  [/\b(i|you|we|they)'ve\b/g, "$1 have"],
  [/\b(i|you|he|she|we|they)'d\b/g, "$1 would"],
  [/\b(i|you|he|she|it|we|they)'ll\b/g, "$1 will"],
  [/\bcan't\b/g, "cannot"],
  [/\bwon't\b/g, "will not"],
  [/\b(\w+)n't\b/g, "$1 not"],
];

export function canonical(e, t = false) {
  let n = normalize(e);
  for (const [r, s] of LOOSE) n = n.replace(r, s);
  for (const [r, s] of CONTRACTIONS) n = n.replace(r, t ? s.replace(/ is$/, " has").replace(/ would$/, " had") : s);
  return n.replace(/\bcan not\b/g, "cannot");
}

export function matchesAny(e, t) {
  const n = [canonical(e), canonical(e, true)];
  return n[0].length > 0 && t.some((r) => n.includes(canonical(r)) || n.includes(canonical(r, true)));
}

export function slug(e) {
  return (
    e
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "x"
  );
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const wordKey = (e) => slug(e.replace(/\([^)]*\)/g, ""));
