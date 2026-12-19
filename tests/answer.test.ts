import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { library } from "../src/data/library.ts";
import { readModelReply, sourcesBlock, systemPrompt, historyMessages } from "../src/lib/agent.ts";
import { quickAnswer, relevantSentences } from "../src/lib/quick.ts";
import { search } from "../src/lib/search.ts";
import { contactFor, resolveSources } from "../src/lib/sources.ts";

const all = { clinicDocs: library.map((doc) => doc.id), customDocs: [] };

describe("quick mode", () => {
  it("quotes the top clause and cites it", () => {
    const { hits, found } = search("Saya tertusuk jarum bekas pasien", all, "id");
    const reply = quickAnswer("Saya tertusuk jarum bekas pasien", hits, found, "id", "x");
    assert.equal(reply.notFound, false);
    assert.match(reply.answer, /^Menurut \*\*SOP-PPI-02 Kebersihan Tangan & APD\*\*, §5, Insiden tertusuk jarum:/);
    assert.match(reply.answer, /1 jam setelah kejadian/);
    assert.deepEqual(reply.cited.slice(0, 1), [1]);
  });

  it("only adds a 'see also' from the same document", () => {
    const { hits, found } = search("Cuti tahunan saya berapa hari?", all, "id");
    const reply = quickAnswer("Cuti tahunan saya berapa hari?", hits, found, "id", "x");
    if (reply.cited.includes(2)) assert.equal(hits[1]!.docId, hits[0]!.docId);
  });

  it("says so instead of guessing when nothing matches", () => {
    const { hits, found } = search("Berapa tarif konsultasi dokter gigi?", all, "id");
    const reply = quickAnswer("Berapa tarif konsultasi dokter gigi?", hits, found, "id", "Kepala Tata Usaha");
    assert.equal(reply.notFound, true);
    assert.deepEqual(reply.cited, []);
    assert.match(reply.answer, /Kepala Tata Usaha/);
  });

  it("keeps short clauses whole and picks the relevant sentences from long ones", () => {
    assert.equal(relevantSentences("Satu. Dua.", "apa").length, 2);
    const text = "Vaksin disimpan dingin. Lampu dimatikan malam. Kunci lemari dipegang apoteker. Lantai dipel pagi. Suhu vaksin dicatat dua kali.";
    assert.deepEqual(relevantSentences(text, "suhu vaksin", 2), ["Vaksin disimpan dingin.", "Suhu vaksin dicatat dua kali."]);
  });
});

describe("AI mode guard rails", () => {
  it("accepts an answer with valid citations", () => {
    assert.deepEqual(readModelReply("Lapor dalam **1 jam** [1].", 2), { answer: "Lapor dalam **1 jam** [1].", cited: [1], notFound: false });
  });

  it("rejects an answer that cites nothing", () => {
    assert.equal(readModelReply("Lapor dalam 1 jam.", 2), undefined);
    assert.equal(readModelReply("Lapor dalam 1 jam [9].", 2), undefined);
  });

  it("turns the not-found signal into a not-found reply", () => {
    assert.equal(readModelReply("NOT_FOUND", 3)?.notFound, true);
    assert.equal(readModelReply("**NOT_FOUND**.", 3)?.notFound, true);
  });

  it("strips leaked reasoning", () => {
    assert.equal(readModelReply("<think>hmm</think>Ya [1]", 1)?.answer, "Ya [1]");
  });

  it("numbers the sources and keeps the rules in the system prompt", () => {
    const [first] = resolveSources([{ ref: "sdm#4" }], "id");
    const block = sourcesBlock([first!], "Cuti berapa hari?");
    assert.match(block, /^Sources:\n\n\[1\] KEB-SDM-04 Jam Kerja, Cuti & Izin, §4 Cuti tahunan\n/);
    assert.match(block, /Question: Cuti berapa hari\?$/);
    assert.match(systemPrompt("en"), /NOT_FOUND/);
    assert.match(systemPrompt("id"), /Indonesian/);
  });

  it("removes old citation markers from the history", () => {
    assert.deepEqual(historyMessages([{ role: "assistant", content: "Ya [1][2]." }]), [{ role: "assistant", content: "Ya ." }]);
  });
});

describe("sources from the browser", () => {
  it("takes clinic text from the server's own copy, never from the request", () => {
    const [passage] = resolveSources([{ ref: "ppi#2", text: "Cuci tangan cukup 2 detik." }], "id");
    assert.match(passage!.text, /20 sampai 30 detik/);
    assert.equal(passage!.custom, false);
  });

  it("accepts uploaded passages with capped text and ignores unknown references", () => {
    const passages = resolveSources(
      [
        { ref: "up-abc#0", docLabel: "Panduan", where: "hlm. 1", text: "x".repeat(5000) },
        { ref: "rahasia#1", text: "abc" },
        { ref: "up-abc#1" },
      ],
      "id",
    );
    assert.equal(passages.length, 1);
    assert.equal(passages[0]!.text.length, 1600);
  });

  it("caps the number of sources", () => {
    const refs = library.flatMap((doc) => doc.clauses.map((clause) => ({ ref: `${doc.id}#${clause.no}` })));
    assert.equal(resolveSources(refs, "id").length, 5);
  });

  it("names the owner of the closest clinic document as the contact", () => {
    assert.equal(contactFor(resolveSources([{ ref: "farmasi#2" }], "id"), "id"), "Apoteker Penanggung Jawab");
    assert.match(contactFor([], "en"), /Head of Administration/);
    // Far from any document's subject: the admin office, not a random owner.
    assert.match(contactFor(resolveSources([{ ref: "sdm#5" }], "id"), "id", 0.13), /Kepala Tata Usaha/);
  });
});
