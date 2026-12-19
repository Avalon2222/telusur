import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "rekam-medis",
  code: "KEB-RM-07",
  title: { id: "Privasi & Rekam Medis", en: "Privacy & Medical Records" },
  kind: "policy",
  owner: { id: "Petugas Rekam Medis", en: "Medical Records Officer" },
  version: "1.5",
  effective: "2026-06-01",
  summary: {
    id: "Siapa boleh membuka rekam medis, permintaan salinan, pihak ketiga, masa simpan, dan keamanan data.",
    en: "Who may open medical records, copy requests, third parties, retention and data security.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Hak akses", en: "Access rights" },
      body: {
        id: "Rekam medis elektronik hanya dibuka oleh petugas yang merawat pasien atau yang tugasnya memerlukan, sesuai peran di sistem. Setiap akses tercatat otomatis dan diaudit Petugas Rekam Medis setiap bulan.",
        en: "Electronic medical records are opened only by staff caring for the patient or whose job requires it, according to their role in the system. Every access is logged automatically and audited monthly by the Medical Records Officer.",
      },
      tags: "akses buka lihat rekam medis rme siapa boleh access who can view records",
    },
    {
      no: "2",
      heading: { id: "Larangan berbagi lewat kanal pribadi", en: "No sharing through personal channels" },
      body: {
        id: "Dilarang mengirim foto, hasil lab, atau data pasien lewat WhatsApp pribadi, media sosial, atau email pribadi. Hasil pemeriksaan dikirim ke pasien hanya lewat portal pasien atau dicetak dan diserahkan langsung.",
        en: "Sending photos, lab results or patient data through personal WhatsApp, social media or personal email is not allowed. Results go to patients only through the patient portal or are printed and handed over in person.",
      },
      tags: "kirim wa whatsapp foto hasil lab share send whatsapp photo results",
    },
    {
      no: "3",
      heading: { id: "Permintaan salinan oleh pasien", en: "Copy requests by patients" },
      body: {
        id: "Pasien dapat meminta ringkasan atau salinan rekam medisnya dengan mengisi formulir permintaan dan menunjukkan KTP asli. Salinan disiapkan paling lama 3 hari kerja dan diserahkan langsung kepada pasien. Bila diwakilkan, wajib membawa surat kuasa bermeterai dan KTP pemberi serta penerima kuasa.",
        en: "Patients may request a summary or copy of their medical record by filling in the request form and showing their original ID card. The copy is ready within 3 working days and handed to the patient in person. A representative must bring a stamped power of attorney and the ID cards of both the patient and the representative.",
      },
      tags: "minta salinan fotokopi copy rekam medis resume ringkasan pasien keluarga kuasa request copy records",
    },
    {
      no: "4",
      heading: { id: "Pihak ketiga", en: "Third parties" },
      body: {
        id: "Permintaan dari asuransi, perusahaan, atau pihak lain hanya dilayani dengan persetujuan tertulis pasien. Permintaan dari aparat penegak hukum dilayani sesuai ketentuan perundang-undangan dan selalu diteruskan ke Direktur Klinik.",
        en: "Requests from insurers, employers or other parties are served only with the patient's written consent. Requests from law enforcement are handled as the law requires and always forwarded to the Clinic Director.",
      },
      tags: "asuransi perusahaan kantor polisi pengadilan pihak ketiga insurance employer police third party",
    },
    {
      no: "5",
      heading: { id: "Masa simpan", en: "Retention" },
      body: {
        id: "Rekam medis disimpan paling sedikit 25 tahun sejak kunjungan terakhir pasien. Setelah itu dapat dimusnahkan melalui berita acara, kecuali ringkasan pulang dan persetujuan tindakan yang disimpan permanen.",
        en: "Medical records are kept for at least 25 years after the patient's last visit. They may then be destroyed with an official report, except discharge summaries and consent forms, which are kept permanently.",
      },
      tags: "berapa lama simpan arsip retensi musnah how long keep retention",
    },
    {
      no: "6",
      heading: { id: "Keamanan perangkat", en: "Device security" },
      body: {
        id: "Kunci layar komputer setiap kali meninggalkan meja. Kata sandi minimal 12 karakter, tidak boleh dipinjamkan, dan diganti setiap 90 hari. Dugaan kebocoran data wajib dilaporkan ke Petugas Rekam Medis paling lambat 1 x 24 jam.",
        en: "Lock your computer screen whenever you leave your desk. Passwords have at least 12 characters, are never shared and are changed every 90 days. Any suspected data breach must be reported to the Medical Records Officer within 24 hours.",
      },
      tags: "password kata sandi komputer layar bocor kebocoran data hack lock screen breach leak",
    },
  ],
};

export default doc;
