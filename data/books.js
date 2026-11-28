/* =====================================================================
   BukuKita - DATA BUKU
   ---------------------------------------------------------------------
   Di file inilah kamu mengisi / menambah buku. Cukup salin satu blok
   { ... } lalu ubah isinya. Tanda koma di antara blok jangan lupa.

   Field:
     id        : kode unik, huruf kecil & tanda strip (contoh: 'laut-bercerita')
     title     : judul buku
     author    : penulis
     genre     : slug genre (lihat daftar GENRES di bawah)
     price     : harga normal (angka, tanpa titik)
     discount  : diskon dalam persen (0 jika tidak ada)
     stock     : jumlah stok
     year      : tahun terbit
     featured  : true -> tampil di "Rekomendasi Buku" beranda
     desc      : deskripsi buku
     cover     : (opsional) alamat gambar sampul, mis. 'img/covers/atomic.jpg'.
                 Kalau kosong, sampul dibuat otomatis dari judul & penulis.

   Kamu juga bisa menambah buku lewat halaman admin.html (tanpa edit kode).
   ===================================================================== */

window.BUKUKITA_GENRES = [
  { slug: 'fiksi',            name: 'Fiksi',                desc: 'Novel dan kisah imajinatif dari penulis dalam dan luar negeri.', icon: 'book' },
  { slug: 'fantasi-scifi',    name: 'Fantasi & Sci-Fi',     desc: 'Dunia sihir, petualangan antariksa, dan imajinasi tanpa batas.', icon: 'sparkle' },
  { slug: 'self-development', name: 'Self Development',     desc: 'Kebiasaan, fokus, dan pola pikir untuk berkembang setiap hari.', icon: 'heart' },
  { slug: 'bisnis-keuangan',  name: 'Bisnis & Keuangan',    desc: 'Mengelola uang, membangun usaha, dan berpikir seperti pebisnis.', icon: 'trend' },
  { slug: 'teknologi',        name: 'Teknologi',            desc: 'Pemrograman, rekayasa perangkat lunak, dan dunia digital.', icon: 'laptop' },
  { slug: 'pendidikan',       name: 'Pendidikan',           desc: 'Cara belajar, mengajar, dan memahami dunia pendidikan.', icon: 'cap' },
  { slug: 'sejarah-biografi', name: 'Sejarah & Biografi',   desc: 'Kisah hidup tokoh dan perjalanan peradaban manusia.', icon: 'landmark' },
  { slug: 'sains',            name: 'Sains',                desc: 'Alam semesta, evolusi, dan sains populer yang mudah dicerna.', icon: 'flask' },
  { slug: 'psikologi-filsafat', name: 'Psikologi & Filsafat', desc: 'Memahami pikiran, makna hidup, dan cara berpikir manusia.', icon: 'bulb' },
  { slug: 'hobi-gaya-hidup',  name: 'Hobi & Gaya Hidup',    desc: 'Memasak, fotografi, berlari, merapikan rumah, dan lainnya.', icon: 'palette' },
  { slug: 'komik-manga',      name: 'Komik & Manga',        desc: 'Seri manga populer dan graphic novel pilihan.', icon: 'star' },
  { slug: 'anak-remaja',      name: 'Anak & Remaja',        desc: 'Bacaan seru dan hangat untuk anak-anak dan remaja.', icon: 'smile' }
];

