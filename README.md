# BukuKita – Toko Buku Online

Aplikasi toko buku online (HTML + CSS + JavaScript murni, tanpa build).

## Fitur
- 48 buku contoh di 12 genre, tiap buku punya deskripsi, genre, harga, diskon, stok
- **Filter genre**: pilih genre → hanya buku genre itu yang tampil (beranda & halaman Kategori)
- Pencarian (judul / penulis / genre / deskripsi) + urutkan harga, nama, diskon
- Halaman detail buku + buku terkait
- Keranjang (jumlah dibatasi stok), kupon `BUKUKITA30`, `HEMAT10`, `GRATISONGKIR`
- Daftar / masuk akun, alamat tersimpan
- **Checkout**: alamat, pilihan kurir (Hemat/Reguler/Kilat), pembayaran (VA / QRIS / COD)
- **Status pengiriman**: Pesanan dibuat → Pembayaran diterima → Dikemas → Diserahkan ke kurir (no. resi) → Dalam perjalanan → Sedang diantar → Diterima
- Admin (`admin.html`): tambah/edit/hapus buku, ekspor data, lihat pesanan
- Responsif (HP & desktop)

## Menjalankan
Buka `index.html` di browser, atau lewat server lokal:
```
python3 -m http.server 8080      # lalu buka http://localhost:8080
```

## Mengisi / menambah buku
1. **Lewat file**: edit `data/books.js`, salin satu blok `{ ... }` lalu ubah isinya. Petunjuk field ada di bagian atas file.
2. **Lewat admin**: buka `admin.html` (PIN bawaan `admin123`) → Tambah Buku. Tersimpan di browser; tekan **Ekspor data** untuk menyalinnya ke `data/books.js` agar permanen untuk semua pengunjung.
3. Gambar sampul: taruh di `img/covers/` lalu isi `cover: 'img/covers/nama.jpg'`. Tanpa gambar, sampul dibuat otomatis.

## Penting sebelum publish
- Ganti `ADMIN_PIN` di `script.js` (bagian `CONFIG`).
- Set `DEMO: false` di `script.js` bila tidak ingin status pengiriman bergerak otomatis (mode simulasi). Atur kecepatan lewat `STEP_SEC`.
- **Data akun, keranjang, dan pesanan disimpan di browser (localStorage)** – tidak ada server. Artinya pesanan tidak sampai ke penjual dan tidak sinkron antar perangkat. Untuk toko sungguhan, hubungkan ke backend + database, payment gateway (Midtrans/Xendit), dan API kurir (RajaOngkir/Binderbyte).
- Kata sandi di-hash di browser hanya sebagai demo, bukan pengamanan sungguhan.

## Deploy
- **GitHub Pages / Netlify / Vercel / Cloudflare Pages**: unggah folder apa adanya (static site).
- **Docker**: `docker build -t bukukita . && docker run -p 8080:80 bukukita`
- **Cloud (VM/bucket)**: salin semua file ke nginx/Apache atau bucket static hosting (S3, GCS, Azure Blob).
