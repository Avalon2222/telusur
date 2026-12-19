import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "farmasi",
  code: "SOP-FAR-03",
  title: { id: "Penyimpanan Obat & Vaksin", en: "Medicine & Vaccine Storage" },
  kind: "sop",
  owner: { id: "Apoteker Penanggung Jawab", en: "Pharmacist in Charge" },
  version: "1.8",
  effective: "2026-05-02",
  summary: {
    id: "Rantai dingin vaksin, pencatatan suhu, FEFO, obat high-alert, narkotika, dan obat kedaluwarsa.",
    en: "Vaccine cold chain, temperature logging, FEFO, high-alert medicines, controlled drugs and expired stock.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Suhu penyimpanan vaksin", en: "Vaccine storage temperature" },
      body: {
        id: "Vaksin disimpan di lemari es khusus vaksin pada suhu 2 sampai 8°C, tidak boleh dicampur dengan makanan atau minuman. Suhu dicatat dua kali sehari, pukul 08.00 dan 16.00, di lembar pemantauan yang ditempel di pintu lemari es.",
        en: "Vaccines are kept in a dedicated vaccine refrigerator at 2 to 8°C, never alongside food or drinks. The temperature is recorded twice a day, at 08:00 and 16:00, on the log sheet on the refrigerator door.",
      },
      tags: "kulkas lemari es suhu vaksin simpan celcius catat fridge refrigerator temperature store log",
    },
    {
      no: "2",
      heading: { id: "Suhu di luar rentang", en: "Temperature out of range" },
      body: {
        id: "Bila suhu tercatat di bawah 2°C atau di atas 8°C: jangan gunakan vaksin, pindahkan ke cool box berisi cool pack, tempel label KARANTINA, dan segera lapor ke Apoteker Penanggung Jawab. Apoteker memutuskan vaksin masih layak atau dimusnahkan setelah memeriksa indikator VVM dan lama penyimpangan suhu.",
        en: "If the temperature reads below 2°C or above 8°C: do not use the vaccines, move them to a cool box with cool packs, label them QUARANTINE, and report to the Pharmacist in Charge at once. The pharmacist decides whether they can still be used or must be destroyed after checking the VVM indicator and how long the excursion lasted.",
      },
      tags: "suhu tinggi rendah 9 derajat panas beku rusak kulkas mati listrik padam karantina too warm too cold excursion power cut fridge broken degrees reading read",
    },
    {
      no: "3",
      heading: { id: "Urutan pemakaian stok (FEFO)", en: "Stock rotation (FEFO)" },
      body: {
        id: "Obat dan vaksin dikeluarkan dengan prinsip FEFO: yang tanggal kedaluwarsanya paling dekat dipakai lebih dulu. Stok baru diletakkan di belakang stok lama.",
        en: "Medicines and vaccines are issued first-expiry, first-out (FEFO): the stock that expires soonest is used first. New stock goes behind the old.",
      },
      tags: "fefo fifo stok urutan kedaluwarsa expiry rotation first out",
    },
    {
      no: "4",
      heading: { id: "Obat high-alert", en: "High-alert medicines" },
      body: {
        id: "Obat high-alert seperti insulin, kalium klorida pekat, dan heparin disimpan terpisah dan diberi stiker merah HIGH ALERT. Setiap penyiapan dan pemberian diperiksa ganda oleh dua petugas yang berbeda, dan keduanya memberi paraf di catatan pemberian obat.",
        en: "High-alert medicines such as insulin, concentrated potassium chloride and heparin are stored separately with a red HIGH ALERT sticker. Every preparation and administration is double-checked by two different staff members, who both initial the medication record.",
      },
      tags: "high alert obat berisiko insulin kcl heparin cek ganda double check label merah risky",
    },
    {
      no: "5",
      heading: { id: "Narkotika dan psikotropika", en: "Narcotics and psychotropics" },
      body: {
        id: "Narkotika dan psikotropika disimpan di lemari khusus dengan dua kunci berbeda. Satu kunci dipegang Apoteker Penanggung Jawab, satu lagi oleh apoteker atau tenaga teknis kefarmasian yang ditunjuk. Stok dihitung dan dicatat setiap akhir shift.",
        en: "Narcotics and psychotropics are kept in a dedicated cabinet with two different locks. One key is held by the Pharmacist in Charge and the other by a designated pharmacist or pharmacy technician. Stock is counted and logged at the end of every shift.",
      },
      tags: "narkotika psikotropika lemari kunci controlled drugs cabinet key",
    },
    {
      no: "6",
      heading: { id: "Obat kedaluwarsa dan rusak", en: "Expired and damaged medicines" },
      body: {
        id: "Obat yang kedaluwarsa dalam 3 bulan diberi label kuning. Obat kedaluwarsa atau rusak dipisahkan ke kotak bertanda MERAH, dicatat di berita acara, dan dimusnahkan bersama pihak ketiga berizin setiap enam bulan.",
        en: "Medicines expiring within 3 months get a yellow label. Expired or damaged medicines go into a box marked RED, are recorded in an official report, and are destroyed with a licensed contractor every six months.",
      },
      tags: "kedaluwarsa expired ed rusak musnah buang disposal",
    },
  ],
};

export default doc;
