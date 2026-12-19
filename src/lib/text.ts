/**
 * Text handling for search: lowercase, split into words, drop filler words, and reduce
 * each word to a rough stem so that "antrean", "antre" and "mengantre" meet. The stemmer
 * is deliberately simple; it only has to treat questions and documents the same way.
 */

const STOPWORDS = new Set(
  (
    // Indonesian, including chat spellings
    "yang dan di ke dari untuk dengan pada dalam atau ini itu ada adalah akan bisa dapat harus perlu " +
    "saya aku kami kita anda kamu dia mereka nya gw gue lu lo sy aja saja juga lagi sudah udah belum " +
    "apa apakah bagaimana gimana gmn kenapa mengapa kapan dimana mana siapa berapa brp seperti kalau kalo jika bila " +
    "tidak tak nggak gak ga enggak bukan jangan dong deh sih kah lah pun ya yah tolong mohon minta " +
    "oleh karena agar supaya tentang sebagai sampai hingga per atas bawah setelah sebelum saat ketika lalu terus " +
    "trus kemudian para semua setiap tiap masih hanya cuma sangat banget sekali boleh mau ingin pakai buat " +
    "begitu gitu ngapain caranya cara soal hal tsb tersebut sini situ sana klinik arunika nih tuh kok sih kayak gimanakah terus " +
    // English
    "the a an and or of to in on at for with by from is are was were be been being do does did " +
    "i me my we our you your he she it they them their this that these those what which who whom " +
    "how when where why can could should would will shall may might must have has had not no " +
    "if then than so as about into over under after before during there here please any some " +
    "get got gets need needs want wants do just also only very clinic many much off isn aren don doesn didn went now take like whats im ok okay"
  ).split(/\s+/),
);

/** Lowercase, strip accents and punctuation (keeping decimals like 0,5 and 2–8 apart). */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[°%]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ");
}

const PARTICLES = /(nya|lah|kah|pun)$/;
const SUFFIXES = /(kan|an|i)$/;

/** A rough stem that works on both Indonesian and English words. */
export function stem(word: string): string {
  let w = word;
  if (/^\d+$/.test(w)) return w;
  if (w.length > 5) w = w.replace(PARTICLES, "");

  // Indonesian prefixes, longest first. Nasal forms keep a best guess of the root.
  if (w.length > 5) {
    if (/^(meng|peng)[aiueo]/.test(w)) w = w.slice(4);
    else if (/^(meny|peny)[aiueo]/.test(w)) w = "s" + w.slice(4);
    else if (/^(mem|pem)[aiueo]/.test(w)) w = "p" + w.slice(3);
    else if (/^(mem|pem)[bpf]/.test(w)) w = w.slice(3);
    else if (/^(men|pen)[aiueo]/.test(w)) w = "t" + w.slice(3);
    else if (/^(men|pen)[cdjtsz]/.test(w)) w = w.slice(3);
    else if (/^(ber|ter|per)/.test(w)) w = w.slice(3);
    else if (/^(me|pe|di|ke|se)/.test(w)) w = w.slice(2);
  }

  // Indonesian suffixes.
  if (w.length > 5 && SUFFIXES.test(w)) w = w.replace(SUFFIXES, "");

  // English endings.
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us")) w = w.slice(0, -1);
  return w;
}

/** Common spellings and everyday words mapped to the word the documents use. */
const ALIASES: Record<string, string> = {
  antri: "antre",
  antrian: "antrean",
  ngantri: "antre",
  ngantre: "antre",
  telat: "terlambat",
  sanitizer: "handrub",
  handsanitizer: "handrub",
  nikah: "menikah",
  kawin: "menikah",
  married: "wedding",
  marriage: "wedding",
  wa: "whatsapp",
  fridge: "refrigerator",
  collapsed: "collapse",
  pricked: "needlestick",
};

/** The meaningful words of a text as written (no stemming), for showing what was searched. */
export function keywords(text: string): string[] {
  const out: string[] = [];
  for (const raw of normalize(text).split(/\s+/)) {
    if (!raw || (raw.length < 2 && !/^\d$/.test(raw))) continue;
    const word = ALIASES[raw] ?? raw;
    if (word && !STOPWORDS.has(word) && !out.includes(word)) out.push(word);
  }
  return out;
}

/** Words of a text, as stems, without filler words. */
export function terms(text: string): string[] {
  const out: string[] = [];
  for (const raw of normalize(text).split(/\s+/)) {
    if (!raw || (raw.length < 2 && !/^\d$/.test(raw))) continue;
    const word = ALIASES[raw] ?? raw;
    if (!word || STOPWORDS.has(word)) continue;
    out.push(stem(word));
  }
  return out;
}

/** Splits a passage into sentences, keeping decimals ("0,5", "1,5") and abbreviations ("No.", "ext.") intact. */
export function sentences(text: string): string[] {
  return text
    .replace(/\b(No|ext|dr|Jl|dll|dsb|e\.g|i\.e)\./gi, "$1\u2024")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/)
    .map((sentence) => sentence.replace(/\u2024/g, ".").trim())
    .filter(Boolean);
}

const EN_HINTS = new Set(
  "the a an is are was what how when where who why do does did can should my i you we our for of to with need there this that patient patients leave days".split(" "),
);
const ID_HINTS = new Set(
  "yang dan di ke dari apa bagaimana gimana kapan siapa berapa saya kami kita untuk dengan pasien harus perlu ada nggak gak tidak kalau bisa cuti hari".split(" "),
);

/** The language a message is written in, when its words show one. */
export function detectLang(text: string): "id" | "en" | undefined {
  let en = 0;
  let id = 0;
  for (const word of normalize(text).split(/\s+/)) {
    if (EN_HINTS.has(word)) en++;
    if (ID_HINTS.has(word)) id++;
  }
  if (en === id) return undefined;
  return en > id ? "en" : "id";
}
