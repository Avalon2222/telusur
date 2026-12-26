# Telusur 🔎

**Every answer, traced back to the page.**

Asisten dokumen AI untuk kantor dan klinik. Staf cukup bertanya dengan bahasa sehari-hari ("saya tertusuk jarum bekas pasien, harus ngapain?"), Telusur mencari pasal yang relevan di SOP dan kebijakan internal, lalu menjawab **hanya dari isi dokumen** lengkap dengan nomor sumber. Klik nomornya, pasal aslinya terbuka di samping dengan sorotan.

**Demo live: https://telusur.adfastones.com** (mode AI aktif, pakai `openai/gpt-oss-120b` di Groq)

![Telusur: jawaban berkutipan di tengah, pasal aslinya tersorot di kanan](docs/screenshots/01_jawaban.png)

> **Concept project.** Klinik Pratama Arunika adalah klinik fiktif. Tujuh dokumen SOP dan kebijakan di repo ini ditulis untuk keperluan demo dan bukan pedoman medis atau hukum sungguhan.

## 🇬🇧 In English

Telusur is an AI assistant for internal documents. Staff ask in plain Indonesian or English; Telusur finds the matching clauses across the clinic's SOPs and policies and answers **only from what they say**, with numbered citations. Click a citation and the original clause opens beside the answer, highlighted.

If the documents don't cover a question, it says so and names who to ask instead of guessing. Visitors can also drop in their own PDF: it is read in the browser, never uploaded, and only the passages a question needs are sent to the model. Built with Next.js, TypeScript, BM25 search, PDF.js and Groq.

## Masalah yang diselesaikan

SOP biasanya rapi di folder, tapi jarang dibuka. Saat butuh jawaban cepat di tengah shift, staf bertanya ke rekan atau atasan, dan jawabannya bisa berbeda-beda. Chatbot AI biasa juga berisiko: jawabannya terdengar meyakinkan padahal bisa saja dikarang.

Telusur menjembatani keduanya. Jawabannya secepat chat, tapi setiap kalimat bisa dicek ke pasal aslinya, dan ia berani bilang "tidak ada di dokumen".

## Yang bisa dicoba

| Coba tanya | Yang terjadi |
| --- | --- |
| "Saya tertusuk jarum bekas pasien, harus ngapain?" | Langkah dari SOP-PPI-02 §5, lengkap dengan batas waktu lapor, plus nomor sumber |
| "Suhu kulkas vaksin pagi ini 9 derajat, terus gimana?" | Prosedur karantina vaksin dari SOP-FAR-03 §2 |
| "Cuti menikah dapat berapa hari?" | Daftar cuti khusus dari KEB-SDM-04 §6 |
| "Berapa tarif konsultasi dokter gigi?" | **Tidak ada di dokumen.** Telusur menolak menebak dan menyebut siapa yang bisa ditanya |
| Unggah [contoh PDF](public/contoh/panduan-karyawan-baru.pdf), lalu "Kapan gajian?" | Dijawab dari PDF Anda sendiri, dengan nomor halaman |

Pertanyaan contoh dikelompokkan per peran: resepsionis, perawat, farmasi, karyawan, dan manajemen.

![Pertanyaan di luar dokumen dijawab jujur, plus panel "cara jawaban ini dibuat"](docs/screenshots/02_jujur.png)

## Cara kerjanya

```
Pertanyaan
   │
   ▼
1. Cari (di browser)        BM25 atas 44 pasal + dokumen unggahan, dwibahasa
   │                         → 5 bagian teratas + skor cakupan pertanyaan
   ▼
2. Jawab (/api/ask)          Model bahasa (Groq) hanya boleh memakai bagian itu
   │                         dan wajib menulis nomor sumber [1], [2]
   ▼
3. Periksa                   Kutipan yang tidak valid dibuang. Jawaban tanpa
                             kutipan ditolak → mode cepat mengutip pasal langsung
```

- **Retrieval sebelum generation.** Pencarian BM25 (algoritma klasik mesin pencari) dengan stemmer sederhana Indonesia + Inggris, label sinonim per pasal, dan bobot ganda untuk judul. Teks pasal klinik di server selalu diambil dari salinan server sendiri, bukan dari kiriman browser.
- **Berani bilang tidak tahu.** "Cakupan" mengukur berapa banyak kata penting di pertanyaan yang benar-benar ada di pasal teratas (kata langka berbobot lebih). Di bawah ambang, model bahkan tidak dipanggil. Model juga diberi jalan keluar resmi: `NOT_FOUND`.
- **Setiap klaim bisa dicek.** Nomor sumber divalidasi di server. Jawaban AI yang tidak mengutip apa pun dibuang, bukan ditampilkan.
- **Dua mode, satu sumber.** Dengan `GROQ_API_KEY`, jawaban ditulis model bahasa. Tanpa kunci, saat kuota habis, atau saat server tidak terjangkau, **mode cepat** menyusun jawaban dari kalimat pasal itu sendiri. Hasilnya tetap berkutipan.
- **PDF Anda tetap di perangkat Anda.** PDF.js membaca teksnya di browser, lalu dipotong per bagian (judul + isi) supaya kutipan menunjuk tepat ke satu aturan. Yang dikirim ke model hanya potongan yang relevan, dan tidak ada yang disimpan di server.
- **Transparan.** Panel "Cara jawaban ini dibuat" menunjukkan kata kunci, skor BM25 lima bagian teratas, cakupan, model, dan jumlah kutipan yang valid.

