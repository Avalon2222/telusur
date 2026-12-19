import { clausePassage, clauseSearchText, library } from "../data/library.ts";
import { keywords, terms } from "./text.ts";
import type { CustomDoc, Hit, Lang, Passage } from "./types.ts";

/**
 * Keyword search with BM25, the ranking classic search engines use: a passage scores
 * higher when it contains more of the question's words, rarer words count for more, and
 * long passages do not win just by being long. Headings count double.
 */

type Entry = { ref: string; tf: Map<string, number>; length: number };
export type Index = { entries: Entry[]; df: Map<string, number>; avgLength: number };

const K1 = 1.2;
const B = 0.75;
const HEADING_WEIGHT = 2;

export function buildIndex(items: { ref: string; heading: string; body: string }[]): Index {
  const df = new Map<string, number>();
  const entries = items.map((item) => {
    const tf = new Map<string, number>();
    for (const term of terms(item.heading)) tf.set(term, (tf.get(term) ?? 0) + HEADING_WEIGHT);
    for (const term of terms(item.body)) tf.set(term, (tf.get(term) ?? 0) + 1);
    for (const term of tf.keys()) df.set(term, (df.get(term) ?? 0) + 1);
    const length = [...tf.values()].reduce((sum, count) => sum + count, 0);
    return { ref: item.ref, tf, length };
  });
  const avgLength = entries.reduce((sum, entry) => sum + entry.length, 0) / Math.max(1, entries.length);
  return { entries, df, avgLength };
}

export type Scored = { ref: string; score: number; matched: string[] };

export function rank(index: Index, queryTerms: string[], allow?: (ref: string) => boolean): Scored[] {
  const unique = [...new Set(queryTerms)];
  const n = index.entries.length;
  const out: Scored[] = [];
  for (const entry of index.entries) {
    if (allow && !allow(entry.ref)) continue;
    let score = 0;
    const matched: string[] = [];
    for (const term of unique) {
      const f = entry.tf.get(term);
      if (!f) continue;
      const df = index.df.get(term) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * entry.length) / index.avgLength)));
      matched.push(term);
    }
    if (score > 0) out.push({ ref: entry.ref, score, matched });
  }
  return out.sort((a, b) => b.score - a.score);
}

/* ---------- the clinic library ---------- */

let clinicIndex: Index | undefined;

export function clinicLibraryIndex(): Index {
  clinicIndex ??= buildIndex(
    library.flatMap((doc) => doc.clauses.map((_, index) => ({ ref: `${doc.id}#${doc.clauses[index]!.no}`, ...clauseSearchText(doc, index) }))),
  );
  return clinicIndex;
}

/* ---------- a visitor's documents ---------- */

export function customRef(doc: CustomDoc, index: number): string {
  return `${doc.id}#${index}`;
}

export function customPassage(doc: CustomDoc, index: number, lang: Lang): Passage {
  const chunk = doc.chunks[index]!;
  const page = lang === "id" ? `hlm. ${chunk.page}` : `p. ${chunk.page}`;
  const { heading, body } = splitHeading(chunk.text);
  return {
    ref: customRef(doc, index),
    docId: doc.id,
    custom: true,
    docLabel: doc.name,
    docTitle: doc.name,
    where: heading ? `${page} · ${heading.replace(/^\d+(\.\d+)*[.)]?\s+/, "")}` : page,
    text: heading ? body : chunk.text,
  };
}

/* ---------- searching everything the visitor picked ---------- */

export type SearchScope = { clinicDocs: string[]; customDocs: CustomDoc[] };

export type SearchResult = {
  /** Stems used for ranking and highlighting. */
  terms: string[];
  /** The same, as the visitor wrote them. */
  words: string[];
  hits: Hit[];
  /** Passages scored, for the "how this answer was made" panel. */
  considered: number;
  /** True when the best passage covers enough of the question to be worth answering from. */
  found: boolean;
  /** Share of the question (rare words weigh more) found in the best passage, 0 to 1. */
  coverage: number;
};

export const MAX_HITS = 5;

