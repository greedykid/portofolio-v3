export interface ProjectCaseStudy {
  overview: string;
  background: string;
  role: string;
  category: string;
  timeline: string;
  deliverables: string[];
  architecture: {
    title: string;
    description: string;
    points: string[];
  }[];
  features: {
    title: string;
    description: string;
  }[];
  systemDesign: string[];
  learnings: string[];
}

type Pair = readonly [id: string, en: string];

export interface ProjectCard {
  name: Pair;
  /** bentuk logo yang dipakai sebagai penanda */
  mark: 's0' | 's1' | 's2' | 's3' | 's4';
  color: string;
  kind: Pair;
  role: Pair;
  type: Pair;
  year: string;
  stack: string;
  /** gambar rantai, berurutan. 'erd' digambar langsung sebagai SVG */
  images: ({ src: string; w: number; h: number } | 'erd')[];
  /** ini apa, kenapa dibuat, bagian saya */
  story: readonly [Pair, Pair, Pair];
}

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  image: string;
  stacks: string[];
  isFeatured: boolean;
  categoryType: 'web' | 'it-support' | 'ecommerce';
  impactHighlights: string[];
  demoUrl?: string;
  githubUrl?: string;
  detail: string;
  accentColor?: string;
  card: ProjectCard;
  caseStudy: ProjectCaseStudy;
}