## Dokumen di dalam demo

| Kode | Dokumen | Pemilik |
| --- | --- | --- |
| SOP-ADM-01 | Pendaftaran & Antrean Pasien | Kepala Pelayanan |
| SOP-PPI-02 | Kebersihan Tangan & APD | Ketua Komite PPI |
| SOP-FAR-03 | Penyimpanan Obat & Vaksin | Apoteker Penanggung Jawab |
| KEB-SDM-04 | Jam Kerja, Cuti & Izin | Bagian SDM |
| SOP-MUT-05 | Penanganan Keluhan Pasien | Manajer Mutu |
| SOP-K3-06 | Tanggap Darurat | Tim K3 Klinik |
| KEB-RM-07 | Privasi & Rekam Medis | Petugas Rekam Medis |

Semua dokumen tersedia dalam bahasa Indonesia dan Inggris, jadi pertanyaan dalam bahasa apa pun menemukan pasal yang sama.

<p align="center">
  <img src="docs/screenshots/04_mobile.png" width="260" alt="Tampilan awal di HP">
  &nbsp;
  <img src="docs/screenshots/05_mobile_sumber.png" width="260" alt="Pasal sumber terbuka sebagai bottom sheet di HP">
</p>

## Struktur

```
src/
├── app/
│   ├── page.tsx            halaman utama
│   └── api/ask/route.ts    endpoint jawaban (AI atau mode cepat)
├── components/             App, Library (dokumen + unggah), Turn (jawaban), Viewer (pasal asli)
├── data/
│   ├── docs/*.ts           7 dokumen klinik, per pasal, ID + EN
│   ├── library.ts          daftar dokumen + referensi pasal
│   └── questions.ts        pertanyaan contoh per peran + pertanyaan di luar dokumen
└── lib/
    ├── text.ts             normalisasi, stopword, stemmer, deteksi bahasa
    ├── search.ts           indeks + ranking BM25, skor cakupan
    ├── chunk.ts            memotong PDF/TXT/MD per bagian
    ├── pdf.ts              membaca PDF di browser (PDF.js)
    ├── quick.ts            mode cepat: jawaban dari kalimat pasal
    ├── agent.ts            prompt + pemanggilan model, cadangan antar model
    ├── cite.ts             merapikan dan memvalidasi nomor sumber
    ├── sources.ts          sumber dari browser → teks resmi di server
    └── guard.ts            batas asal permintaan + rate limit
tests/                      77 tes (node --test)
```

## Menjalankan sendiri

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 77 tes
npm run build
```

Tanpa kunci apa pun, aplikasi langsung jalan dalam mode cepat. Untuk mode AI, buat file `.env.local`:

```bash
GROQ_API_KEY=gsk_...   # kunci gratis dari https://console.groq.com/keys
```

Opsional: `ASK_MODEL` untuk memilih model pertama, `ASK_API_URL` untuk endpoint lain yang kompatibel dengan OpenAI Chat Completions.

## Mengganti dengan dokumen sendiri

1. Tulis setiap dokumen sebagai file di `src/data/docs/` (lihat tipe `ClinicDoc` di `src/lib/types.ts`): kode, judul, pemilik, versi, lalu daftar pasal.
2. Daftarkan di `src/data/library.ts`.
3. Ganti pertanyaan contoh di `src/data/questions.ts`. Tes akan memastikan setiap pertanyaan menemukan pasal yang dimaksud.

Untuk ratusan dokumen, langkah 1 bisa diganti dengan pipeline yang memotong PDF perusahaan memakai `chunkPages` yang sama.

## Batasan

- Pencarian berbasis kata, bukan embedding. Untuk koleksi kecil sampai menengah hasilnya akurat dan bisa dijelaskan, tapi sinonim yang belum dikenal bisa terlewat. Label sinonim per pasal membantu menutup celah itu.
- PDF hasil scan (gambar) belum bisa dibaca karena belum ada OCR.
- Kuota gratis Groq terbatas. Saat habis, mode cepat mengambil alih tanpa jeda.

## Lisensi

Hak cipta dilindungi, bukan open source. Lihat [LICENSE](LICENSE).
