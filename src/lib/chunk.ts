import { sentences } from "./text.ts";
import type { CustomDoc } from "./types.ts";

/** Target size of a passage. Small enough to cite precisely, big enough to hold a whole rule. */
export const CHUNK_CHARS = 700;
const MAX_CHUNKS = 400;

/** Tidies text pulled out of a PDF: joins hyphenated line breaks and collapses spacing. */
export function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/(\w)-\n(\w)/g, "$1$2")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const NUMBERED = /^(?:\d+(?:\.\d+)*[.)]?|[IVX]+\.|[A-Z]\.|Bab|BAB|Pasal|Article|Section|Chapter|Bagian)\s+\S/;
const BULLET = /^(?:[-•*▪●]|\d+[.)]|[a-z][.)])\s/;

/** A line that opens a new section: "4. Gaji", "BAB II", "## Cuti", "PASAL 7". */
export function isHeading(line: string, previous: string | undefined): boolean {
  const text = line.trim();
  if (!text || text.length > 90 || /[.,;:]$/.test(text)) return false;
  if (/^#{1,6}\s/.test(text)) return true;
  if (NUMBERED.test(text) && text.split(/\s+/).length <= 10) return true;
  if (/^[A-Z0-9][A-Z0-9 &/()-]{3,}$/.test(text)) return true;
  // A short line after a finished sentence or a blank line, starting with a capital.
  return text.length <= 60 && /^[A-Z]/.test(text) && (previous === undefined || previous.trim() === "" || /[.:!?]$/.test(previous.trim()));
}

/**
 * Splits pages into passages. Each section (a heading and the text under it) becomes
 * one passage, so a citation points at exactly one rule; very short sections are merged
 * and long ones are cut between sentences at about CHUNK_CHARS. A passage never spans two
 * pages, so every citation can name its page. The first line of a passage is its heading
 * when it has one.
 */
export function chunkPages(pages: { page: number; text: string }[]): CustomDoc["chunks"] {
  const chunks: CustomDoc["chunks"] = [];
  for (const { page, text } of pages) {
    // 1. Sections: heading + body lines (wrapped lines joined back together).
    const sections: { heading: string; body: string }[] = [];
    let current: { heading: string; body: string } = { heading: "", body: "" };
    const lines = tidy(text).split("\n");
    lines.forEach((raw, index) => {
      const line = raw.trim();
      if (isHeading(line, lines[index - 1])) {
        if (current.heading || current.body) sections.push(current);
        current = { heading: line.replace(/^#{1,6}\s+/, ""), body: "" };
        return;
      }
      if (!line) {
        if (current.body && !current.body.endsWith("\n\n")) current.body += "\n\n";
        return;
      }
      const joiner = !current.body || current.body.endsWith("\n") ? "" : BULLET.test(line) ? "\n" : " ";
      current.body += joiner + line;
    });
    if (current.heading || current.body) sections.push(current);

    // 2. Passages: merge tiny sections, cut long ones.
    let buffer = "";
    const flush = () => {
      if (buffer.trim()) chunks.push({ page, text: buffer.trim() });
      buffer = "";
    };
    for (const section of sections) {
      const body = section.body.trim();
      const whole = section.heading ? `${section.heading}\n${body}` : body;
      if (whole.length <= CHUNK_CHARS) {
        // A new section starts a new passage, unless what came before is only a title line.
        if (buffer && (buffer.length + whole.length > CHUNK_CHARS || (section.heading && buffer.includes("\n")))) flush();
        buffer = buffer ? `${buffer}\n\n${whole}` : whole;
        continue;
      }
      flush();
      const start = section.heading ? `${section.heading}\n` : "";
      let part = start;
      for (const sentence of sentences(body.replace(/\n+/g, " "))) {
        if (part.length > start.length && part.length + sentence.length + 1 > CHUNK_CHARS) {
          buffer = part;
          flush();
          part = start;
        }
        part = part.length > start.length ? `${part} ${sentence}` : `${part}${sentence}`;
      }
      buffer = part;
      flush();
    }
    flush();
    if (chunks.length >= MAX_CHUNKS) break;
  }
  return chunks.slice(0, MAX_CHUNKS);
}

/** Plain text and Markdown: form feeds mark pages when present, otherwise it is one page. */
export function textPages(text: string): { page: number; text: string }[] {
  const parts = text.split("\f");
  return parts.map((part, index) => ({ page: index + 1, text: part })).filter((part) => part.text.trim());
}

export function makeDocId(name: string, now = Date.now()): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `up-${Math.abs(hash).toString(36)}${now.toString(36).slice(-4)}`;
}
