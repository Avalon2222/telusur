import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "keluhan",
  code: "SOP-MUT-05",
  title: { id: "Penanganan Keluhan Pasien", en: "Handling Patient Complaints" },
  kind: "sop",
  owner: { id: "Manajer Mutu", en: "Quality Manager" },
  version: "2.0",
  effective: "2026-02-10",
  summary: {
    id: "Saluran keluhan, tenggat tanggapan, eskalasi, dan pencatatan untuk perbaikan layanan.",
    en: "Complaint channels, response deadlines, escalation, and record-keeping for service improvement.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Saluran keluhan", en: "Complaint channels" },
      body: {
        id: "Keluhan diterima lewat loket, kotak saran, WhatsApp klinik, email, dan ulasan online. Semua keluhan dicatat di register keluhan dengan nomor urut, apa pun salurannya.",
        en: "Complaints are accepted at the desk, through the suggestion box, the clinic's WhatsApp, email and online reviews. Every complaint is logged in the complaints register with a number, whatever the channel.",
      },
      tags: "keluhan komplain saran ulasan review complaint feedback channel",
    },
    {
      no: "2",
      heading: { id: "Menanggapi keluhan langsung", en: "Responding in person" },
      body: {
        id: "Dengarkan sampai selesai tanpa memotong, ucapkan terima kasih dan minta maaf atas ketidaknyamanannya, lalu ulangi inti keluhan untuk memastikan paham. Jangan berdebat atau menyalahkan rekan kerja di depan pasien. Bila petugas tidak bisa menyelesaikan, panggil penanggung jawab shift.",
        en: "Listen without interrupting, thank the patient and apologise for the inconvenience, then repeat the core of the complaint to confirm you understood. Do not argue or blame colleagues in front of the patient. If you cannot resolve it, call the shift supervisor.",
      },
      tags: "marah pasien kesal cara hadapi menghadapi angry upset patient how to deal",
    },
    {
      no: "3",
      heading: { id: "Tenggat tanggapan dan penyelesaian", en: "Response and resolution deadlines" },
      body: {
        id: "Setiap keluhan diberi tanggapan pertama paling lambat 1 x 24 jam. Keluhan sederhana diselesaikan paling lama 3 hari kerja, keluhan yang perlu investigasi paling lama 14 hari kerja. Pasien diberi kabar perkembangan bila penyelesaian melewati 3 hari kerja.",
        en: "Every complaint gets a first response within 24 hours. Simple complaints are resolved within 3 working days, those needing an investigation within 14 working days. The patient is updated on progress if resolution takes longer than 3 working days.",
      },
      tags: "berapa lama tanggapi balas respon tenggat batas waktu how long quickly respond reply deadline days",
    },
    {
      no: "4",
      heading: { id: "Eskalasi", en: "Escalation" },
      body: {
        id: "Keluhan tentang keselamatan pasien, dugaan malapraktik, atau yang sudah viral di media sosial langsung diteruskan ke Manajer Mutu dan Direktur Klinik pada hari yang sama. Hanya Direktur Klinik yang boleh memberi tanggapan publik atas nama klinik.",
        en: "Complaints about patient safety, suspected malpractice, or that have gone viral on social media go to the Quality Manager and the Clinic Director the same day. Only the Clinic Director may respond publicly on the clinic's behalf.",
      },
      tags: "viral media sosial eskalasi malapraktik serius direktur social media serious public",
    },
    {
      no: "5",
      heading: { id: "Ulasan online", en: "Online reviews" },
      body: {
        id: "Ulasan negatif di Google Maps dibalas oleh Manajer Mutu dalam 2 hari kerja dengan nada sopan, tanpa menyebut data medis pasien, dan mengajak pasien melanjutkan lewat jalur pribadi.",
        en: "Negative Google Maps reviews are answered by the Quality Manager within 2 working days, politely, without mentioning any medical details, inviting the patient to continue privately.",
      },
      tags: "ulasan google maps review bintang balas negatif rating",
    },
    {
      no: "6",
      heading: { id: "Pencatatan dan perbaikan", en: "Records and improvement" },
      body: {
        id: "Register keluhan direkap tiap bulan oleh Manajer Mutu dan dibahas di rapat mutu. Keluhan yang berulang tiga kali atau lebih dalam sebulan wajib punya rencana perbaikan dengan penanggung jawab dan tenggat.",
        en: "The complaints register is summarised monthly by the Quality Manager and discussed at the quality meeting. Any complaint that recurs three or more times in a month must get an improvement plan with an owner and a deadline.",
      },
      tags: "rekap laporan bulanan rapat mutu perbaikan report monthly improvement",
    },
  ],
};

export default doc;
