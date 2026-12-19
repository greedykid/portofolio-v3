# Rencana perombakan desain portofolio

Status: mockup disetujui Rizki pada 19 Desember 2026. Rencana ini menunggu persetujuan. Belum ada kode situs yang diubah.

- Mockup yang disetujui: https://claude.ai/artifact/8viCyieQsBPLCqN5Eywo4A (versi `1797683276-b5df`)
- Referensi gaya: https://kenyzachelin.com/en

Mockup adalah acuan untuk tampilan, gerakan, teks, dan ukuran. Kalau rencana ini dan mockup berbeda soal tampilan, ikuti mockup. Kalau berbeda soal data, alamat, atau cara kerja, ikuti rencana ini.

## Tujuan

Mengganti tampilan portofolio dengan kanvas terang, huruf raksasa, sedikit elemen per layar, dan hal yang bisa dimainkan. Perekrut harus tetap bisa menemukan proyek, CV, dan kontak dalam satu klik dari Beranda.

**Berhasil kalau:** situs terasa khas Rizki, nyaman di HP, dan semua isi serta alamat lama tetap bisa dibuka.

**Gagal kalau:** animasi menghalangi orang membaca atau menekan tautan, situs berat di HP, atau posisi di Google turun karena alamat dan metadata rusak.

**Tidak termasuk:** dashboard admin, ganti database, artikel baru, upgrade ke Next.js 16 atau Firebase 13.

## Gaya visual

- Warna: kertas `#f4f3ee`, tinta `#0f0f11`, biru `#1236ff`, biru langit `#08a5e3`, merah `#ff4420`, kuning `#ffb60f`, hijau `#05b843`, pink `#ff9aee`.
- Font: Onest (sudah ada di repo) dan Instrument Serif italic (baru, lewat `next/font`). Font Brakle tidak dipakai lagi.
- Satu tema terang. Tombol gelap/terang, kartu bertepi tebal, dan sidebar lama dihapus.
- Semua teks memakai versi baru yang ada di mockup, dalam bahasa Indonesia dan Inggris.

## Yang ada di semua halaman

| Bagian | Perilaku |
|---|---|
| Header | Logo empat bentuk, nama halaman, jam Jakarta, tombol Menu. Bentuk logo berpindah acak dan halus saat disorot |
| Menu | Halaman bergeser dan miring. Isinya Beranda, Proyek, Tentang, Tulisan, Buku tamu, Kontak, lalu pilihan bahasa dan kontak |
| Lainnya | Baris tautan kecil di menu untuk `/stats`, `/links`, `/tools`, `/behind-the-scenes`. Belum ada di mockup |
| Jejak kursor | Bintik warna yang mengalir dan cepat hilang. Huruf berkedip hanya selama terkena bintik. Tombol Menu tidak ikut berkedip |
| Pindah halaman | Riak piksel dari titik klik, dengan warna dan nama halaman tujuan |
| Penanda gulir | Deret kotak di kanan, pengganti scrollbar. Bisa diklik dan digeser, tersembunyi saat menu terbuka |
| Layar pembuka | Kartu lanyard dicetak lalu ditarik ke atas. Hanya saat pertama membuka Beranda, bisa dilewati dengan klik atau tombol |

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Perkenalan, tombol proyek dan CV, lanyard berfoto yang bisa ditarik dan dibalik, lima bentuk yang jatuh dan bisa dilempar, judul "Web dev & IT" |
| `/projects` | Daftar nama besar dengan satu ilustrasi aktif: Berkah Mulia, GEGARES, Portofolio ini |
| `/projects/[slug]` | Rantai gambar yang berayun, teks berganti saat digulir, proyek berikutnya |
| `/about` | Keahlian, tech stack, tautan ke meja kerja, gelombang piksel, pendidikan, 8 sertifikat dengan preview |
| `/setup` | Meja kerja: gambar meja yang barangnya menyala, dan 15 barang dalam tiga kelompok |
| `/blog`, `/blog/[slug]` | Daftar judul besar, halaman baca dengan daftar isi, ilustrasi, dan artikel berikutnya |
| `/guestbook` | Formulir dengan kartu langsung, dan pesan sebagai kartu yang digantung |
| `/contact` | Email besar, salin email, tautan, ajakan ke buku tamu, dan form pesan yang sudah ada |
| `/stats`, `/links`, `/tools` | Isi dan fungsi tetap. Hanya warna dan font yang ikut baru |
| `/behind-the-scenes` | Isinya menjelaskan fitur desain lama, jadi ditulis ulang sesuai situs baru |

### Detail yang tidak terlihat di mockup

**Proyek**
- Isi studi kasus lengkap dari `projects.ts` tetap ada, diletakkan di bawah rantai gambar.
- "Portofolio ini" ditambahkan ke data proyek dengan slug `portofolio`. Gambarnya di mockup masih menampilkan desain lama, jadi diambil ulang dari situs baru sebelum rilis.
- `gegares.shop` tidak ditautkan karena domainnya tidak bisa dibuka saat dicek 19 Desember 2026.

