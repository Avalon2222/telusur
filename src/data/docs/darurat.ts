import type { ClinicDoc } from "../../lib/types.ts";

const doc: ClinicDoc = {
  id: "darurat",
  code: "SOP-K3-06",
  title: { id: "Tanggap Darurat", en: "Emergency Response" },
  kind: "sop",
  owner: { id: "Tim K3 Klinik", en: "Clinic Health & Safety Team" },
  version: "2.2",
  effective: "2026-04-20",
  summary: {
    id: "Code Blue, kebakaran, gempa bumi, evakuasi, dan titik kumpul.",
    en: "Code Blue, fire, earthquake, evacuation and the assembly point.",
  },
  clauses: [
    {
      no: "1",
      heading: { id: "Code Blue (henti napas atau henti jantung)", en: "Code Blue (respiratory or cardiac arrest)" },
      body: {
        id: "Petugas pertama yang menemukan pasien atau pengunjung tidak sadar dan tidak bernapas normal berteriak minta tolong, menekan ext. 111, dan menyebut \"Code Blue\" beserta lokasinya, lalu segera memulai RJP bila terlatih. Tim Code Blue membawa troli emergensi dan AED, dan tiba paling lambat 5 menit.",
        en: "The first staff member who finds a patient or visitor unresponsive and not breathing normally shouts for help, dials ext. 111 and says \"Code Blue\" with the location, then starts CPR right away if trained. The Code Blue team brings the emergency trolley and AED and arrives within 5 minutes.",
      },
      tags: "pingsan kolaps tidak sadar jatuh henti jantung napas rjp cpr aed collapse unconscious fainted cardiac arrest",
    },
    {
      no: "2",
      heading: { id: "Kebakaran: RACE", en: "Fire: RACE" },
      body: {
        id: "Saat melihat api atau asap, ikuti RACE: Rescue, selamatkan orang di dekat api; Alarm, tekan alarm kebakaran terdekat dan hubungi ext. 112; Contain, tutup pintu ruangan; Extinguish atau Evacuate, padamkan api kecil dengan APAR atau evakuasi bila api membesar.",
        en: "On seeing fire or smoke, follow RACE: Rescue anyone near the fire; Alarm, press the nearest fire alarm and call ext. 112; Contain, close the room's doors; Extinguish or Evacuate, put out a small fire with an extinguisher or evacuate if it grows.",
      },
      tags: "kebakaran api asap alarm fire smoke burning",
    },
    {
      no: "3",
      heading: { id: "Memakai APAR: PASS", en: "Using an extinguisher: PASS" },
      body: {
        id: "Pull, tarik pin pengaman; Aim, arahkan selang ke pangkal api; Squeeze, tekan tuas; Sweep, sapukan dari sisi ke sisi. APAR ada di setiap lorong dan diperiksa Tim K3 setiap bulan.",
        en: "Pull the safety pin; Aim the hose at the base of the fire; Squeeze the handle; Sweep from side to side. Extinguishers are in every corridor and checked by the Health & Safety Team every month.",
      },
      tags: "apar pemadam tabung extinguisher",
    },
    {
      no: "4",
      heading: { id: "Gempa bumi", en: "Earthquake" },
      body: {
        id: "Saat guncangan terjadi, lakukan Drop, Cover, Hold On: merunduk, berlindung di bawah meja kokoh, dan berpegangan sampai guncangan berhenti. Jauhi kaca dan lemari tinggi. Evakuasi dimulai setelah guncangan berhenti, melalui tangga, bukan lift.",
        en: "During shaking, Drop, Cover, Hold On: get down, take cover under a sturdy table and hold on until the shaking stops. Stay away from glass and tall cabinets. Evacuate only after the shaking stops, by the stairs, not the lift.",
      },
      tags: "gempa guncangan earthquake shaking",
    },
    {
      no: "5",
      heading: { id: "Evakuasi dan titik kumpul", en: "Evacuation and assembly point" },
      body: {
        id: "Pasien yang tidak bisa berjalan dievakuasi lebih dulu oleh perawat terdekat. Titik kumpul ada di area parkir depan dekat gerbang utama. Penanggung jawab shift menghitung staf dan pasien dengan daftar hadir hari itu, lalu melapor ke Tim K3.",
        en: "Patients who cannot walk are evacuated first by the nearest nurse. The assembly point is in the front car park near the main gate. The shift supervisor counts staff and patients against that day's attendance list and reports to the Health & Safety Team.",
      },
      tags: "evakuasi titik kumpul berkumpul keluar evacuation assembly point where gather",
    },
    {
      no: "6",
      heading: { id: "Latihan", en: "Drills" },
      body: {
        id: "Simulasi Code Blue diadakan setiap 3 bulan dan simulasi evakuasi kebakaran setiap 6 bulan. Semua staf wajib ikut minimal satu kali setahun untuk tiap jenis simulasi.",
        en: "Code Blue drills run every 3 months and fire evacuation drills every 6 months. All staff must take part in each type of drill at least once a year.",
      },
      tags: "simulasi latihan drill training",
    },
  ],
};

export default doc;