window.BUKUKITA_BOOKS = [

  /* ------------------------------ FIKSI ------------------------------ */
  { id: 'laut-bercerita', title: 'Laut Bercerita', author: 'Leila S. Chudori', genre: 'fiksi', price: 89000, discount: 0, stock: 25, year: 2017, featured: true, cc: 'c-laut',
    desc: 'Novel tentang sekelompok mahasiswa aktivis yang hilang pada masa Orde Baru, dikisahkan dari sudut pandang korban dan keluarga yang terus mencari kepastian. Pilu, manusiawi, dan sulit dilupakan.' },
  { id: 'bumi-manusia', title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', genre: 'fiksi', price: 105000, discount: 0, stock: 18, year: 1980, featured: true, cc: 'c-bumi',
    desc: 'Kisah Minke, pribumi terpelajar di masa Hindia Belanda, yang jatuh cinta sekaligus berhadapan dengan ketidakadilan hukum dan zamannya. Buku pertama Tetralogi Buru.' },
  { id: 'laskar-pelangi', title: 'Laskar Pelangi', author: 'Andrea Hirata', genre: 'fiksi', price: 85000, discount: 15, stock: 30, year: 2005, cc: 'c-laskar',
    desc: 'Kisah sepuluh anak dari Belitung dan sekolah sederhana mereka yang nyaris ditutup. Tentang persahabatan, mimpi, dan guru-guru yang tak kenal lelah.' },
  { id: 'pulang', title: 'Pulang', author: 'Leila S. Chudori', genre: 'fiksi', price: 92000, discount: 0, stock: 14, year: 2012,
    desc: 'Dimas Suryo, eksil politik di Paris, terpisah dari tanah air akibat peristiwa 1965. Novel tentang rumah, identitas, dan kenangan yang diwariskan lintas generasi.' },

  /* --------------------------- FANTASI & SCI-FI --------------------------- */
  { id: 'dune', title: 'Dune', author: 'Frank Herbert', genre: 'fantasi-scifi', price: 125000, discount: 25, stock: 20, year: 1965, featured: true, cc: 'c-dune',
    desc: 'Di planet gurun Arrakis, satu-satunya sumber rempah paling berharga di alam semesta, Paul Atreides terseret perebutan kekuasaan, agama, dan takdir. Epik fiksi ilmiah klasik.' },
  { id: 'the-hobbit', title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'fantasi-scifi', price: 99000, discount: 0, stock: 22, year: 1937,
    desc: 'Bilbo Baggins, hobbit yang gemar hidup tenang, mendadak ikut petualangan bersama sekelompok kurcaci untuk merebut kembali harta mereka dari naga Smaug.' },
  { id: 'harry-potter-batu-bertuah', title: 'Harry Potter dan Batu Bertuah', author: 'J.K. Rowling', genre: 'fantasi-scifi', price: 110000, discount: 0, stock: 35, year: 1997,
    desc: 'Seorang anak yatim yang tinggal bersama keluarga pamannya mengetahui bahwa dirinya penyihir dan masuk ke sekolah sihir Hogwarts. Awal dari seri fantasi yang mendunia.' },
  { id: 'project-hail-mary', title: 'Project Hail Mary', author: 'Andy Weir', genre: 'fantasi-scifi', price: 130000, discount: 10, stock: 12, year: 2021,
    desc: 'Seorang guru sains terbangun sendirian di pesawat antariksa tanpa ingatan, dengan misi menyelamatkan Bumi. Fiksi ilmiah penuh teka-teki, humor, dan persahabatan tak terduga.' },

  /* --------------------------- SELF DEVELOPMENT --------------------------- */
  { id: 'atomic-habits', title: 'Atomic Habits', author: 'James Clear', genre: 'self-development', price: 98000, discount: 20, stock: 40, year: 2018, featured: true, cc: 'c-atomic',
    desc: 'Cara membangun kebiasaan baik dan meninggalkan yang buruk lewat perubahan kecil yang konsisten, dengan kerangka praktis yang mudah diterapkan sehari-hari.' },
  { id: 'deep-work', title: 'Deep Work', author: 'Cal Newport', genre: 'self-development', price: 92000, discount: 0, stock: 16, year: 2016, cc: 'c-deep',
    desc: 'Panduan untuk bekerja dengan fokus penuh tanpa gangguan, agar mampu menghasilkan karya berkualitas di dunia yang serba terinterupsi.' },
  { id: '7-habits', title: 'The 7 Habits of Highly Effective People', author: 'Stephen R. Covey', genre: 'self-development', price: 115000, discount: 0, stock: 11, year: 1989,
    desc: 'Tujuh kebiasaan berbasis prinsip, dari bersikap proaktif hingga terus mengasah diri, untuk membangun efektivitas pribadi dan hubungan yang sehat.' },
  { id: 'mindset', title: 'Mindset', author: 'Carol S. Dweck', genre: 'self-development', price: 99000, discount: 0, stock: 9, year: 2006,
    desc: 'Perbedaan pola pikir tetap dan pola pikir bertumbuh, serta cara mengubahnya agar lebih berani belajar, gagal, dan mencoba lagi.' },

  /* --------------------------- BISNIS & KEUANGAN --------------------------- */
  { id: 'rich-dad-poor-dad', title: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', genre: 'bisnis-keuangan', price: 110000, discount: 30, stock: 27, year: 1997, featured: true, cc: 'c-richdad',
    desc: 'Pelajaran keuangan pribadi lewat perbandingan dua figur ayah: pentingnya aset, literasi finansial, dan membuat uang bekerja untukmu.' },
  { id: 'psychology-of-money', title: 'The Psychology of Money', author: 'Morgan Housel', genre: 'bisnis-keuangan', price: 95000, discount: 0, stock: 33, year: 2020, featured: true, cc: 'c-money',
    desc: 'Kumpulan kisah pendek tentang bagaimana perilaku dan emosi memengaruhi keputusan finansial, jauh lebih besar pengaruhnya daripada sekadar rumus.' },
  { id: 'the-lean-startup', title: 'The Lean Startup', author: 'Eric Ries', genre: 'bisnis-keuangan', price: 105000, discount: 0, stock: 13, year: 2011,
    desc: 'Pendekatan membangun bisnis lewat eksperimen kecil, umpan balik cepat, dan pembelajaran yang tervalidasi sebelum menghabiskan banyak modal.' },
  { id: 'zero-to-one', title: 'Zero to One', author: 'Peter Thiel', genre: 'bisnis-keuangan', price: 98000, discount: 0, stock: 8, year: 2014,
    desc: 'Pandangan tentang membangun perusahaan yang menciptakan sesuatu yang benar-benar baru, bukan sekadar menyalin apa yang sudah ada.' },

  /* ------------------------------ TEKNOLOGI ------------------------------ */
  { id: 'clean-code', title: 'Clean Code', author: 'Robert C. Martin', genre: 'teknologi', price: 210000, discount: 10, stock: 15, year: 2008, featured: true, cc: 'c-clean',
    desc: 'Prinsip dan praktik menulis kode yang bersih, mudah dibaca, dan mudah dirawat, lengkap dengan studi kasus perbaikan kode (refactoring).' },
  { id: 'pragmatic-programmer', title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', genre: 'teknologi', price: 225000, discount: 0, stock: 10, year: 1999,
    desc: 'Kumpulan tips praktis dan cara berpikir untuk menjadi programmer yang lebih efektif, dari debugging hingga merawat kode jangka panjang.' },
  { id: 'designing-data-intensive-applications', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', genre: 'teknologi', price: 340000, discount: 0, stock: 6, year: 2017,
    desc: 'Menjelaskan prinsip di balik sistem data modern: penyimpanan, replikasi, partisi, transaksi, dan pemrosesan data berskala besar.' },
  { id: 'eloquent-javascript', title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', genre: 'teknologi', price: 180000, discount: 0, stock: 19, year: 2011,
    desc: 'Pengantar JavaScript dan pemrograman secara umum, dari dasar bahasa hingga proyek nyata di browser dan Node.js.' },

  /* ------------------------------ PENDIDIKAN ------------------------------ */
  { id: 'pendidikan-kaum-tertindas', title: 'Pendidikan Kaum Tertindas', author: 'Paulo Freire', genre: 'pendidikan', price: 89000, discount: 0, stock: 12, year: 1968,
    desc: 'Gagasan pendidikan pembebasan yang mengajak guru dan murid belajar bersama secara dialogis dan kritis, bukan sekadar menyalin pengetahuan.' },
  { id: 'make-it-stick', title: 'Make It Stick', author: 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel', genre: 'pendidikan', price: 125000, discount: 0, stock: 9, year: 2014,
    desc: 'Temuan sains kognitif tentang cara belajar yang benar-benar efektif: latihan mengingat, jeda antar sesi belajar, dan variasi latihan.' },
  { id: 'sokola-rimba', title: 'Sokola Rimba', author: 'Butet Manurung', genre: 'pendidikan', price: 79000, discount: 0, stock: 17, year: 2007,
    desc: 'Catatan pengalaman Butet Manurung mengajar baca-tulis bagi anak-anak Orang Rimba di pedalaman Jambi.' },
  { id: 'a-mind-for-numbers', title: 'A Mind for Numbers', author: 'Barbara Oakley', genre: 'pendidikan', price: 110000, discount: 0, stock: 14, year: 2014,
    desc: 'Strategi belajar matematika dan sains bagi siapa saja yang merasa tidak berbakat, termasuk cara mengatasi penundaan dan memanfaatkan mode fokus.' },

  /* --------------------------- SEJARAH & BIOGRAFI --------------------------- */
  { id: 'sapiens', title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'sejarah-biografi', price: 135000, discount: 10, stock: 24, year: 2011, featured: true, cc: 'c-sapiens',
    desc: 'Sejarah singkat umat manusia, dari Revolusi Kognitif, Revolusi Pertanian, hingga era sains modern, ditulis dengan gaya yang mengalir.' },
  { id: 'steve-jobs', title: 'Steve Jobs', author: 'Walter Isaacson', genre: 'sejarah-biografi', price: 150000, discount: 0, stock: 7, year: 2011,
    desc: 'Biografi resmi pendiri Apple yang disusun dari puluhan wawancara: ambisi, kejeniusan, sekaligus sisi kerasnya.' },
  { id: 'soekarno-penyambung-lidah-rakyat', title: 'Soekarno: Penyambung Lidah Rakyat', author: 'Cindy Adams', genre: 'sejarah-biografi', price: 120000, discount: 0, stock: 0, year: 1965,
    desc: 'Otobiografi Bung Karno yang dituturkan kepada Cindy Adams, dari masa kecil hingga perjuangan kemerdekaan Indonesia.' },
  { id: 'habibie-ainun', title: 'Habibie & Ainun', author: 'B.J. Habibie', genre: 'sejarah-biografi', price: 85000, discount: 0, stock: 21, year: 2010,
    desc: 'Kisah cinta B.J. Habibie dan Hasri Ainun Besari yang dituturkan langsung oleh Habibie, penuh kehangatan dan kenangan.' },

  /* -------------------------------- SAINS -------------------------------- */
  { id: 'a-brief-history-of-time', title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'sains', price: 99000, discount: 0, stock: 15, year: 1988,
    desc: 'Penjelasan populer tentang Big Bang, lubang hitam, dan sifat waktu, ditulis agar bisa dipahami pembaca awam.' },
  { id: 'cosmos', title: 'Cosmos', author: 'Carl Sagan', genre: 'sains', price: 115000, discount: 0, stock: 10, year: 1980,
    desc: 'Perjalanan Carl Sagan menjelajahi alam semesta dan tempat manusia di dalamnya, perpaduan sains, sejarah, dan rasa takjub.' },
  { id: 'the-selfish-gene', title: 'The Selfish Gene', author: 'Richard Dawkins', genre: 'sains', price: 105000, discount: 0, stock: 8, year: 1976,
    desc: 'Memperkenalkan sudut pandang evolusi yang berpusat pada gen, sekaligus gagasan tentang "meme" sebagai unit budaya.' },
  { id: 'astrophysics-for-people-in-a-hurry', title: 'Astrophysics for People in a Hurry', author: 'Neil deGrasse Tyson', genre: 'sains', price: 89000, discount: 0, stock: 26, year: 2017,
    desc: 'Ringkasan padat tentang alam semesta, dari Big Bang hingga materi gelap, untuk pembaca yang sibuk tetapi penasaran.' },

  /* ------------------------ PSIKOLOGI & FILSAFAT ------------------------ */
  { id: 'filosofi-teras', title: 'Filosofi Teras', author: 'Henry Manampiring', genre: 'psikologi-filsafat', price: 79000, discount: 15, stock: 45, year: 2018, featured: true, cc: 'c-filosofi',
    desc: 'Pengantar Stoisisme untuk kehidupan modern: cara memisahkan hal yang bisa dan tidak bisa dikendalikan agar hidup lebih tenang dan tangguh.' },
  { id: 'thinking-fast-and-slow', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'psikologi-filsafat', price: 140000, discount: 0, stock: 12, year: 2011,
    desc: 'Dua sistem berpikir kita, yang cepat-intuitif dan yang lambat-analitis, serta bias yang sering menjebak keputusan sehari-hari.' },
  { id: 'mans-search-for-meaning', title: "Man's Search for Meaning", author: 'Viktor E. Frankl', genre: 'psikologi-filsafat', price: 85000, discount: 0, stock: 18, year: 1946,
    desc: 'Pengalaman Viktor Frankl di kamp konsentrasi dan lahirnya logoterapi: gagasan bahwa manusia tetap bisa menemukan makna bahkan dalam penderitaan.' },
  { id: 'dunia-sophie', title: 'Dunia Sophie', author: 'Jostein Gaarder', genre: 'psikologi-filsafat', price: 115000, discount: 0, stock: 10, year: 1991,
    desc: 'Novel yang memperkenalkan sejarah filsafat Barat lewat surat-surat misterius yang diterima seorang remaja bernama Sophie.' },

  /* ----------------------------- HOBI & GAYA HIDUP ----------------------------- */
  { id: 'salt-fat-acid-heat', title: 'Salt, Fat, Acid, Heat', author: 'Samin Nosrat', genre: 'hobi-gaya-hidup', price: 250000, discount: 0, stock: 5, year: 2017,
    desc: 'Empat elemen dasar yang membuat masakan enak, dijelaskan dengan ilustrasi dan resep yang mengajarkan cara berpikir seperti koki.' },
  { id: 'life-changing-magic-of-tidying-up', title: 'The Life-Changing Magic of Tidying Up', author: 'Marie Kondo', genre: 'hobi-gaya-hidup', price: 89000, discount: 0, stock: 3, year: 2011,
    desc: 'Metode KonMari untuk merapikan rumah dengan menyisakan hanya barang-barang yang membawa kebahagiaan.' },
  { id: 'understanding-exposure', title: 'Understanding Exposure', author: 'Bryan Peterson', genre: 'hobi-gaya-hidup', price: 175000, discount: 0, stock: 7, year: 1990,
    desc: 'Memahami segitiga eksposur (aperture, shutter speed, ISO) agar foto yang kamu hasilkan lebih tajam, terang, dan berkarakter.' },
  { id: 'born-to-run', title: 'Born to Run', author: 'Christopher McDougall', genre: 'hobi-gaya-hidup', price: 110000, discount: 0, stock: 11, year: 2009,
    desc: 'Petualangan menelusuri suku Tarahumara di Meksiko dan rahasia lari jarak jauh yang menyenangkan.' },

  /* ------------------------------ KOMIK & MANGA ------------------------------ */
  { id: 'one-piece-vol-1', title: 'One Piece Vol. 1', author: 'Eiichiro Oda', genre: 'komik-manga', price: 32000, discount: 5, stock: 50, year: 1997,
    desc: 'Luffy, bocah bertubuh karet, memulai pelayaran untuk menjadi Raja Bajak Laut dan mencari harta legendaris One Piece.' },
  { id: 'naruto-vol-1', title: 'Naruto Vol. 1', author: 'Masashi Kishimoto', genre: 'komik-manga', price: 32000, discount: 0, stock: 44, year: 1999,
    desc: 'Naruto Uzumaki, ninja muda yang jahil dan kesepian, bermimpi menjadi Hokage agar diakui oleh seluruh desa.' },
  { id: 'attack-on-titan-vol-1', title: 'Attack on Titan Vol. 1', author: 'Hajime Isayama', genre: 'komik-manga', price: 38000, discount: 0, stock: 29, year: 2009,
    desc: 'Umat manusia hidup terkurung di balik tembok raksasa untuk menghindari para Titan. Eren Yeager bersumpah membalas ketika tembok itu runtuh.' },
  { id: 'death-note-vol-1', title: 'Death Note Vol. 1', author: 'Tsugumi Ohba & Takeshi Obata', genre: 'komik-manga', price: 38000, discount: 0, stock: 23, year: 2003,
    desc: 'Light Yagami, pelajar cerdas, menemukan buku catatan yang bisa membunuh siapa pun yang namanya tertulis di dalamnya, dan mulai bermain sebagai hakim.' },

  /* ------------------------------ ANAK & REMAJA ------------------------------ */
  { id: 'pangeran-kecil', title: 'Pangeran Kecil', author: 'Antoine de Saint-Exupéry', genre: 'anak-remaja', price: 69000, discount: 20, stock: 31, year: 1943,
    desc: 'Dongeng filosofis tentang seorang pangeran dari asteroid kecil yang bertemu dengan seorang pilot di tengah gurun. Cocok dibaca anak-anak maupun dewasa.' },
  { id: 'matilda', title: 'Matilda', author: 'Roald Dahl', genre: 'anak-remaja', price: 79000, discount: 0, stock: 20, year: 1988,
    desc: 'Matilda, gadis jenius yang punya keluarga tidak peduli dan kepala sekolah galak, menemukan kekuatan istimewa untuk melawan ketidakadilan.' },
  { id: 'charlie-and-the-chocolate-factory', title: 'Charlie and the Chocolate Factory', author: 'Roald Dahl', genre: 'anak-remaja', price: 79000, discount: 0, stock: 16, year: 1964,
    desc: 'Charlie Bucket memenangkan tiket emas untuk mengunjungi pabrik cokelat misterius milik Willy Wonka yang penuh keajaiban.' },
  { id: 'diary-of-a-wimpy-kid', title: 'Diary of a Wimpy Kid', author: 'Jeff Kinney', genre: 'anak-remaja', price: 85000, discount: 0, stock: 25, year: 2007,
    desc: 'Catatan harian lucu Greg Heffley tentang bertahan hidup di sekolah menengah, lengkap dengan gambar-gambar kocak.' }

  /* ---- Tambah bukumu di bawah ini (jangan lupa koma setelah blok sebelumnya) ---- */
];
