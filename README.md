# ZoroSite

Marketplace website dengan alur pesanan manual melalui halaman kreator Trakteer.

## Menjalankan lokal

Untuk melihat katalog dan membuka checkout, buka `index.html` langsung. Tombol Trakteer di keranjang tersedia tanpa menjalankan server.

Opsional, untuk mengganti URL Trakteer: gunakan Node.js 20 atau lebih baru, salin `.env.example` menjadi `.env`, atur `TRAKTEER_URL`, jalankan `npm start`, lalu buka `http://localhost:3000`.

Saat checkout, ZoroSite membuat kode pesanan dan menyalin rincian keranjang. Pembeli membuka halaman Trakteer, memasukkan nominal yang sama dengan total pesanan, lalu mencantumkan kode pada pesan dukungan. Keranjang tidak ditandai lunas atau dikosongkan otomatis; admin perlu mencocokkan pembayaran secara manual.

OVO, DANA, dan GoPay ditampilkan sebagai metode yang dapat dipilih pembeli di Trakteer; pembayaran tetap diselesaikan pada halaman Trakteer.

Trakteer dirancang untuk dukungan kreator, bukan checkout toko dengan nominal keranjang atau konfirmasi pembayaran otomatis. Untuk penjualan yang memerlukan pembayaran dan status pesanan terintegrasi, gunakan payment gateway e-commerce.