/** Share of the question's words the best passage contains, and its score, needed to call it a match. */
const MIN_COVERAGE = 0.5;
const MIN_SCORE = 2.2;

/**
 * The clinic library plus the visitor's documents in one index, so every passage is
 * scored on the same scale. Rebuilt only when the set of added documents changes.
 */
let combined: { key: string; index: Index } | undefined;

function indexFor(customDocs: CustomDoc[]): Index {
  if (!customDocs.length) return clinicLibraryIndex();
  const key = customDocs.map((doc) => `${doc.id}:${doc.chunks.length}`).join("|");
  if (combined?.key === key) return combined.index;
  const items = [
    ...library.flatMap((doc) => doc.clauses.map((clause, index) => ({ ref: `${doc.id}#${clause.no}`, ...clauseSearchText(doc, index) }))),
    ...customDocs.flatMap((doc) => doc.chunks.map((chunk, index) => ({ ref: customRef(doc, index), ...splitHeading(chunk.text) }))),
  ];
  combined = { key, index: buildIndex(items) };
  return combined.index;
}

/** A passage that starts with a short heading line gets that line scored as a heading. */
function splitHeading(text: string): { heading: string; body: string } {
  const match = text.match(/^([^\n]{2,90})\n([\s\S]+)$/);
  return match && !/[.!?]$/.test(match[1]!.trim()) ? { heading: match[1]!, body: match[2]! } : { heading: "", body: text };
}

export function search(query: string, scope: SearchScope, lang: Lang, context = ""): SearchResult {
  const queryTerms = terms(query);
  // A short follow-up ("kalau lansia?") borrows the words of the previous question.
  const contextTerms = queryTerms.length < 3 && context ? terms(context).filter((term) => !queryTerms.includes(term)) : [];
  const allTerms = [...queryTerms, ...contextTerms];
  const unique = [...new Set(queryTerms)];
  if (!allTerms.length) return { terms: [], words: [], hits: [], considered: 0, found: false, coverage: 0 };

  const picked = new Set([...scope.clinicDocs, ...scope.customDocs.map((doc) => doc.id)]);
  const index = indexFor(scope.customDocs);
  const allow = (ref: string) => picked.has(ref.split("#")[0]!);
  const considered = index.entries.filter((entry) => allow(entry.ref)).length;

  const top: Hit[] = rank(index, allTerms, allow)
    .slice(0, MAX_HITS)
    .map((scored) => ({ ...toPassage(scored.ref, scope.customDocs, lang), score: round(scored.score), matched: scored.matched }));

  // Drop passages far below the best one: they only add noise to the answer.
  const best = top[0]?.score ?? 0;
  const hits = top.filter((hit, index) => index === 0 || hit.score >= best * 0.35);

  const coverage = hits[0] ? weightedCoverage(unique.length ? unique : allTerms, hits[0].matched, index) : 0;
  const found = Boolean(hits[0]) && best >= MIN_SCORE && coverage >= MIN_COVERAGE;
  return {
    terms: [...new Set(allTerms)],
    words: keywords(contextTerms.length ? `${query} ${context}` : query),
    hits,
    considered,
    found,
    coverage: round(coverage),
  };
}

function toPassage(ref: string, customDocs: CustomDoc[], lang: Lang): Passage {
  const [docId, part] = ref.split("#");
  const doc = library.find((item) => item.id === docId);
  if (doc) return clausePassage(doc, doc.clauses.findIndex((clause) => clause.no === part), lang);
  const custom = customDocs.find((item) => item.id === docId)!;
  return customPassage(custom, Number(part), lang);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * How much of the question the best passage answers, with rare words counting more. A
 * question about salaries that only shares "doctor" with the documents scores low, even
 * though "doctor" appears.
 */
export function weightedCoverage(queryTerms: string[], matched: string[], index?: Index): number {
  const n = index?.entries.length ?? 50;
  let total = 0;
  let hit = 0;
  for (const term of queryTerms) {
    const df = index?.df.get(term) ?? (matched.includes(term) ? 1 : 0);
    const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
    total += idf;
    if (matched.includes(term)) hit += idf;
  }
  return total ? hit / total : 0;
}

