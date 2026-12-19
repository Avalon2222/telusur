import { sentences, terms } from "./text.ts";
import type { AskReply, Lang, Passage } from "./types.ts";

/**
 * Quick mode: an answer built only from the documents' own sentences, no language model.
 * Used when no AI key is set, when the model is busy, and in the browser when the server
 * cannot be reached. It never says anything the passages do not say.
 */

const MAX_SENTENCES = 4;

/** The sentences of a passage that carry the question's words, in their original order. */
export function relevantSentences(text: string, question: string, max = MAX_SENTENCES): string[] {
  const all = sentences(text);
  if (all.length <= max) return all;
  const wanted = new Set(terms(question));
  const scored = all.map((sentence, index) => ({ sentence, index, score: terms(sentence).filter((term) => wanted.has(term)).length }));
  const keep = scored.filter((item) => item.score > 0);
  if (!keep.length) return all.slice(0, Math.min(max, 2));
  // Keep the strongest sentences, then put them back in reading order.
  const best = [...keep].sort((a, b) => b.score - a.score || a.index - b.index).slice(0, max);
  return best.sort((a, b) => a.index - b.index).map((item) => item.sentence);
}

export function notFoundAnswer(lang: Lang, contact: string): string {
  return lang === "id"
    ? `Saya tidak menemukan jawabannya di dokumen yang dipilih. Daripada menebak, lebih aman ditanyakan langsung ke **${contact}**.`
    : `I couldn't find this in the selected documents. Rather than guess, please ask **${contact}** directly.`;
}

/**
 * passages: the sources in the order the client numbered them (1, 2, ...), best first.
 */
export function quickAnswer(question: string, passages: Passage[], found: boolean, lang: Lang, contact: string): AskReply {
  const first = passages[0];
  if (!found || !first) return { answer: notFoundAnswer(lang, contact), cited: [], notFound: true, mode: "quick" };

  const intro = lang === "id" ? "Menurut" : "According to";
  const label = first.custom ? `**${first.docTitle}**, ${first.where}` : `**${first.docLabel} ${first.docTitle}**, ${first.where.replace(/^(§[\d.]+) /, "$1, ")}`;
  const body = relevantSentences(first.text, question).join(" ");
  const lines = [`${intro} ${label}:`, "", `${body} [1]`];
  const cited = [1];

  // Point to a second passage only when it is another part of the same document.
  const second = passages[1];
  if (second && second.ref !== first.ref && second.docId === first.docId) {
    const seeAlso = lang === "id" ? "Lihat juga" : "See also";
    const where = second.custom ? `${second.docTitle}, ${second.where}` : `${second.docLabel} ${second.where}`;
    lines.push("", `${seeAlso}: ${where} [2]`);
    cited.push(2);
  }
  return { answer: lines.join("\n"), cited, notFound: false, mode: "quick" };
}
