import type { Both } from "../lib/types.ts";

export type Role = { id: string; label: Both; questions: { q: Both; expect: string }[] };

/**
 * Starter questions, grouped by who would ask them. `expect` is the clause that should
 * come first in the search; the tests hold the search to it in both languages.
 */
export const roles: Role[] = [
  {
    id: "front",
    label: { id: "Resepsionis", en: "Front desk" },
    questions: [
      { q: { id: "Pasien BPJS baru perlu bawa apa saja?", en: "What does a new BPJS patient need to bring?" }, expect: "pendaftaran#3" },
      { q: { id: "Pasien telat 20 menit dari jam panggilnya, gimana?", en: "A patient is 20 minutes late for their call time. What now?" }, expect: "pendaftaran#5" },
      { q: { id: "Siapa saja yang dapat antrean prioritas?", en: "Who gets priority in the queue?" }, expect: "pendaftaran#6" },
    ],
  },
  {
    id: "nurse",
    label: { id: "Perawat", en: "Nurse" },
    questions: [
      { q: { id: "Saya tertusuk jarum bekas pasien, harus ngapain?", en: "I got pricked by a used needle. What do I do?" }, expect: "ppi#5" },
      { q: { id: "Berapa lama handrub yang benar?", en: "How long should a handrub take?" }, expect: "ppi#2" },
      { q: { id: "Ada pengunjung pingsan dan tidak bernapas di ruang tunggu", en: "A visitor collapsed and isn't breathing in the waiting room" }, expect: "darurat#1" },
    ],
  },
  {
    id: "pharmacy",
    label: { id: "Farmasi", en: "Pharmacy" },
    questions: [
      { q: { id: "Suhu kulkas vaksin pagi ini 9 derajat, terus gimana?", en: "The vaccine fridge read 9 degrees this morning. What should I do?" }, expect: "farmasi#2" },
      { q: { id: "Cara simpan obat high-alert seperti insulin?", en: "How do we store high-alert medicines like insulin?" }, expect: "farmasi#4" },
    ],
  },
  {
    id: "staff",
    label: { id: "Karyawan", en: "Staff" },
    questions: [
      { q: { id: "Cuti tahunan saya berapa hari?", en: "How many days of annual leave do I get?" }, expect: "sdm#4" },
      { q: { id: "Kalau sakit, perlu surat dokter nggak?", en: "Do I need a doctor's note when I'm sick?" }, expect: "sdm#5" },
      { q: { id: "Cuti menikah dapat berapa hari?", en: "How many days off do I get for my wedding?" }, expect: "sdm#6" },
    ],
  },
  {
    id: "manager",
    label: { id: "Manajemen", en: "Management" },
    questions: [
      { q: { id: "Keluhan pasien harus ditanggapi dalam berapa lama?", en: "How quickly must we respond to a patient complaint?" }, expect: "keluhan#3" },
      { q: { id: "Pasien minta salinan rekam medisnya, prosedurnya apa?", en: "A patient wants a copy of their medical record. What's the procedure?" }, expect: "rekam-medis#3" },
      { q: { id: "Keluhan pasien viral di medsos, siapa yang menanggapi?", en: "A patient complaint went viral on social media. Who responds?" }, expect: "keluhan#4" },
    ],
  },
];

/** Questions the documents cannot answer: the assistant has to say so instead of guessing. */
export const outOfScope: Both[] = [
  { id: "Berapa tarif konsultasi dokter gigi?", en: "How much is a dental consultation?" },
  { id: "Password WiFi untuk pasien apa?", en: "What is the guest WiFi password?" },
  { id: "Rekomendasi tempat makan siang dekat klinik", en: "Any good lunch spots near the clinic?" },
  { id: "Siapa pemenang Piala Dunia 2022?", en: "Who won the 2022 World Cup?" },
];

/** The one shown as a chip, to invite people to test the honesty. */
export const honestyProbe = outOfScope[0]!;
