# Rombak Desain Portofolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti seluruh tampilan situs dengan desain lanyard yang sudah disetujui, tanpa memutus alamat, data, dan SEO.

**Architecture:** Kerangka situs (`src/common/components/shell`) memegang header, menu, jejak kursor, transisi, dan penanda gulir. Hitungan animasi ada di `src/motion` sebagai modul TypeScript tanpa React, supaya bisa dites dengan `node --test`. Halaman tetap dirender server, dan bagian interaktifnya jadi komponen client kecil di `src/modules/<halaman>`.

**Tech Stack:** Next.js 15.5, React 18, Tailwind 3, Firebase 12, Canvas 2D, SVG, Web Animations API, CSS Custom Highlight API.

**Spec:** `docs/superpowers/specs/2026-12-19-rombak-desain-design.md`
**Acuan tampilan:** https://claude.ai/artifact/8viCyieQsBPLCqN5Eywo4A versi `1797683276-b5df`

## Global Constraints

- Tidak ada library baru. Next.js 15, React 18, Tailwind 3, Firebase 12.
- Branch `rombak-desain`. Jangan push ke `main`.
- Warna: `#f4f3ee`, `#0f0f11`, `#1236ff`, `#08a5e3`, `#ff4420`, `#ffb60f`, `#05b843`, `#ff9aee`.
- Font: Onest dan Instrument Serif italic. Satu tema terang.
- Jangan memakai karakter em dash di teks situs.
- Teks React tidak boleh diubah lewat DOM. Huruf berkedip memakai `CSS.highlights`; browser yang tidak mendukung tidak berkedip.
- Kelas CSS baru diberi awalan (`sh-`, `hm-`, `pj-`, `ab-`, `st-`, `bl-`, `gb-`, `ct-`) supaya tidak bentrok dengan Tailwind (`grid`, `base`).
- `public/images/profile-photo.png` tidak diubah.
- Saat `prefers-reduced-motion` aktif, animasi mati dan semua isi tetap bisa dibuka.

## Review Focus

1. Klik tautan dengan Ctrl/Cmd, klik tengah, atau `target="_blank"`: buka tab baru, bukan transisi. (Task 1)
2. Klik cepat dua tautan, atau halaman tujuan lambat: layar tidak boleh macet tertutup warna. (Task 1)
3. Tombol Back: kembali ke posisi gulir sebelumnya. (Task 1)
4. Pesan buku tamu lama yang lebih dari 160 huruf atau berisi HTML: tampil utuh sebagai teks. (Task 6)
5. Firebase gagal atau offline: buku tamu dan statistik menampilkan pesan, bukan halaman kosong. (Task 6, 7)

---

### Task 1: Fondasi

