# Kasir Servis HWID — Panduan Pasang (± 10 menit)

Isi paket
- `Code.gs` + `appsscript.json` → backend Google Apps Script (database = Google Sheet)
- `index.html` (+ `config.js`, `sw.js`, `manifest.webmanifest`, ikon, `stok_awal.json`) → aplikasi kasir (PWA, bisa di-install di HP/PC)
- `admin.html` → panel admin: daftar member, HWID, password, masa aktif, blokir

## 1. Pasang backend (sekali saja)
1. Buat **Google Sheet baru** (mis. `KASIR DROID UNBRICKER DB`). Jangan pakai file pembukuan lama agar sheet DESEMBER dkk. tidak tertimpa.
2. Menu **Ekstensi → Apps Script**. Hapus isi `Code.gs`, tempel isi `Code.gs` dari paket.
3. Klik ⚙ **Project Settings** → centang *Show "appsscript.json" manifest file* → ganti isinya dengan `appsscript.json` dari paket.
4. Di baris atas `Code.gs` ubah `ADMIN_PASSWORD_AWAL` (password panel admin) dan `NAMA_TOKO_AWAL`. Simpan.
5. Pilih fungsi **setupAwal** → ▶ Run → izinkan akses akun Google Anda.
6. **Deploy → New deployment → Web app** · *Execute as*: **Me** · *Who has access*: **Anyone** → Deploy. Salin **URL Web App** (berakhiran `/exec`).
   Setiap kali Code.gs diubah, deploy ulang lewat *Manage deployments → Edit → New version*.

## 2. Pasang aplikasi
- Unggah `index.html`, `admin.html`, `config.js`, `sw.js`, `manifest.webmanifest`, `icon-*.png` (4 ikon), `stok_awal.json` ke **GitHub Pages** (atau hosting statis lain, wajib https agar bisa di-install).
- Buka `config.js`: isi `API_URL` (URL Web App) dan `ADMIN_WA` (nomor WA admin, format 62…). Atau cukup isi URL lewat tombol **⚙ Server** di layar login.
- Buka aplikasi di Chrome/Edge → menu ⋮ → *Install app* / *Tambahkan ke layar utama*.

## 3. Alur aktivasi member
1. Pelanggan membuka aplikasi → layar login menampilkan **HWID perangkat**.
2. Isi Gmail + No WA lalu tekan **Minta aktivasi** (atau kirim HWID manual ke admin via WA).
3. Admin buka `admin.html` → login → baris kuning **PENDING** → **Setujui**: cek HWID, atur peran (OWNER/KASIR) dan masa aktif → Simpan.
4. Panel menampilkan **Password** (format `XXXX-XXXX-XXXX`) yang dihitung dari Gmail + WA + HWID. Klik untuk salin, atau tombol **WA** untuk kirim otomatis ke pelanggan.
5. Pelanggan login memakai **Gmail + No WA + Password**. Perangkat lain dengan HWID berbeda otomatis ditolak.
- Perpanjang: tombol +30h / +90h / +1th. Blokir: tombol Blokir (sesi di perangkat langsung keluar saat sinkron berikutnya).
- Ganti perangkat: edit member → ganti HWID baru → password baru otomatis muncul.

## 4. Pemakaian kasir
- **Kasir**: satu nota boleh banyak item (tipe HP, kerusakan, biaya, nota merah, nota putih, teknisi). Laba, komisi %, clean margin dihitung otomatis. Tombol *Ambil dari stok* mengisi biaya (harga jual) & nota merah (modal) dan mengurangi stok.
- **Laporan**: tabel sama dengan file Excel (NO, TANGGAL, TIPE HP, …, CASH/TF) + blok TOTAL BIAYA SERVICE … ZAKAT TOKO + rekap per teknisi. Ekspor CSV / cetak.
- **Google Sheet**: tiap bulan otomatis dibuat/diperbarui sheet `DESEMBER 2026`, dst. dengan warna & rumus seperti aslinya. Data mentah ada di sheet `DB_SERVIS`, `DB_PENGELUARAN`, `DB_STOK`, `MEMBER`. **Ubah data lewat aplikasi**, bukan lewat sheet bulanan (sheet bulanan dibangun ulang tiap ada perubahan).
- **Stok**: tab LCD / BATRE / ACC. Tombol *Muat stok awal dari Excel* mengisi 149 barang dari file Anda (LCD 69, BATRE 64, ACC 16).
- **Atur** (hanya OWNER): nama toko, % komisi per teknisi (DION, FAHRUL, OWNER, IQBAL), zakat 2,5 %, ukuran kertas nota 58/80/A5.
- Offline: nota tetap bisa dicatat tanpa internet; otomatis terkirim saat online (indikator di pojok kanan atas).

## 5. Catatan penting
- **HWID di browser** adalah ID perangkat+browser (gabungan ciri perangkat dan kode unik yang tersimpan di browser), bukan nomor seri motherboard/disk. Jika data browser dihapus atau ganti browser, HWID berubah → admin cukup mengganti HWID member.
- Rumus laba mengikuti file asli: **Laba = Biaya − Nota Merah**. Jika nota putih juga ingin mengurangi laba, centang di *Atur → Perhitungan*.
- Password admin & kunci rahasia hanya tersimpan di Script Properties Apps Script Anda, tidak ada di file aplikasi.
