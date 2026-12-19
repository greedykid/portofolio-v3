# Portofolio Rizki Arbiansyah

Website pribadi berisi proyek, tulisan, dan buku tamu, dalam bahasa Indonesia dan Inggris. Bisa dibuka di [rizkiarbiansyah.vercel.app](https://rizkiarbiansyah.vercel.app).

![Tampilan Beranda](public/images/projects/portofolio-1.jpg)

## Isinya

- Beranda dengan kartu lanyard yang bisa ditarik dan bentuk yang jatuh di atas huruf
- Cerita tiap proyek, sertifikat dengan pratinjau, dan meja kerja
- Blog dari berkas Markdown di `content/blog`, lengkap dengan daftar isi dan gambar pratinjau
- Buku tamu dan statistik kunjungan di Firestore
- Form kontak lewat FormSubmit

## Dibuat dengan

Next.js 15, React 18, TypeScript, Tailwind CSS 3, Firebase, gray-matter, dan remark. Semua animasi ditulis sendiri tanpa library.

## Menjalankan

```bash
npm install
npm run dev
```

Buku tamu dan statistik butuh env `NEXT_PUBLIC_FIREBASE_*`. Tanpa itu, halaman lain tetap jalan.

```bash
npm test        # tes hitungan animasi dan data
npm run build   # build produksi
```

## Struktur

```
src/
├── app/                  # alamat halaman, metadata, dan CSS tiap halaman
├── common/
│   ├── components/shell/ # header, menu, transisi halaman, jejak kursor
│   ├── constant/         # isi situs: proyek, keahlian, sertifikat, meja kerja
│   ├── context/          # pilihan bahasa
│   └── libs/             # blog, Firebase, statistik, gambar pratinjau
├── modules/              # komponen tiap halaman
└── motion/               # hitungan animasi tanpa React, bisa dites
content/blog/             # tulisan dalam Markdown
firestore.rules           # aturan akses database
```