**Files:**
- Create: `src/motion/math.ts`, `src/motion/flow.ts`, `src/motion/shuffle.ts`, `src/motion/wipe.ts`, `src/motion/flicker.ts`, `src/motion/trail.ts`
- Create: `src/common/constant/nav.ts`, `src/app/shell.css`
- Create: `src/common/components/shell/{Shell,Header,Logo,Menu,Trail,PageTransition,ScrollMarker,Split}.tsx`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.js`, `tsconfig.json`, `package.json`
- Test: `src/motion/motion.test.ts`, `src/common/constant/nav.test.ts`

**Interfaces (Produces):**
- `PAL: readonly string[]`, `hash(a, b): number`, `clamp(v, a?, b?)`, `smooth(v)`, `fitCanvas(c): {x, w, h}`
- `createFlow(): Flow` dengan `resize(cols, rows)`, `stamp(cx, cy, rad, pow, vx, vy)`, `step(dt)`, `at(i, j)`, `live`
- `nextOrder(prev: number[], rnd?): number[]`, paling sedikit tiga bentuk pindah
- `wipeClock(elapsed, ready): number`, menahan waktu di 780 ms sampai halaman tujuan siap
- `trail.stamp(x, y, rad, pow, vx, vy)` dan `trail.streak(x0, y0, x1, y1, rad, pow, vx, vy)` dalam piksel layar
- `pageInfo(pathname): {key, title: [id, en], no, bg, fg, parent}`
- `<Split text={string} accent? />` untuk teks yang naik per kata

- [x] Tulis tes: `hash` selalu 0 sampai 1 dan tetap untuk input sama; `nextOrder` memindahkan minimal 3 dari 4 dalam 200 percobaan; aliran padam kurang dari 2 detik setelah cap terakhir; `wipeClock(5000, false) === 780`; `pageInfo('/projects/gegares').parent === '/projects'`; alamat tidak dikenal tidak error.
- [x] Jalankan `npm test`, pastikan gagal.
- [x] Bangun modul dan kerangkanya, pindahkan perilaku dari mockup.
- [x] `npm test`, `npx tsc --noEmit`, dan `npm run build` lolos.
- [x] Tes browser: semua alamat terbuka, menu, transisi, Ctrl+klik, klik ganda cepat, Back, 320 sampai 1920 px, reduced motion.
- [x] Commit `feat: add redesigned site shell`.

### Task 2: Beranda

**Files:** Create `src/motion/lanyard.ts`, `src/motion/toys.ts`, `src/modules/home/{Home,Lanyard,Toys,Intro}.tsx`, `src/app/home.css`, `public/images/rizki-card.webp`. Modify `src/app/page.tsx`. Test `src/motion/physics.test.ts`.

**Interfaces:** Consumes `trail`, `Split`. Produces `createLanyard(opts)` dan `createToys(opts)`, keduanya punya `step(dt)` dan tidak menyentuh DOM.

- [x] Tes: tali diam dalam 6 detik; lima bentuk tidur dalam 10 detik, tidak menembus lantai, dan bentuk yang ditarik mengikuti titik pegang kurang dari 2 px.
- [x] Bangun, lalu tes browser: tarik, balik, lempar, tombol Escape, kartu tidak menutupi huruf besar, layar pembuka hanya sekali per sesi dan bisa dilewati.
- [x] Commit `feat: rebuild home with lanyard and falling shapes`.

### Task 3: Proyek

**Files:** Modify `src/common/constant/projects.ts`, `src/app/projects/**`. Create `src/modules/projects/{ProjectList,ProjectStory,illustrations}.tsx`, gambar proyek di `public/images/projects`.

- [x] Tambah proyek `portofolio`, teks singkat tiga bagian per proyek, ID dan EN.
- [x] Daftar proyek, rantai gambar, lalu studi kasus lengkap di bawahnya. `gegares.shop` tidak ditautkan.
- [x] Tes: tiga alamat proyek 200 dan ada di sitemap; teks studi kasus lama masih ada di HTML.
- [x] Commit `feat: rebuild project pages`.

### Task 4: Tentang, sertifikat, meja kerja

**Files:** Modify `src/common/constant/experience.ts`, `src/app/about/page.tsx`, `src/app/setup/page.tsx`. Create `src/modules/about/{Skills,TechStack,Wave,Certificates}.tsx`, `src/modules/setup/Desk.tsx`, `src/common/constant/{tech,setup}.ts`, `public/images/certificates/*.webp`.

- [x] Nomor sertifikat: 273573, 359981, 250364, 561586, 393074, 949696, 519006, 661257.
- [x] Tes: setiap teknologi menunjuk proyek yang ada; setiap gambar sertifikat ada di `public`.
- [x] Tes browser: dialog sertifikat (panah, Escape, klik luar, fokus kembali), meja dua arah.
- [x] Commit `feat: rebuild about and setup pages`.

### Task 5: Tulisan

**Files:** Modify `src/app/blog/**`. Create `src/modules/blog/{PostList,Reader,illustrations}.tsx`.

- [ ] Daftar isi, garis kemajuan, salin kode, artikel berikutnya. Gambar OG tetap.
- [ ] Artikel baru tanpa ilustrasi tetap tampil dengan ilustrasi bawaan.
- [ ] Commit `feat: rebuild blog pages`.

### Task 6: Buku tamu dan kontak

**Files:** Modify `src/app/guestbook/page.tsx`, `src/app/contact/page.tsx`, `src/modules/contact/components/ContactForm.tsx`. Create `src/common/constant/guestbook.ts`, `src/modules/guestbook/{Guestbook,GuestCard}.tsx`. Test `src/common/constant/guestbook.test.ts`.

**Interfaces:** `strapToField(i: 0|1|2|3|4): string`, `fieldToStrap(v: string): number`.

- [ ] Tes: biru, merah, kuning, hijau, pink menjadi `bg-indigo-500`, `bg-rose-500`, `bg-amber-500`, `bg-emerald-500`, `bg-pink-500`; nilai lama `bg-purple-500`, `bg-cyan-500`, dan nilai asing tetap dapat warna.
- [ ] Email selalu dikirim sebagai `''`. Tiga pesan bawaan dihapus. Login, hapus, dan suka tetap ada.
- [ ] Pesan error ramah saat Firestore gagal.
- [ ] Commit `feat: rebuild guestbook and contact, stop storing guest emails`.

### Task 7: Halaman lain

**Files:** Modify `src/app/{stats,links,tools,behind-the-scenes}/page.tsx`, `src/app/{loading,not-found}.tsx`, `src/app/opengraph-image.tsx`.

- [ ] Warna dan font baru, fungsi sama. Isi `behind-the-scenes` ditulis ulang sesuai situs baru.
- [ ] Commit `feat: restyle remaining pages`.

### Task 8: Pembersihan dan uji akhir

- [ ] Hapus sidebar, layout lama, ThemeContext, Brakle, modul yang tidak dipakai, dan semua kelas `dark:`. `grep -rn "dark:" src` kosong.
- [ ] Ambil ulang gambar "Portofolio ini" dari situs baru.
- [ ] Jalankan seluruh syarat selesai di spec, lalu satu tinjauan akhir seluruh branch.
- [ ] Push branch dan buat preview hanya setelah Rizki setuju.
