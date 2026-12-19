import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { library } from "../src/data/library.ts";
import { roles } from "../src/data/questions.ts";
import { dictionaries } from "../src/lib/i18n.ts";

describe("documents", () => {
  it("have unique ids, codes and clause numbers", () => {
    assert.equal(new Set(library.map((doc) => doc.id)).size, library.length);
    assert.equal(new Set(library.map((doc) => doc.code)).size, library.length);
    for (const doc of library) assert.equal(new Set(doc.clauses.map((clause) => clause.no)).size, doc.clauses.length, doc.id);
  });

  it("exist in both languages, with the same numbers in each", () => {
    for (const doc of library) {
      for (const field of [doc.title, doc.owner, doc.summary]) assert.ok(field.id && field.en, doc.id);
      for (const clause of doc.clauses) {
        assert.ok(clause.heading.id && clause.heading.en && clause.body.id && clause.body.en, `${doc.id}#${clause.no}`);
        // "H-1", "1 x 24 jam" and "Tim K3" have no digits in their English wording.
        const numbers = (text: string) => (text.replace(/H-1|1 x (?=24)|K3/g, "").match(/\d+/g) ?? []).sort().join(" ");
        assert.equal(numbers(clause.body.id), numbers(clause.body.en), `${doc.id}#${clause.no}`);
      }
    }
  });

  it("starter questions point at real clauses", () => {
    for (const role of roles) {
      for (const question of role.questions) {
        const [docId, no] = question.expect.split("#");
        assert.ok(library.find((doc) => doc.id === docId)?.clauses.some((clause) => clause.no === no), question.expect);
      }
    }
  });
});

describe("interface text", () => {
  it("has the same keys in Indonesian and English", () => {
    assert.deepEqual(Object.keys(dictionaries.id).sort(), Object.keys(dictionaries.en).sort());
  });
});