**Tentang**
- Tech stack berisi Laravel, PHP, MySQL, Tailwind CSS, Blade, Next.js, React, TypeScript, dan Firebase. Daftar 23 teknologi yang lama tidak dipakai.
- Nomor lima sertifikat dibetulkan sesuai yang tercetak: 273573, 359981, 250364, 561586, dan 393074. Angka lama di situs berasal dari alamat PDF.
- Gambar sertifikat disimpan di `public/images/certificates`. WAN, LAN, dan Fundamental Networking memakai panel warna sampai filenya ada.

**Buku tamu**
- Tetap memakai Firestore yang sama. Pesan lama tetap tampil, termasuk yang lebih panjang dari 160 huruf.
- Login Google, hapus pesan sendiri, dan jumlah suka tetap ada. Tanpa login, tamu cukup menulis nama.
- Warna tali disimpan di kolom `avatarBg` yang sudah ada, memakai nilai lama: indigo untuk biru, rose untuk merah, amber untuk kuning, emerald untuk hijau, pink untuk pink. Aturan Firestore tidak perlu diubah.
- Tiga pesan bawaan di kode dihapus. Kalau belum ada pesan, tampilkan ajakan untuk jadi yang pertama.
- **Email tamu tidak disimpan lagi.** Sekarang email dari login Google ikut tersimpan di setiap pesan, padahal aturan Firestore mengizinkan siapa saja membacanya. Pesan baru mengisi kolom itu dengan teks kosong. Email di pesan lama perlu dihapus Rizki lewat Firebase Console.

**Kontak**
- Form tetap mengirim lewat FormSubmit, dengan tampilan input yang sama seperti buku tamu.

## Cara membangun

1. **Rombak bertahap di satu branch (disarankan).** Situs live aman sampai semuanya siap, dan semua halaman konsisten saat rilis. Pengerjaannya paling banyak.
2. **Halaman depan saja dulu.** Lebih cepat rilis, tapi pindah ke halaman lain terasa seperti masuk situs berbeda.
3. **Tulis ulang dari nol.** Paling bebas, tapi berisiko merusak SEO, buku tamu, dan blog yang sudah berjalan.

Pilihan ini belum ditanyakan langsung ke Rizki. Menyetujui rencana ini berarti memilih cara 1.

## Batasan teknis

- Tetap Next.js 15, React 18, Tailwind 3, dan Firebase 12. Tidak ada library animasi baru.
- Setiap animasi besar jadi komponen client sendiri. Hitungan fisika dipisah dari tampilan supaya bisa dites.
- Isi halaman tetap dirender di server supaya terbaca Google. Teks yang dipecah per huruf tetap terbaca utuh oleh pembaca layar.
- Alamat, sitemap, metadata, gambar OG, dan pilihan bahasa tetap bekerja. Tautan biasa tetap berfungsi tanpa animasi.
- `public/images/profile-photo.png` tidak diubah. Foto untuk lanyard disimpan sebagai file baru, dan wajah serta baju tidak diubah.

## Tahapan

1. **Fondasi:** warna, font, header, menu, jejak kursor, transisi, penanda gulir.
2. **Beranda:** lanyard, bentuk jatuh, layar pembuka.
3. **Proyek** dan detailnya.
4. **Tentang, sertifikat, dan meja kerja.**
5. **Tulisan.**
6. **Buku tamu dan kontak.**
7. **Halaman lain:** statistik, links, tools, di balik layar.
8. **Pembersihan dan uji akhir:** hapus komponen lama dan kelas `dark:` di 38 file.

Semua tahap dikerjakan di branch `rombak-desain` dan dicek lewat preview Vercel. `main` baru berubah setelah Rizki menyetujui hasilnya, karena push ke `main` langsung tayang.

## Syarat selesai

- `npm run build` lolos dan semua alamat lama tetap bisa dibuka.
- Tidak ada geser menyamping di lebar 320, 360, 390, 820, 1440, dan 1920 piksel.
- Semua tautan, menu, sertifikat, dan formulir bisa dipakai lewat keyboard.
- Saat `prefers-reduced-motion` aktif, animasi mati dan semua isi tetap bisa dibuka.
- Animasi berhenti saat tidak terlihat atau saat tab tidak aktif.
- Buku tamu, statistik, form kontak, dan gambar OG diuji di preview Vercel. Login Google diuji di localhost, karena alamat preview biasanya belum diizinkan Firebase.
- Preview memakai database yang sama dengan situs asli kalau env-nya sama. Jadi pesan uji dibuat lewat login Google supaya bisa dihapus lagi, lalu dihapus setelah tes.
- Rizki mencoba preview di HP sungguhan sebelum rilis.

## Yang diputuskan pembangun, bukan Rizki

- Tema gelap dihapus.
- "Portofolio ini" jadi proyek ketiga.
- `/stats`, `/links`, `/tools`, dan `/behind-the-scenes` masuk baris "Lainnya".
- Isi `/behind-the-scenes` ditulis ulang.

## Yang masih ditunggu dari Rizki, tidak menghambat pengerjaan

- File sertifikat WAN, LAN, dan Fundamental Networking.
- Tangkapan layar GEGARES tambahan. Sementara memakai gambar dari mockup.
- Nasib domain `gegares.shop`.
