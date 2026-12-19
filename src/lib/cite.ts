/**
 * Citation markers in answers: "[1]", "[2]". Models sometimes write "[1, 3]", "[1-2]",
 * "【1】" or cite a source that does not exist; this turns all of that into clean,
 * valid markers and lists which sources were used.
 */

export function sanitizeCitations(text: string, sourceCount: number): { text: string; cited: number[] } {
  const cited: number[] = [];
  const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= sourceCount;

  const cleaned = text
    .replace(/[【［]\s*(\d+(?:\s*[,–-]\s*\d+)*)\s*[】］]/g, "[$1]")
    .replace(/\[\s*(?:source|sumber)?\s*(\d+(?:\s*[,;–-]\s*(?:source|sumber)?\s*\d+)*)\s*\]/gi, (_, list: string) => {
      const numbers: number[] = [];
      for (const part of list.split(/\s*[,;]\s*/)) {
        const range = part.replace(/source|sumber/gi, "").trim().match(/^(\d+)\s*[–-]\s*(\d+)$/);
        if (range) {
          const from = Number(range[1]);
          const to = Number(range[2]);
          for (let n = from; n <= Math.min(to, from + 5); n++) numbers.push(n);
        } else numbers.push(Number(part.replace(/source|sumber/gi, "").trim()));
      }
      const kept = [...new Set(numbers.filter(valid))];
      for (const n of kept) if (!cited.includes(n)) cited.push(n);
      return kept.map((n) => `[${n}]`).join("");
    })
    .replace(/[ \t]+([.,;:])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  return { text: cleaned, cited };
}

export type Segment = { type: "text"; value: string } | { type: "cite"; n: number };

/** Splits a line into text and citation markers, for rendering markers as buttons. */
export function splitCitations(line: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const match of line.matchAll(/\[(\d+)\]/g)) {
    if (match.index! > last) out.push({ type: "text", value: line.slice(last, match.index) });
    out.push({ type: "cite", n: Number(match[1]) });
    last = match.index! + match[0].length;
  }
  if (last < line.length) out.push({ type: "text", value: line.slice(last) });
  return out;
}
