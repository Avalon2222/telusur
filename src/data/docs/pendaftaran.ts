import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "pendaftaran",
  code: "SOP-ADM-01",
  title: { id: "Pendaftaran & Antrean Pasien", en: "Patient Registration & Queue" },
  kind: "sop",
  owner: { id: "Kepala Pelayanan", en: "Head of Services" },
  version: "3.1",
  effective: "2026-07-01",
  summary: {
    id: "Alur pendaftaran pasien baru dan lama, antrean online, prioritas, dan pasien BPJS.",
    en: "How new and returning patients register, the online queue, priority patients and BPJS patients.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Tujuan dan ruang lingkup", en: "Purpose and scope" },
      body: {
        id: "SOP ini mengatur pendaftaran semua pasien rawat jalan di loket depan dan lewat antrean online. Berlaku untuk petugas pendaftaran, kasir, dan perawat triase.",
        en: "This SOP covers the registration of every outpatient at the front desk and through the online queue. It applies to registration staff, cashiers and triage nurses.",
      },
    },
    {
      no: "2",
      heading: { id: "Jam layanan pendaftaran", en: "Registration hours" },
      body: {
        id: "Loket pendaftaran buka Senin sampai Sabtu pukul 07.00 sampai 20.00, dan Minggu pukul 08.00 sampai 12.00. Pendaftaran ditutup 30 menit sebelum praktik dokter terakhir selesai. Pasien gawat darurat dilayani kapan pun klinik buka.",
        en: "The registration desk is open Monday to Saturday from 07:00 to 20:00, and Sunday from 08:00 to 12:00. Registration closes 30 minutes before the last doctor's session ends. Emergency patients are seen whenever the clinic is open.",
      },
      tags: "jam buka loket tutup jadwal minggu sabtu opening hours open close weekend",
    },
    {
      no: "3",
      heading: { id: "Dokumen pasien baru", en: "Documents for new patients" },
      body: {
        id: "Pasien baru menunjukkan KTP atau Kartu Keluarga, lalu mengisi formulir identitas di loket atau lewat tautan antrean online. Pasien BPJS juga menunjukkan kartu JKN atau KIS, boleh versi digital dari aplikasi Mobile JKN. Pasien anak didaftarkan dengan Kartu Keluarga dan identitas orang tua atau wali.",
        en: "New patients show their national ID card (KTP) or Family Card, then fill in the identity form at the desk or through the online queue link. BPJS patients also show their JKN or KIS card; the digital card from the Mobile JKN app is accepted. Children are registered with the Family Card and a parent's or guardian's ID.",
      },
      tags: "bawa syarat persyaratan identitas ktp kk kartu bpjs jkn kis pasien baru bring requirements id card new patient",
    },
    {
      no: "4",
      heading: { id: "Pasien BPJS", en: "BPJS patients" },
      body: {
        id: "Pasien BPJS dilayani tanpa biaya bila Klinik Arunika tercatat sebagai faskes tingkat pertama di kartunya. Bila tercatat di faskes lain, pasien dilayani sebagai pasien umum, kecuali gawat darurat. Rujukan ke rumah sakit hanya dibuat dokter setelah pemeriksaan dan berlaku 90 hari.",
        en: "BPJS patients are treated free of charge when Klinik Arunika is listed as the primary care facility on their card. If another facility is listed, they are treated as private (paying) patients, except in emergencies. Hospital referrals are written only by a doctor after an examination and are valid for 90 days.",
      },
      tags: "bpjs jkn gratis biaya faskes rujukan rumah sakit referral free insurance hospital",
    },
    {
      no: "5",
      heading: { id: "Antrean online dan keterlambatan", en: "Online queue and lateness" },
      body: {
        id: "Pasien dengan nomor antrean online diminta datang 15 menit sebelum perkiraan jam panggil dan melapor ke loket. Pasien yang terlambat lebih dari 15 menit dari jam panggilnya dipindahkan ke urutan setelah antrean yang sedang berjalan, tanpa perlu mendaftar ulang. Nomor antrean hangus bila pasien belum datang sampai loket tutup.",
        en: "Patients with an online queue number should arrive 15 minutes before their estimated call time and check in at the desk. A patient more than 15 minutes late for their call time is moved behind the current queue, without registering again. The number expires if the patient has not arrived by the time the desk closes.",
      },
      tags: "telat terlambat datang nomor antrean antri online jadwal panggil hangus late queue number missed",
    },
    {
      no: "6",
      heading: { id: "Antrean prioritas", en: "Priority queue" },
      body: {
        id: "Didahulukan tanpa mengambil antrean biasa: lansia 60 tahun ke atas, ibu hamil, penyandang disabilitas, dan anak di bawah 5 tahun dengan demam tinggi. Pasien dengan tanda gawat darurat seperti sesak napas berat, nyeri dada, atau penurunan kesadaran langsung diantar ke ruang triase, pendaftaran menyusul.",
        en: "Served first without taking a regular number: older adults aged 60 and over, pregnant women, people with disabilities, and children under 5 with a high fever. Patients with emergency signs such as severe shortness of breath, chest pain or reduced consciousness go straight to triage; registration follows later.",
      },
      tags: "prioritas didahulukan lansia hamil disabilitas anak balita darurat priority elderly pregnant disability first",
    },
    {
      no: "7",
      heading: { id: "Pembatalan dan perubahan jadwal", en: "Cancellations and rescheduling" },
      body: {
        id: "Pasien dapat membatalkan atau memindah jadwal lewat WhatsApp klinik paling lambat 2 jam sebelum jam panggil. Petugas mencatat alasan pembatalan di sistem antrean dan menawarkan jadwal pengganti terdekat.",
        en: "Patients can cancel or reschedule through the clinic's WhatsApp up to 2 hours before their call time. Staff record the reason in the queue system and offer the nearest alternative slot.",
      },
      tags: "batal ganti jadwal reschedule whatsapp cancel change appointment",
    },
  ],
};

export default doc;
