export type Lang = "id" | "en";

/** Text in both languages. */
export type Both = { id: string; en: string };

/** One numbered clause of a document: the unit that is searched and cited. */
export type Clause = {
  /** Clause number as printed, e.g. "4.2". */
  no: string;
  heading: Both;
  body: Both;
  /** Extra search words (synonyms, everyday phrasing). Never shown as text. */
  tags?: string;
};

export type ClinicDoc = {
  id: string;
  /** Document code as printed on the page, e.g. "SOP-ADM-01". */
  code: string;
  title: Both;
  kind: "sop" | "policy";
  /** Role that owns the document; also who to ask when it has no answer. */
  owner: Both;
  version: string;
  effective: string;
  summary: Both;
  clauses: Clause[];
};

/** A document the visitor added in the browser (PDF, TXT, MD). */
export type CustomDoc = {
  id: string;
  name: string;
  pages: number;
  added: string;
  /** Text passages, in reading order. */
  chunks: { page: number; text: string }[];
};

/** One searchable passage, from a clinic document or a visitor's document. */
export type Passage = {
  /** "doc-id#clause-no" for clinic documents, "custom-id#index" for uploads. */
  ref: string;
  docId: string;
  custom: boolean;
  /** Document code or file name. */
  docLabel: string;
  docTitle: string;
  /** "§4.2 Heading" or "p. 3". */
  where: string;
  text: string;
};

export type Hit = Passage & { score: number; matched: string[] };

export type Mode = "ai" | "quick";

/** A source as sent to the API: clinic passages by reference only, uploads with their text. */
export type SourceIn = { ref: string; docLabel?: string; docTitle?: string; where?: string; text?: string };

export type AskTurn = { role: "user" | "assistant"; content: string };

export type AskRequest = {
  question: string;
  lang: Lang;
  history: AskTurn[];
  sources: SourceIn[];
  /** What the search in the browser concluded; see SearchResult. */
  found: boolean;
  coverage: number;
};

export type AskReply = {
  /** Markdown with [n] markers that point into the sources the client sent, counted from 1. */
  answer: string;
  /** Source numbers the answer cites, in order of first use. */
  cited: number[];
  notFound: boolean;
  mode: Mode;
  model?: string;
  /** Language the answer is written in (follows the question, not the page). */
  lang?: Lang;
};
