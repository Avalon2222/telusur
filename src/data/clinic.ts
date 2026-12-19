/** The fictional clinic whose documents the demo searches. Nothing here is a real organization. */
export const clinic = {
  name: "Klinik Pratama Arunika",
  short: "Klinik Arunika",
  city: "Semarang",
  address: "Jl. Kenari Selatan No. 12, Tembalang, Semarang",
  staff: 46,
  /** Who answers when the documents do not. */
  fallbackContact: { id: "Kepala Tata Usaha (ext. 101)", en: "Head of Administration (ext. 101)" },
} as const;

export const product = {
  name: "Telusur",
  hook: { id: "Setiap jawaban, lengkap dengan halamannya.", en: "Every answer, traced back to the page." },
  agency: "ADFA STONES",
  agencyUrl: "https://adfa-stones.vercel.app/?ref=telusur",
  repo: "https://github.com/Avalon2222/telusur",
} as const;
