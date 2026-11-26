# ZoroSite

Marketplace website dengan pembayaran manual melalui QR DANA.

## Menjalankan lokal

Untuk melihat katalog dan QR pembayaran, buka `index.html` langsung. Checkout hanya mendukung pembayaran melalui DANA.

Untuk menjalankan melalui server lokal, gunakan Node.js 20 atau lebih baru, jalankan `npm start`, lalu buka `http://localhost:3000`.

Saat checkout, pembeli memindai QR DANA dan mentransfer sesuai total pesanan. ZoroSite membuat kode pesanan dan menyalin rincian keranjang untuk konfirmasi. Pembayaran tidak diverifikasi otomatis dan pesanan perlu dicocokkan secara manual.
