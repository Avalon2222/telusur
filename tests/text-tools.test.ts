import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeCitations, splitCitations } from "../src/lib/cite.ts";
import { chunkPages, isHeading, makeDocId, textPages, tidy } from "../src/lib/chunk.ts";
import { sentences, detectLang } from "../src/lib/text.ts";

describe("citations", () => {
  it("normalises lists, ranges and full-width brackets", () => {
    assert.deepEqual(sanitizeCitations("A [1, 3]. B [2-3]. C 【1】.", 3), { text: "A [1][3]. B [2][3]. C [1].", cited: [1, 3, 2] });
  });

  it("drops citations to sources that do not exist", () => {
    assert.deepEqual(sanitizeCitations("Benar [1]. Karangan [7].", 2), { text: "Benar [1]. Karangan.", cited: [1] });
  });

  it("accepts the [source 2] spelling", () => {
    assert.deepEqual(sanitizeCitations("Ya [sumber 2]", 2).cited, [2]);
  });

  it("splits a line into text and markers", () => {
    assert.deepEqual(splitCitations("Lapor dalam 1 jam [1][2]."), [
      { type: "text", value: "Lapor dalam 1 jam " },
      { type: "cite", n: 1 },
      { type: "cite", n: 2 },
      { type: "text", value: "." },
    ]);
  });
});

describe("sentences", () => {
  it("keeps decimals and abbreviations inside a sentence", () => {
    assert.deepEqual(sentences("Siram klorin 0,5% lalu tunggu. Hubungi ext. 111 segera. Selesai."), [
      "Siram klorin 0,5% lalu tunggu.",
      "Hubungi ext. 111 segera.",
      "Selesai.",
    ]);
  });

  it("detects the language of a question", () => {
    assert.equal(detectLang("Berapa hari cuti saya?"), "id");
    assert.equal(detectLang("How many days of leave do I get?"), "en");
    assert.equal(detectLang("BPJS"), undefined);
  });
});

describe("chunking uploaded documents", () => {
  it("joins hyphenated and wrapped lines", () => {
    assert.equal(tidy("pen-\ndaftaran   pasien"), "pendaftaran pasien");
  });

  it("recognises section headings but not wrapped sentence lines", () => {
    assert.equal(isHeading("4. Gaji dan slip gaji", "kalimat sebelumnya selesai."), true);
    assert.equal(isHeading("BAB II KETENTUAN UMUM", undefined), true);
    assert.equal(isHeading("## Cuti tahunan", undefined), true);
    assert.equal(isHeading("dan seterusnya sampai akhir baris yang panjang", "Kalimat yang belum selesai"), false);
  });

  it("makes one passage per section and keeps the page number", () => {
    const chunks = chunkPages([
      { page: 1, text: "1. Jam kerja\nShift pagi 07.00 sampai 14.00.\n2. Cuti\nCuti tahunan 12 hari." },
      { page: 2, text: "3. Lembur\nLembur paling lama 3 jam." },
    ]);
    assert.equal(chunks.length, 3);
    assert.deepEqual(chunks.map((chunk) => chunk.page), [1, 1, 2]);
    assert.equal(chunks[1]!.text, "2. Cuti\nCuti tahunan 12 hari.");
  });

  it("cuts long sections between sentences", () => {
    const long = Array.from({ length: 40 }, (_, i) => `Kalimat nomor ${i + 1} berisi aturan yang cukup panjang.`).join(" ");
    const chunks = chunkPages([{ page: 1, text: `1. Aturan\n${long}` }]);
    assert.ok(chunks.length > 1);
    assert.ok(chunks.every((chunk) => chunk.text.length <= 760));
    assert.ok(chunks.every((chunk) => chunk.text.startsWith("1. Aturan\n")));
  });

  it("uses form feeds as page breaks in text files", () => {
    assert.deepEqual(textPages("satu\fdua").map((page) => page.page), [1, 2]);
  });

  it("gives uploads an id the API accepts", () => {
    assert.match(makeDocId("SOP Gudang.pdf"), /^up-[a-z0-9]+$/);
  });
});
