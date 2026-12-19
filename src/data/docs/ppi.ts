import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "ppi",
  code: "SOP-PPI-02",
  title: { id: "Kebersihan Tangan & APD", en: "Hand Hygiene & PPE" },
  kind: "sop",
  owner: { id: "Ketua Komite PPI", en: "Chair of the Infection Prevention Committee" },
  version: "2.4",
  effective: "2026-03-15",
  summary: {
    id: "Pencegahan dan pengendalian infeksi: kebersihan tangan, alat pelindung diri, benda tajam, dan insiden tertusuk jarum.",
    en: "Infection prevention and control: hand hygiene, personal protective equipment, sharps, and needlestick incidents.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Lima momen kebersihan tangan", en: "The five moments for hand hygiene" },
      body: {
        id: "Semua petugas klinis membersihkan tangan pada lima momen: sebelum kontak dengan pasien, sebelum tindakan aseptik, setelah terkena cairan tubuh pasien, setelah kontak dengan pasien, dan setelah menyentuh lingkungan sekitar pasien.",
        en: "All clinical staff clean their hands at five moments: before touching a patient, before an aseptic procedure, after exposure to body fluids, after touching a patient, and after touching the patient's surroundings.",
      },
      tags: "kapan cuci tangan momen when wash hands moments",
    },
    {
      no: "2",
      heading: { id: "Cara dan durasi", en: "Method and duration" },
      body: {
        id: "Gunakan handrub berbasis alkohol selama 20 sampai 30 detik dengan 6 langkah sampai tangan kering. Cuci tangan dengan sabun dan air mengalir selama 40 sampai 60 detik bila tangan tampak kotor, setelah dari toilet, atau setelah merawat pasien diare.",
        en: "Use alcohol-based handrub for 20 to 30 seconds using the 6 steps until hands are dry. Wash with soap and running water for 40 to 60 seconds when hands are visibly dirty, after using the toilet, or after caring for a patient with diarrhoea.",
      },
      tags: "handrub hand rub hand sanitizer berapa lama detik cuci tangan sabun langkah how long seconds wash soap steps",
    },
    {
      no: "3",
      heading: { id: "Alat pelindung diri (APD)", en: "Personal protective equipment (PPE)" },
      body: {
        id: "Masker bedah wajib dipakai saat memeriksa pasien dengan gejala batuk atau pilek. Masker N95 dipakai untuk tindakan yang menimbulkan aerosol seperti nebulisasi. Sarung tangan dipakai untuk satu pasien saja dan tidak menggantikan kebersihan tangan.",
        en: "A surgical mask is required when examining a patient with cough or cold symptoms. An N95 respirator is worn for aerosol-generating procedures such as nebulisation. Gloves are for one patient only and do not replace hand hygiene.",
      },
      tags: "apd masker n95 sarung tangan nebulizer ppe mask gloves",
    },
    {
      no: "4",
      heading: { id: "Benda tajam", en: "Sharps" },
      body: {
        id: "Jarum bekas langsung dibuang ke safety box tanpa ditutup kembali. Safety box diganti saat terisi tiga perempat, disegel, lalu diserahkan ke petugas limbah medis.",
        en: "Used needles go straight into the sharps container without recapping. The container is replaced when three-quarters full, sealed, and handed to the medical waste officer.",
      },
      tags: "jarum suntik safety box limbah recap needle sharps container waste",
    },
    {
      no: "5",
      heading: { id: "Insiden tertusuk jarum", en: "Needlestick incidents" },
      body: {
        id: "Bila tertusuk jarum bekas pasien: biarkan luka berdarah sebentar tanpa ditekan atau diisap, cuci dengan sabun dan air mengalir, lalu lapor ke Ketua Komite PPI paling lambat 1 jam setelah kejadian. Dokter jaga menilai kebutuhan profilaksis pascapajanan, sebaiknya dalam 2 jam. Isi formulir insiden di hari yang sama.",
        en: "After a needlestick from a used needle: let the wound bleed briefly without squeezing or sucking it, wash with soap and running water, then report to the Chair of the Infection Prevention Committee within 1 hour. The doctor on duty assesses the need for post-exposure prophylaxis, ideally within 2 hours. Fill in the incident form the same day.",
      },
      tags: "tertusuk tusuk jarum bekas luka kecelakaan kerja pajanan profilaksis needle stick injury pricked exposure",
    },
    {
      no: "6",
      heading: { id: "Pembersihan ruang periksa", en: "Cleaning the examination room" },
      body: {
        id: "Permukaan meja periksa dan alat yang menyentuh pasien dilap disinfektan setelah setiap pasien. Tumpahan darah atau cairan tubuh ditutup tisu, disiram larutan klorin 0,5%, didiamkan 10 menit, lalu dibersihkan dengan sarung tangan.",
        en: "Examination couches and equipment that touch patients are wiped with disinfectant after every patient. Blood or body-fluid spills are covered with paper towels, soaked with 0.5% chlorine solution, left for 10 minutes, then cleaned up wearing gloves.",
      },
      tags: "bersih disinfeksi tumpahan darah klorin cleaning spill blood chlorine",
    },
  ],
};

export default doc;
