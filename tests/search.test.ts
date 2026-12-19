import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { library } from "../src/data/library.ts";
import { outOfScope, roles } from "../src/data/questions.ts";
import { chunkPages } from "../src/lib/chunk.ts";
import { buildIndex, rank, search, weightedCoverage } from "../src/lib/search.ts";
import { keywords, stem, terms } from "../src/lib/text.ts";
import type { CustomDoc } from "../src/lib/types.ts";

const all = { clinicDocs: library.map((doc) => doc.id), customDocs: [] };

describe("text", () => {
  it("reduces Indonesian word forms to the same stem", () => {
    assert.equal(stem("antrean"), stem("antre"));
    assert.equal(stem("tertusuk"), "tusuk");
    assert.equal(stem("kebersihan"), "bersih");
    assert.equal(stem("dibayar"), "bayar");
  });

  it("drops filler words in both languages", () => {
    assert.deepEqual(terms("Gimana sih caranya kalau saya sakit?"), ["sakit"]);
    assert.deepEqual(terms("What should I do if the fridge is warm?"), ["refrigerator", "warm"]);
  });

  it("keeps the words as typed for display", () => {
    assert.deepEqual(keywords("Pasien telat 20 menit"), ["pasien", "terlambat", "20", "menit"]);
  });
});

describe("BM25 ranking", () => {
  it("ranks the passage with more and rarer matching words first", () => {
    const index = buildIndex([
      { ref: "a", heading: "", body: "pasien datang ke loket" },
      { ref: "b", heading: "Vaksin", body: "simpan vaksin di lemari es 2 sampai 8 derajat" },
      { ref: "c", heading: "", body: "pasien membawa kartu" },
    ]);
    const ranked = rank(index, terms("suhu lemari es vaksin"));
    assert.equal(ranked[0]?.ref, "b");
    assert.equal(ranked.length, 1);
  });

  it("weights coverage by how rare each word is", () => {
    const index = buildIndex([
      { ref: "a", heading: "", body: "dokter pasien" },
      { ref: "b", heading: "", body: "dokter jadwal" },
      { ref: "c", heading: "", body: "dokter vaksin" },
    ]);
    // "dokter" is everywhere, "gaji" nowhere: matching only "dokter" covers little.
    assert.ok(weightedCoverage(["dokter", "gaji"], ["dokter"], index) < 0.3);
    assert.equal(weightedCoverage(["dokter"], ["dokter"], index), 1);
  });
});

describe("starter questions", () => {
  for (const role of roles) {
    for (const question of role.questions) {
      for (const lang of ["id", "en"] as const) {
        it(`${lang}: "${question.q[lang]}" finds ${question.expect}`, () => {
          const result = search(question.q[lang], all, lang);
          assert.equal(result.found, true, `coverage ${result.coverage}`);
          assert.equal(result.hits[0]?.ref, question.expect);
        });
      }
    }
  }
});

describe("honesty", () => {
  for (const question of outOfScope) {
    for (const lang of ["id", "en"] as const) {
      it(`${lang}: "${question[lang]}" is reported as not found`, () => {
        assert.equal(search(question[lang], all, lang).found, false);
      });
    }
  }

  it("finds nothing when no document is selected", () => {
    const result = search("cuti tahunan", { clinicDocs: [], customDocs: [] }, "id");
    assert.equal(result.hits.length, 0);
    assert.equal(result.found, false);
  });
});

describe("scope and follow-ups", () => {
  it("only searches the selected documents", () => {
    const result = search("cuti tahunan berapa hari", { clinicDocs: ["ppi", "farmasi"], customDocs: [] }, "id");
    assert.ok(result.hits.every((hit) => hit.docId === "ppi" || hit.docId === "farmasi"));
    assert.equal(result.found, false);
  });

  it("a short follow-up borrows the previous question's words", () => {
    const result = search("kalau lansia?", all, "id", "Siapa saja yang dapat antrean prioritas?");
    assert.equal(result.hits[0]?.ref, "pendaftaran#6");
  });

  it("returns passages in the requested language", () => {
    const [hit] = search("cuti tahunan", all, "en").hits;
    assert.equal(hit?.where, "§4 Annual leave");
    assert.match(hit!.text, /12 days of annual leave/);
  });
});

describe("visitor documents", () => {
  const handbook: CustomDoc = {
    id: "up-test",
    name: "Panduan karyawan baru",
    pages: 1,
    added: "2026-12-19",
    chunks: chunkPages([
      {
        page: 1,
        text: "1. Masa percobaan\nMasa percobaan berlangsung 3 bulan dan dievaluasi pada minggu ke-12.\n2. Gaji\nGaji dibayar setiap tanggal 25 lewat transfer bank.",
      },
    ]),
  };
  const scope = { clinicDocs: all.clinicDocs, customDocs: [handbook] };

  it("ranks an added document on the same scale as the clinic library", () => {
    const result = search("Kapan gajian?", scope, "id");
    assert.equal(result.hits[0]?.docId, "up-test");
    assert.equal(result.found, true);
    assert.equal(result.hits[0]?.where, "hlm. 1 · Gaji");
  });

  it("finds a section by its heading", () => {
    assert.equal(search("masa percobaan berapa lama", scope, "id").hits[0]?.ref, "up-test#0");
  });
});
