import type { ClinicDoc, Lang, Passage } from "../lib/types.ts";
import darurat from "./docs/darurat.ts";
import farmasi from "./docs/farmasi.ts";
import keluhan from "./docs/keluhan.ts";
import pendaftaran from "./docs/pendaftaran.ts";
import ppi from "./docs/ppi.ts";
import rekamMedis from "./docs/rekam-medis.ts";
import sdm from "./docs/sdm.ts";

/** The clinic's document library, in the order the sidebar shows it. */
export const library: ClinicDoc[] = [pendaftaran, ppi, farmasi, sdm, keluhan, darurat, rekamMedis];

export function findDoc(id: string): ClinicDoc | undefined {
  return library.find((doc) => doc.id === id);
}

export const clauseCount = library.reduce((sum, doc) => sum + doc.clauses.length, 0);

/** "pendaftaran#5" → the document and clause it names. */
export function resolveRef(ref: string): { doc: ClinicDoc; clauseIndex: number } | undefined {
  const [docId, no] = ref.split("#");
  const doc = findDoc(docId || "");
  if (!doc) return undefined;
  const clauseIndex = doc.clauses.findIndex((clause) => clause.no === no);
  return clauseIndex >= 0 ? { doc, clauseIndex } : undefined;
}

/** A clinic clause as a passage in the given language. */
export function clausePassage(doc: ClinicDoc, clauseIndex: number, lang: Lang): Passage {
  const clause = doc.clauses[clauseIndex]!;
  return {
    ref: `${doc.id}#${clause.no}`,
    docId: doc.id,
    custom: false,
    docLabel: doc.code,
    docTitle: doc.title[lang],
    where: `§${clause.no} ${clause.heading[lang]}`,
    text: clause.body[lang],
  };
}

/** Searchable text of a clause: both languages, so a question in either finds it. */
export function clauseSearchText(doc: ClinicDoc, clauseIndex: number): { heading: string; body: string } {
  const clause = doc.clauses[clauseIndex]!;
  return {
    heading: `${doc.title.id} ${doc.title.en} ${clause.heading.id} ${clause.heading.en}`,
    body: `${clause.body.id} ${clause.body.en} ${clause.tags || ""}`,
  };
}
