/* =============================================================================
 * JATI INDAH PURWOREJO — KONFIGURASI BISNIS TERPUSAT
 * -----------------------------------------------------------------------------
 * Ubah SEMUA data bisnis di file ini saja (nama, WhatsApp, Instagram, Maps,
 * alamat, paket, harga, fasilitas, galeri). Tidak perlu menyentuh file lain.
 * Setelah mengubah file ini, cukup commit & push ke GitHub — situs diperbarui.
 * ========================================================================== */

window.JI_CONFIG = {
  /* --- Identitas bisnis -------------------------------------------------- */
  business: {
    name: "Jati Indah Purworejo",
    shortName: "Jati Indah",
    tagline: "Gedung Pertemuan · Purworejo",
    address:
      "Jl. Raya Purworejo - Kutoarjo No. KM. 6, Pitaran Lor, Candisari, Kec. Banyuurip, Kabupaten Purworejo, Jawa Tengah 54171",
    phoneDisplay: "0813-2723-1457",
    phoneIntl: "+6281327231457",
    phoneTel: "tel:+6281327231457",
    whatsappNumber: "6281327231457", // format internasional tanpa "+" / spasi
    whatsappUrl: "https://wa.me/6281327231457",
    instagramHandle: "@jatiindah.id",
    instagramUrl: "https://www.instagram.com/jatiindah.id/",
    mapsUrl: "https://maps.app.goo.gl/FKuhNYnN1dDpHDfH6", // link resmi (tombol arah)
    // Query embed memakai nama + alamat resmi yang sama (bukan koordinat karangan).
    mapsEmbedQuery:
      "Jati Indah Purworejo, Jl. Raya Purworejo - Kutoarjo KM 6, Candisari, Banyuurip, Purworejo, Jawa Tengah 54171",
    hours: "Buka 24 jam",
  },

  /* --- Paket sewa (harga & fasilitas TIDAK boleh dikarang) ---------------- */
  packages: [
    {
      id: "lengkap",
      name: "Paket Lengkap",
      price: 9000000,
      badge: "PAKET LENGKAP",
      featured: true,
      facilities: [
        "Gedung Pertemuan Lengkap",
        "3 Kamar Tidur dengan Fasilitas AC",
        "Keamanan Hansip dan Polisi",
        "Petugas Parkir",
        "Mushola",
        "12 Toilet",
      ],
    },
    {
      id: "gedung",
      name: "Paket Gedung Pertemuan",
      price: 8000000,
      badge: "",
      featured: false,
      facilities: [
        "Gedung Pertemuan Lengkap",
        "3 Kamar Tidur dengan Fasilitas AC",
        "Mushola",
        "12 Toilet",
      ],
    },
    {
      id: "joglo-plus",
      name: "Paket Area Bawah Joglo",
      price: 5000000,
      badge: "",
      featured: false,
      facilities: [
        "Gedung Bawah Depan Joglo",
        "Petugas Parkir",
        "Keamanan Hansip dan Polisi",
        "Mushola",
        "12 Toilet",
      ],
    },
    {
      id: "joglo",
      name: "Paket Area Bawah Joglo",
      price: 4000000,
      badge: "",
      featured: false,
      facilities: ["Gedung Bawah Depan Joglo", "Mushola", "12 Toilet"],
    },
  ],

  /* --- Fasilitas pendukung (ikon = nama simbol Lucide di sprite) ---------- */
  facilities: [
    { icon: "building-2", title: "Gedung Pertemuan", desc: "Area utama untuk berbagai acara dan pertemuan." },
    { icon: "bed-double", title: "Kamar Tidur dengan AC", desc: "Kamar ber-AC tersedia pada paket tertentu." },
    { icon: "moon-star", title: "Mushola", desc: "Ruang ibadah yang nyaman di area gedung." },
    { icon: "toilet", title: "Dua Belas Toilet", desc: "Fasilitas sanitasi yang memadai untuk tamu." },
    { icon: "shield-check", title: "Keamanan Hansip dan Polisi", desc: "Petugas keamanan sesuai pilihan paket." },
    { icon: "circle-parking", title: "Petugas Parkir", desc: "Pengaturan parkir sesuai pilihan paket." },
  ],

  /* --- Galeri --------------------------------------------------------------
   * Foto asli Jati Indah ada di assets/img/. Untuk menambah / mengganti foto,
   * cukup salin file ke assets/img/ lalu edit baris di bawah ini.
   *   span: "wide" (lebar 4x2) | "tall" (tinggi 2x3) | "big" (3x3) | "" (2x2)
   *   placeholder: true  -> tampil label "Ilustrasi" (untuk foto sementara)
   * Urutan di bawah disusun agar grid terisi rapat tanpa celah.
   * ------------------------------------------------------------------------ */
  gallery: [
    // Blok 1 (2 baris): lebar + kotak
    { src: "assets/img/hero.jpg",     category: "Gedung Pertemuan", title: "Tampak Depan Gedung", alt: "Tampak depan gedung pertemuan Jati Indah dengan atap joglo, tangga merah, dan taman hijau", span: "wide" },
    { src: "assets/img/gedung.jpg",   category: "Gedung Pertemuan", title: "Atap Joglo",          alt: "Atap joglo gedung Jati Indah dilihat dari bawah dengan langit cerah", span: "" },
    // Blok 2 (3 baris): tiga foto tinggi
    { src: "assets/img/joglo.jpg",    category: "Area Depan Joglo", title: "Selasar Joglo",       alt: "Selasar beratap joglo dengan tiang kayu dan lantai keramik", span: "tall" },
    { src: "assets/img/selasar-2.jpg",category: "Area Depan Joglo", title: "Lorong Joglo",        alt: "Lorong panjang beratap kayu dengan tiang putih dan kayu jati", span: "tall" },
    { src: "assets/img/pintu-ukir.jpg", category: "Interior Gedung", title: "Gerbang Ukir",       alt: "Pintu kayu berukir bergaya Jawa dengan lorong di baliknya", span: "tall" },
    // Blok 3 (2 baris): lebar + kotak
    { src: "assets/img/interior.jpg", category: "Interior Gedung",  title: "Aula Dalam",          alt: "Aula gedung dengan lantai keramik luas dan lengkung berwarna oranye", span: "wide" },
    { src: "assets/img/taman-air-mancur.jpg", category: "Area Pendukung", title: "Taman & Air Mancur", alt: "Halaman taman dengan air mancur dan bangunan beratap genteng", span: "" },
    // Blok 4 (3 baris): tiga foto tinggi
    { src: "assets/img/gazebo-1.jpg", category: "Area Pendukung",  title: "Gazebo Taman",        alt: "Gazebo bertiang warna-warni di antara tanaman taman", span: "tall" },
    { src: "assets/img/gazebo-2.jpg", category: "Area Pendukung",  title: "Gazebo Beratap Susun", alt: "Gazebo beratap susun dengan langit biru di belakangnya", span: "tall" },
    { src: "assets/img/gazebo-3.jpg", category: "Area Pendukung",  title: "Sudut Taman",         alt: "Gazebo beratap genteng yang dikelilingi taman", span: "tall" },
    // Blok 5 (2 baris): lebar + kotak
    { src: "assets/img/aula-2.jpg",   category: "Interior Gedung",  title: "Aula Utama",          alt: "Aula luas dengan kipas angin dan jendela yang menghadap taman", span: "wide" },
    { src: "assets/img/wastafel-1.jpg", category: "Area Pendukung", title: "Area Wastafel",       alt: "Deretan wastafel berlapis keramik di area terbuka beratap kayu", span: "" },
    // Blok 6 (2 baris): lebar + kotak
    { src: "assets/img/band.jpg",     category: "Area Pendukung",  title: "Pendopo Hijau",       alt: "Pendopo terbuka dengan tiang hijau dan langit biru", span: "wide" },
    { src: "assets/img/wastafel-2.jpg", category: "Area Pendukung", title: "Wastafel & Taman",    alt: "Area wastafel dengan tanaman hijau di sekitarnya", span: "" },
  ],

  /* --- Gambar utama (ganti path / alt kapan saja) ------------------------- */
  images: {
    hero: "assets/img/hero.jpg",
    about: "assets/img/gedung.jpg",
    aboutSecondary: "assets/img/joglo.jpg",
    band: "assets/img/band.jpg",
  },
  imageAlt: {
    hero: "Tampak depan gedung pertemuan Jati Indah dengan atap joglo, tangga merah, dan taman hijau",
    about: "Atap joglo gedung Jati Indah dilihat dari bawah dengan langit cerah",
    aboutSecondary: "Selasar beratap joglo dengan tiang kayu dan lantai keramik",
    band: "Pendopo terbuka dengan tiang hijau dan langit biru di Jati Indah",
  },

  /* --- Formulir pemesanan ------------------------------------------------- */
  eventTypes: ["Pernikahan", "Pertemuan", "Acara Keluarga", "Acara Komunitas", "Lainnya"],

  /* --- Animasi ------------------------------------------------------------ */
  motion: {
    loaderDuration: 1.15,   // detik (minimum), loader menunggu foto hero selesai dimuat
    parallax: true,         // parallax foto saat scroll
    tilt: true,             // kartu paket miring mengikuti kursor (desktop)
    pageTransition: true,   // tirai transisi saat pindah section yang jauh
    reducedMotion: "auto",  // "auto" mengikuti prefers-reduced-motion
  },
};
