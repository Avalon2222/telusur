import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "sdm",
  code: "KEB-SDM-04",
  title: { id: "Jam Kerja, Cuti & Izin", en: "Working Hours, Leave & Absence" },
  kind: "policy",
  owner: { id: "Bagian SDM", en: "HR Department" },
  version: "4.0",
  effective: "2026-01-02",
  summary: {
    id: "Shift kerja, tukar shift, lembur, cuti tahunan, izin sakit, cuti khusus, dan cuti melahirkan.",
    en: "Shifts, shift swaps, overtime, annual leave, sick leave, special leave and maternity leave.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Jam kerja dan shift", en: "Working hours and shifts" },
      body: {
        id: "Staf klinis bekerja dalam dua shift: pagi pukul 07.00 sampai 14.00 dan siang pukul 13.30 sampai 20.30, dengan 30 menit tumpang tindih untuk serah terima. Staf administrasi bekerja Senin sampai Jumat pukul 08.00 sampai 16.00. Kehadiran dicatat lewat absensi wajah di pintu staf.",
        en: "Clinical staff work two shifts: morning from 07:00 to 14:00 and afternoon from 13:30 to 20:30, with a 30-minute overlap for handover. Administrative staff work Monday to Friday from 08:00 to 16:00. Attendance is recorded with face check-in at the staff door.",
      },
      tags: "jam kerja shift pagi siang absen masuk pulang working hours attendance",
    },
    {
      no: "2",
      heading: { id: "Tukar shift", en: "Swapping shifts" },
      body: {
        id: "Tukar shift diajukan berdua lewat formulir di aplikasi SDM paling lambat H-1 sebelum pukul 12.00 dan baru berlaku setelah disetujui kepala unit. Tukar shift tidak boleh membuat seseorang bekerja dua shift berturut-turut.",
        en: "A shift swap is requested by both staff members through the HR app form by 12:00 the day before, and only takes effect once the unit head approves it. A swap may not leave anyone working two shifts back to back.",
      },
      tags: "tukar ganti shift jadwal swap change shift",
    },
    {
      no: "3",
      heading: { id: "Lembur", en: "Overtime" },
      body: {
        id: "Lembur harus diperintahkan tertulis oleh kepala unit, paling lama 3 jam per hari dan 14 jam per minggu. Lembur dibayar sesuai ketentuan perundang-undangan dan direkap bersama gaji bulan berikutnya.",
        en: "Overtime must be ordered in writing by the unit head, up to 3 hours a day and 14 hours a week. It is paid as required by law and settled with the following month's salary.",
      },
      tags: "lembur overtime jam tambahan bayar",
    },
    {
      no: "4",
      heading: { id: "Cuti tahunan", en: "Annual leave" },
      body: {
        id: "Karyawan yang sudah bekerja 12 bulan berturut-turut berhak atas 12 hari cuti tahunan. Cuti diajukan lewat aplikasi SDM paling lambat 7 hari sebelumnya dan disetujui kepala unit. Sisa cuti paling banyak 6 hari dapat dibawa ke tahun berikutnya dan hangus bila tidak diambil sampai 31 Maret.",
        en: "Employees with 12 consecutive months of service are entitled to 12 days of annual leave. Leave is requested through the HR app at least 7 days ahead and approved by the unit head. Up to 6 unused days can be carried over to the next year and lapse if not taken by 31 March.",
      },
      tags: "cuti tahunan libur berapa hari jatah sisa annual leave holiday days allowance how many",
    },
    {
      no: "5",
      heading: { id: "Izin sakit", en: "Sick leave" },
      body: {
        id: "Karyawan yang sakit memberi kabar ke kepala unit paling lambat 2 jam sebelum shift dimulai. Sakit lebih dari 1 hari wajib disertai surat keterangan dokter yang diunggah ke aplikasi SDM paling lambat hari kedua. Izin sakit dengan surat dokter tidak memotong cuti tahunan.",
        en: "Staff who are ill inform their unit head at least 2 hours before their shift starts. Sickness of more than 1 day requires a doctor's note uploaded to the HR app by the second day. Sick leave with a doctor's note does not reduce annual leave.",
      },
      tags: "sakit izin surat dokter keterangan tidak masuk sick note doctor ill absent",
    },
    {
      no: "6",
      heading: { id: "Cuti khusus", en: "Special leave" },
      body: {
        id: "Cuti khusus dengan upah penuh dan tidak memotong cuti tahunan: menikah 3 hari; menikahkan anak 2 hari; mengkhitankan atau membaptis anak 2 hari; istri melahirkan atau keguguran 2 hari; suami, istri, orang tua, mertua, anak, atau menantu meninggal 2 hari; anggota keluarga serumah lainnya meninggal 1 hari.",
        en: "Special leave on full pay that does not reduce annual leave: own wedding 3 days; child's wedding 2 days; child's circumcision or baptism 2 days; wife giving birth or miscarrying 2 days; death of a spouse, parent, parent-in-law, child or child-in-law 2 days; death of another household member 1 day.",
      },
      tags: "cuti nikah menikah kawin duka meninggal keluarga istri melahirkan khitan wedding marriage married bereavement funeral paternity",
    },
    {
      no: "7",
      heading: { id: "Cuti melahirkan", en: "Maternity leave" },
      body: {
        id: "Karyawati berhak atas cuti melahirkan 3 bulan dengan upah penuh, dapat diperpanjang sesuai ketentuan perundang-undangan bila ada kondisi khusus dengan surat dokter. Karyawati yang keguguran berhak istirahat 1,5 bulan atau sesuai surat dokter.",
        en: "Female employees are entitled to 3 months of maternity leave on full pay, which can be extended as allowed by law for special conditions with a doctor's note. Employees who miscarry are entitled to 1.5 months of rest or as stated by their doctor.",
      },
      tags: "cuti melahirkan hamil bersalin maternity pregnancy birth",
    },
  ],
};

export default doc;