export const PROJECTS: Project[] = [
  {
    id: 'berkah-mulia',
    title: 'Website Katalog Digital "Berkah Mulia"',
    subtitle: 'Platform Katalog Digital Aktif Produk Pakaian Bayi & Anak',
    description:
      'Website katalog digital aktif (bmberkahmulia.com) untuk produk pakaian bayi dan anak berbasis framework Laravel dan database MySQL dengan klasifikasi kategori bertingkat.',
    image: '/images/berkahmulia-live.png',
    stacks: ['Laravel', 'MySQL', 'Tailwind CSS', 'Blade'],
    isFeatured: true,
    categoryType: 'web',
    impactHighlights: ['Live Production', 'Katalog Bertingkat', '100% Responsif Mobile'],
    demoUrl: 'https://bmberkahmulia.com',
    githubUrl: 'https://github.com/greedykid/berkahmulia',
    detail:
      'Berkah Mulia adalah website katalog digital aktif yang dapat diakses publik pada domain bmberkahmulia.com.\n\nFitur & Arsitektur:\n- Merancang, membangun, dan mendeploy website katalog digital aktif untuk produk pakaian bayi dan anak berbasis framework Laravel dan database MySQL.\n- Menyusun perancangan kebutuhan sistem dan mengimplementasikan arsitektur navigasi katalog dengan klasifikasi kategori produk bertingkat.\n- Mengoptimalkan performa kecepatan loading halaman, efisiensi aset, dan responsivitas tampilan antarmuka (UI/UX) pada berbagai perangkat.\n- Manajemen repositori dan version control di GitHub (github.com/greedykid/berkahmulia).',
    accentColor: '#10b981',
    card: {
      name: ['Berkah Mulia', 'Berkah Mulia'],
      mark: 's4',
      color: '#ff9aee',
      kind: ['katalog pakaian anak', 'children’s clothing catalogue'],
      role: ['Pengembang web', 'Web developer'],
      type: ['Katalog online', 'Online catalogue'],
      year: '2026',
      stack: 'Laravel, MySQL, Tailwind CSS',
      images: [
        { src: '/images/projects/berkah-mulia-1.jpg', w: 1280, h: 800 },
        { src: '/images/projects/berkah-mulia-2.jpg', w: 1280, h: 800 },
        { src: '/images/projects/berkah-mulia-3.jpg', w: 1280, h: 800 },
      ],
      story: [
        ['Katalog online toko pakaian bayi dan anak. Cari bajunya, cocok, lalu langsung hubungi tokonya.', 'An online catalogue for a baby and children’s clothing shop. Find something you like, then contact the shop directly.'],
        ['Pilihan ukuran, warna, dan modelnya ratusan, tapi tercecer di media sosial. Toko ini butuh satu etalase rapi yang buka terus.', 'There were hundreds of sizes, colours and styles, all scattered across social media. The shop needed one tidy window that never closes.'],
        ['Saya susun database dan kategorinya, bangun websitenya pakai Laravel, lalu urus domainnya sampai bisa dibuka semua orang.', 'I laid out the database and categories, built the website with Laravel, then sorted the domain until anyone could open it.'],
      ],
    },
    caseStudy: {
      overview:
        'Berkah Mulia (bmberkahmulia.com) adalah platform katalog digital aktif untuk memamerkan dan mengorganisir ratusan varian produk pakaian bayi dan anak. Dibangun dengan fokus pada kecepatan loading, klasifikasi kategori bertingkat yang rapi, dan kemudahan calon pembeli dalam menjelajah produk sebelum bertransaksi.',
      background:
        'Toko konvensional pakaian anak menghadapi tantangan saat menyajikan ratusan variasi ukuran, warna, dan jenis pakaian melalui media sosial yang tercecer. Website katalog digital ini hadir sebagai pusat etalase resmi yang terstruktur, rapi, dan dapat diakses publik kapan saja dengan performa loading cepat.',
      role: 'Web Developer & System Designer',
      category: 'Digital Product Catalog',
      timeline: 'Jun 2026 sampai sekarang (Production Live)',
      deliverables: [
        'Website Katalog Digital Aktif di Domain bmberkahmulia.com',
        'Arsitektur Navigasi & Klasifikasi Produk Bertingkat',
        'Optimasi Aset Gambar & Performa Kecepatan Akses',
        'Repositori GitHub Version Control (github.com/greedykid/berkahmulia)',
      ],
      architecture: [
        {
          title: 'Arsitektur Katalog & Routing Efisien dengan Laravel',
          description:
            'Menggunakan Laravel untuk routing yang bersih (clean URLs/SEO-friendly), rendering server-side yang cepat dengan Blade, dan pengelolaan controller terstruktur.',
          points: [
            'Struktur pengkategorian bertingkat (Kategori Utama & Sub-Kategori Produk).',
            'Manajemen aset statis teroptimasi untuk memastikan waktu muat halaman di bawah 1 detik.',
            'Integrasi database MySQL untuk kueri inventaris produk yang ringan.',
          ],
        },
        {
          title: 'Performa Visual & UI/UX Responsif',
          description:
            'Antarmuka dirancang dengan pendekatan Mobile-First menggunakan Tailwind CSS untuk memastikan tampilan katalog rapi di semua resolusi layar.',
          points: [
            'Pemuatan gambar lazy loading untuk menghemat bandwidth pengguna seluler.',
            'Desain kartu produk yang bersih, menampilkan foto produk resolusi tinggi dan label ukuran jelas.',
            'Tautan langsung ke saluran pemesanan resmi untuk mempermudah konversi pelanggan.',
          ],
        },
      ],
      features: [
        {
          title: 'Klasifikasi Kategori Produk Bertingkat',
          description:
            'Pengelompokan pakaian berdasarkan usia bayi/anak, jenis kelamin, dan kategori busana untuk navigasi yang teratur.',
        },
        {
          title: 'Galeri Foto Produk Interaktif',
          description:
            'Pratinjau visual detail pakaian dengan tampilan sudut beragam dan informasi spesifikasi bahan.',
        },
        {
          title: 'Navigasi Cepat & Pencarian Produk',
          description:
            'Pencarian produk instan yang memungkinkan calon pembeli menemukan model busana yang diinginkan secara cepat.',
        },
        {
          title: 'Integrasi Saluran Kontak Langsung',
          description:
            'Akses langsung dari halaman produk menuju saluran komunikasi resmi untuk kemudahan konfirmasi ketersediaan stok.',
        },
      ],
      systemDesign: [
        'Analisis Kebutuhan Sistem: Mengidentifikasi alur calon pembeli dari penjelajahan katalog hingga interaksi kontak.',
        'Hierarki Navigasi Informasi: Merancang struktur sitemap dan taksonomi kategori produk.',
        'Skema Relasi Database: Pemodelan data produk, relasi kategori bertingkat, dan atribut varian pakaian.',
      ],
      learnings: [
        'Menerapkan praktik terbaik optimasi performa web katalog dengan banyak aset gambar visual.',
        'Meningkatkan keahlian dalam perancangan hierarki informasi dan navigasi e-catalog bertingkat.',
        'Pengalaman langsung dalam konfigurasi domain, deployment produksi aktif, dan pemeliharaan website berbasis Laravel.',
      ],
    },
  },
  {
    id: 'gegares',
    title: 'Platform E-Commerce "GEGARES"',
    subtitle: 'Aplikasi E-Commerce Kuliner Tradisional & Luaran Penulisan Ilmiah',
    description:
      'Aplikasi e-commerce fungsional produk kuliner tradisional dengan katalog interaktif, keranjang belanja, checkout, dan manajemen inventaris sebagai luaran resmi Penulisan Ilmiah Universitas Gunadarma.',
    image: '/images/gegares-live.png',
    stacks: ['Laravel 12', 'MySQL', 'Tailwind CSS', 'PHP', 'Blade'],
    isFeatured: true,
    categoryType: 'ecommerce',
    impactHighlights: ['Full-Stack Laravel 12', 'Optimasi Query MySQL', 'Dokumentasi UML/ERD'],
    detail:
      'GEGARES adalah platform e-commerce yang dibangun penuh sebagai implementasi dan luaran resmi proyek Penulisan Ilmiah tingkat sarjana di Universitas Gunadarma.\n\nFitur & Arsitektur:\n- Mengembangkan arsitektur backend MVC menggunakan framework Laravel dan perancangan skema database relasional MySQL.\n- Optimasi query data transaksi dan inventaris produk.\n- Antarmuka modern, interaktif, dan responsif dengan Tailwind CSS.\n- Dokumentasi perancangan sistem komprehensif meliputi Use Case Diagram, Activity Diagram, Sequence Diagram, dan Entity Relationship Diagram (ERD).',
    accentColor: '#6366f1',
    card: {
      name: ['GEGARES', 'GEGARES'],
      mark: 's2',
      color: '#ffb60f',
      kind: ['toko jajanan tradisional', 'traditional snack shop'],
      role: ['Fullstack & analis sistem', 'Full-stack & systems analyst'],
      type: ['Toko online', 'Online shop'],
      year: '2025 / 2026',
      stack: 'Laravel 12, MySQL, Tailwind CSS',
      images: [
        { src: '/images/projects/gegares-1.jpg', w: 1024, h: 531 },
        { src: '/images/projects/gegares-2.jpg', w: 620, h: 400 },
        'erd',
        { src: '/images/projects/gegares-3.jpg', w: 620, h: 260 },
      ],
      story: [
        ['Toko online jajanan tradisional. Pembeli tinggal pilih dan checkout, penjual tinggal pantau stoknya.', 'An online shop for traditional snacks. Buyers just pick and check out, sellers just keep an eye on the stock.'],
        ['Banyak usaha kuliner masih mencatat pesanan dengan tangan, jadi gampang salah hitung. Masalah itu saya angkat jadi Penulisan Ilmiah di Universitas Gunadarma.', 'Many food businesses still write orders by hand, and mistakes slip in easily. I made that problem the subject of my undergraduate paper at Universitas Gunadarma.'],
        ['Saya bangun katalog, keranjang, checkout, dan panel adminnya. Sebelum itu semuanya saya gambar dulu lewat ERD dan diagram UML.', 'I built the catalogue, cart, checkout and admin panel. Before that, I drew it all out with ERD and UML diagrams.'],
      ],
    },
    caseStudy: {
      overview:
        'GEGARES adalah platform e-commerce kuliner modern yang dibangun dari tahap perancangan arsitektur hingga deployment produksi. Proyek ini memfasilitasi transaksi jual-beli kuliner secara efisien dengan alur belanja yang intuitif, pencatatan transaksi otomatis, dan manajemen inventaris real-time bagi pengelola.',
      background:
        'Banyak pelaku usaha kuliner lokal masih mengandalkan pencatatan manual dan pemesanan via pesan singkat yang rawan kesalahan data dan pencatatan stok. GEGARES dirancang sebagai solusi digital terintegrasi untuk mendigitalkan katalog menu, memvalidasi pesanan otomatis, dan memberikan pengalaman berbelanja modern bagi konsumen.',
      role: 'Fullstack Web Developer & System Analyst',
      category: 'E-Commerce Platform',
      timeline: 'Sep 2025 sampai Feb 2026 (Penulisan Ilmiah Universitas Gunadarma)',
      deliverables: [
        'Web Application E-Commerce Fungsional',
        'Skema Database Relasional MySQL & Optimasi Query',
        'Dokumentasi Rekayasa Perangkat Lunak (ERD, UML, Use Case)',
        'Antarmuka Responsif (Mobile, Tablet, Desktop) dengan Tailwind CSS',
      ],
      architecture: [
        {
          title: 'Backend Arsitektur MVC & Framework Laravel 12',
          description:
            'Mengimplementasikan pola Model-View-Controller untuk memisahkan logika bisnis, perutean dinamis, dan representasi data secara modular dan aman.',
          points: [
            'Routing RESTful dan middleware validasi keamanan form (CSRF, sanitasi input).',
            'Eloquent ORM untuk relasi data transaksi, item pesanan, dan kategori produk.',
            'Struktur kode terstandarisasi untuk memudahkan pemeliharaan jangka panjang.',
          ],
        },
        {
          title: 'Perancangan Database Relasional MySQL',
          description:
            'Merancang struktur database yang ternormalisasi (3NF) untuk menjamin integritas relasi antar tabel transaksi, detail pesanan, dan stok barang.',
          points: [
            'Pengindeksan kolom kunci untuk mempercepat query pencarian produk dan riwayat transaksi.',
            'Foreign key constraints dan foreign cascade untuk konsistensi data.',
            'Optimasi query agregat untuk pembuatan laporan penjualan.',
          ],
        },
      ],
      features: [
        {
          title: 'Katalog Produk & Penyaringan Kategori Dinamis',
          description:
            'Menampilkan menu kuliner dengan detail foto, deskripsi porsi, harga, dan filter kategori cepat tanpa lag.',
        },
        {
          title: 'Keranjang Belanja & Alur Checkout Intuitif',
          description:
            'Sistem keranjang belanja dinamis yang menghitung subtotal, estimasi pengiriman, dan ringkasan pesanan secara real-time.',
        },
        {
          title: 'Manajemen Inventaris & Dashboard Admin',
          description:
            'Panel administrasi untuk mengelola status ketersediaan menu, memperbarui harga, memproses pesanan masuk, dan mengunduh rekap transaksi.',
        },
        {
          title: 'Desain Antarmuka Mobile-First & Responsif',
          description:
            'Tata letak visual yang dioptimalkan menggunakan Tailwind CSS sehingga nyaman diakses dari smartphone maupun layar monitor lebar.',
        },
      ],
      systemDesign: [
        'Use Case Diagram: Memetakan peran interaksi antara Pelanggan (Customer) dan Pengelola (Admin).',
        'Activity Diagram: Memodelkan alur bisnis mulai dari pemilihan menu, pengisian keranjang, hingga konfirmasi pembayaran.',
        'Sequence Diagram: Menggambarkan urutan pertukaran pesan antar objek pengendali, database, dan antarmuka.',
        'Entity Relationship Diagram (ERD): Diagram relasi entitas tabel Users, Products, Categories, Orders, dan Order_Items.',
      ],
      learnings: [
        'Memperdalam pemahaman perancangan sistem informasi berskala penuh dari tahap analisis kebutuhan hingga deployment.',
        'Menguasai optimasi query relasional MySQL dan penanganan transaksi database simultan.',
        'Meningkatkan efisiensi arsitektur MVC Laravel dan pembuatan antarmuka modern yang cepat dan aksesibel.',
      ],
    },
  },
  {
    id: 'portofolio',
    title: 'Website Portofolio Rizki Arbiansyah',
    subtitle: 'Website pribadi berisi proyek, tulisan, dan buku tamu',
    description:
      'Website pribadi yang dibangun dengan Next.js dan TypeScript. Berisi studi kasus proyek, blog dari Markdown, sertifikat, dan buku tamu yang tersambung ke Firestore, dalam bahasa Indonesia dan Inggris.',
    image: '/images/projects/portofolio-1.jpg',
    stacks: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Firebase'],
    isFeatured: true,
    categoryType: 'web',
    impactHighlights: ['Dua bahasa', 'Blog dari Markdown', 'Buku tamu Firestore'],
    demoUrl: 'https://rizkiarbiansyah.vercel.app',
    detail: 'Website portofolio pribadi yang dibangun dengan Next.js App Router, TypeScript, Tailwind CSS, dan Firebase.',
    accentColor: '#1236ff',
    card: {
      name: ['Portofolio ini', 'This portfolio'],
      mark: 's0',
      color: '#1236ff',
      kind: ['website pribadi', 'personal site'],
      role: ['Pengembang web', 'Web developer'],
      type: ['Website pribadi', 'Personal site'],
      year: '2026',
      stack: 'Next.js, TypeScript, Tailwind CSS, Firebase',
      images: [
        { src: '/images/projects/portofolio-1.jpg', w: 1280, h: 800 },
        { src: '/images/projects/portofolio-2.jpg', w: 1280, h: 800 },
        { src: '/images/projects/portofolio-3.jpg', w: 1280, h: 800 },
        { src: '/images/projects/portofolio-4.jpg', w: 1280, h: 800 },
      ],
      story: [
        ['Website yang sedang kamu buka. Isinya proyek, tulisan, dan buku tamu, dalam dua bahasa.', 'The website you’re looking at. It holds my projects, writing and a guestbook, in two languages.'],
        ['Proyek, sertifikat, dan catatan belajar saya butuh satu rumah. Jadi saya bikin sendiri.', 'My projects, certificates and study notes needed one home. So I built it myself.'],
        ['Blognya saya tulis di Markdown. Buku tamu dan jumlah kunjungan disimpan di Firestore, dan setiap perubahan langsung tayang lewat Vercel.', 'I write the blog in Markdown. The guestbook and visit counts live in Firestore, and every change goes live through Vercel.'],
      ],
    },
    caseStudy: {
      overview:
        'Website ini adalah rumah untuk proyek, sertifikat, dan catatan belajar saya. Isinya dirender lebih dulu di server supaya cepat dibuka dan mudah dibaca mesin pencari, lalu bagian yang bisa dimainkan menyusul di browser.',
      background:
        'Proyek, sertifikat, dan tulisan saya sebelumnya tersebar di beberapa tempat. Saya butuh satu alamat yang bisa dikirim ke siapa saja, sekaligus tempat untuk mencoba hal baru di luar Laravel.',
      role: 'Web Developer',
      category: 'Website pribadi',
      timeline: '2026 sampai sekarang',
      deliverables: [
        'Website dua bahasa dengan Next.js App Router dan TypeScript',
        'Blog yang ditulis di Markdown, lengkap dengan gambar pratinjau tiap artikel',
        'Buku tamu dan statistik kunjungan yang tersimpan di Firestore',
        'Deployment otomatis lewat Vercel',
      ],
      architecture: [
        {
          title: 'Halaman yang dirender di server',
          description: 'Isi setiap halaman sudah ada di HTML sejak awal. JavaScript hanya menambahkan interaksi.',
          points: [
            'Halaman proyek dan tulisan dibuat saat build dari satu sumber data.',
            'Sitemap, metadata, dan gambar pratinjau dibuat otomatis.',
            'Tautan tetap berfungsi walaupun animasinya dimatikan.',
          ],
        },
        {
          title: 'Animasi yang ditulis sendiri',
          description:
            'Tali lanyard, bentuk yang jatuh, jejak kursor, dan transisi halaman dihitung sendiri tanpa library animasi.',
          points: [
            'Hitungan fisika dipisah dari tampilannya supaya bisa diuji otomatis.',
            'Jejak kursor dan bentuk yang jatuh berhenti dihitung begitu diam, supaya hemat baterai.',
            'Semua animasi mati kalau perangkat meminta gerak dikurangi.',
          ],
        },
      ],
      features: [
        { title: 'Dua bahasa', description: 'Bahasa Indonesia dan Inggris bisa diganti kapan saja lewat menu, dan pilihannya diingat.' },
        { title: 'Buku tamu', description: 'Tamu bisa menggantung kartu nama dengan warna tali pilihannya, lalu menyukai pesan tamu lain.' },
        { title: 'Blog', description: 'Artikel punya daftar isi, kode yang bisa disalin, dan penanda kemajuan membaca.' },
        { title: 'Statistik kunjungan', description: 'Jumlah kunjungan dicatat per hari tanpa menyimpan data pribadi pengunjung.' },
      ],
      systemDesign: [
        'Data proyek disimpan di satu berkas TypeScript, jadi daftar, halaman detail, dan sitemap selalu sama.',
        'Buku tamu dan statistik memakai aturan Firestore yang membatasi siapa boleh menulis dan menghapus.',
        'Setiap perubahan dicoba dulu di alamat pratinjau sebelum tayang.',
      ],
      learnings: [
        'Memindahkan kebiasaan dari Laravel ke React dan Next.js.',
        'Membuat animasi yang tetap ringan di HP dan bisa dimatikan.',
        'Menguji perilaku halaman langsung di browser, bukan hanya di kode.',
      ],
    },
  },
];
