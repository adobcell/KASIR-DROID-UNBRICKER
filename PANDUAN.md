# Kasir Servis HWID — Panduan Pasang (± 10 menit)

Isi paket
- `Code.gs` + `appsscript.json` → backend Google Apps Script (database = Google Sheet)
- `index.html` (+ `config.js`, `sw.js`, `manifest.webmanifest`, 4 ikon, `qr.js`, `tertib.js`, `stok_awal.json`) → aplikasi kasir (PWA, bisa di-install di HP/PC)
- `lacak.html` → halaman publik untuk pelanggan (status unit, tanpa harga & data pribadi)
- `admin.html` → panel admin: daftar member, HWID, key aktivasi, masa aktif, blokir, database toko, backup

## 0. Alur kerja singkat (baca ini dulu)

**Tidak ada password member.** Kunci keamanannya ada tiga: Gmail + No WA yang terdaftar, HWID perangkat (kode unik HP/PC), dan KEY aktivasi dari admin. Satu-satunya password adalah password admin untuk membuka `admin.html`.

**A. Orang baru (misalnya pemilik toko baru)**
1. Buka link aplikasi di HP/PC-nya. Layar login menampilkan HWID perangkat itu.
2. Tab *Daftar baru* → isi Nama, Gmail, No WA → *Daftar & minta aktivasi*. WhatsApp ke admin terbuka otomatis berisi data itu.
3. Admin membuka `admin.html` → baris berstatus **MENUNGGU** → **Setujui & buat key**. HWID terkunci, masa aktif terisi, key muncul di kolom *Key aktivasi*.
4. Admin menekan **Kirim key WA**. Pemilik memasukkan key di layar login (sekali saja di perangkat itu). Sesudahnya masuk cukup dengan Gmail + No WA.
5. Ganti HP/PC: admin menekan **Reset HWID**, pemilik daftar ulang dari perangkat baru, admin setujui dan kirim key baru.

**B. Toko dan database**
- *Toko utama* memakai Google Sheet utama (tempat sheet MEMBER). Semua akun yang tidak punya toko khusus memakai data toko utama.
- Pemilik toko lain: tekan **Buat database toko**. Sistem membuat Google Sheet baru di Drive Anda khusus toko itu, akun tersebut otomatis menjadi **OWNER** toko itu, dan datanya terpisah dari toko lain.
- Tabel *Toko & database* di bawah daftar member menunjukkan tiap toko: nama, ID, pemilik, jumlah anggota, dan tautan **Buka Sheet**.

**C. Karyawan**
- Pemilik membuat akun karyawan sendiri di aplikasi: **Tim → Akun karyawan** (pilih peran Kasir atau Teknisi). Karyawan tidak perlu key dari admin; HP-nya terkunci saat ia daftar pertama kali.
- Karyawan memakai data toko pemiliknya, bukan toko lain.

**D. Backup**
- Tombol *Backup sekarang* menyalin Sheet utama dan semua Sheet toko ke folder **KASIR BACKUP** di Drive Anda. *Aktifkan backup harian* memasang jadwal jam 02.00. Salinan lebih dari 14 hari dihapus otomatis.
- "0 disalin" artinya backup hari itu sudah ada, jadi tidak disalin dobel. Itu normal.

**E. Sinkron**
- Data kasir disimpan di HP lebih dulu. Saat offline, status "Offline • N antrean". Begitu internet kembali, aplikasi mengirim otomatis (percobaan ulang tiap 5 sampai 60 detik, juga saat aplikasi dibuka kembali).

**F. Alur nota dan uang (rev17, baca ini)**

Satu nota melewati status: **Diterima → Dikerjakan → (Menunggu konfirmasi) → Selesai → Diambil**. Bisa juga **Dibatalkan**.

| Kejadian | Uang di laci (Tutup Kas / sheet KAS HARIAN) | Laporan, komisi, gaji, zakat, pajak |
|---|---|---|
| Nota dibuat tanpa DP | Belum ada | Belum dihitung |
| Nota dibuat dengan DP | DP masuk laci di tanggal nota | Belum dihitung |
| Unit Selesai (belum diambil) | Tidak berubah | Belum dihitung |
| Unit **Diambil** | Sisa tagihan (total - DP) masuk di tanggal diambil, CASH/TF sesuai pilihan pelunasan | **Dihitung penuh** di tanggal diambil |
| Dibatalkan, DP dikembalikan | DP keluar lewat pengeluaran "Refund DP nota ..." | Tidak dihitung |
| Dibatalkan, DP ditahan | DP tetap di laci | Dihitung sebagai "Biaya cek / DP ditahan" |

- Laporan bulanan (aplikasi dan sheet) memakai **tanggal diambil**. Nota yang dibuat bulan lalu tapi diambil bulan ini muncul di bulan ini dengan catatan "[nota dd/mm]".
- Kartu kuning di atas Laporan menampilkan unit yang belum diambil: jumlah, nilai, DP yang sudah diterima, sisa tagihan. Itu uang yang belum terhitung.
- Sheet **STATUS UNIT**: semua unit dengan status berwarna, tanggal masuk/selesai/diambil, total, DP, sisa tagihan, dan kolom "DI LAPORAN?" (Ya / Belum / Batal).
- Sheet **KAS HARIAN**: per hari masuk dan keluar CASH/TF, saldo laci sistem (berjalan dari hari ke hari), kolom UANG FISIK (isi manual, tetap tersimpan) dan SELISIH otomatis. Modal awal laci diatur di Atur → Perhitungan.
- Kas awal di Tutup Kas otomatis diambil dari saldo hari sebelumnya, tetap bisa diubah manual.
- Hanya pemilik yang boleh membatalkan nota. Hutang, piutang, dan kasbon tidak termasuk hitungan laci.


## 1. Pasang backend (sekali saja)
1. Buat **Google Sheet baru** (mis. `KASIR DROID UNBRICKER DB`). Jangan pakai file pembukuan lama agar sheet DESEMBER dkk. tidak tertimpa.
2. Menu **Ekstensi → Apps Script**. Hapus isi `Code.gs`, tempel isi `Code.gs` dari paket.
3. Klik ⚙ **Project Settings** → centang *Show "appsscript.json" manifest file* → ganti isinya dengan `appsscript.json` dari paket.
4. Di baris atas `Code.gs` ubah `ADMIN_PASSWORD_AWAL` (satu-satunya password: untuk membuka panel admin) dan `NAMA_TOKO_AWAL`. Simpan.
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
4. Panel menampilkan **Key aktivasi** (format `XXXX-XXXX-XXXX`) yang dihitung dari Gmail + WA + HWID. Klik untuk salin, atau tombol **Kirim key WA**.
5. Pelanggan memasukkan key sekali di perangkatnya, lalu masuk dengan **Gmail + No WA**. Perangkat lain dengan HWID berbeda otomatis ditolak.
- Perpanjang: tombol +30h / +90h / +1th. Blokir: tombol Blokir (sesi di perangkat langsung keluar saat sinkron berikutnya).
- Ganti perangkat: tekan Reset HWID → member daftar ulang dari perangkat barunya → Setujui → kirim key baru.

## 4. Pemakaian kasir
- **Kasir**: satu nota boleh banyak item (tipe HP, kerusakan, biaya, nota merah, nota putih, teknisi). Laba, komisi %, clean margin dihitung otomatis. Tombol *Ambil dari stok* mengisi biaya (harga jual) & nota merah (modal) dan mengurangi stok.
- **Laporan**: tabel sama dengan file Excel (NO, TANGGAL, TIPE HP, …, CASH/TF) + blok TOTAL BIAYA SERVICE … ZAKAT TOKO + rekap per teknisi. Ekspor CSV / cetak.
- **Google Sheet**: tiap bulan otomatis dibuat/diperbarui sheet `DESEMBER 2026`, dst. dengan warna & rumus seperti aslinya. Data mentah ada di sheet `DB_SERVIS`, `DB_PENGELUARAN`, `DB_STOK`, `MEMBER`. **Ubah data lewat aplikasi**, bukan lewat sheet bulanan (sheet bulanan dibangun ulang tiap ada perubahan).
- **Stok**: tab LCD / BATRE / ACC. Tombol *Muat stok awal dari Excel* mengisi 149 barang dari file Anda (LCD 69, BATRE 64, ACC 16).
- **Atur** (hanya OWNER): nama toko, % komisi per teknisi (DION, FAHRUL, OWNER, IQBAL), zakat 2,5 %, ukuran kertas nota 58/80/A5.
- Offline: nota tetap bisa dicatat tanpa internet; otomatis terkirim saat online (indikator di pojok kanan atas).

## 5. Status unit, lacak, garansi (baru)
- Tiap nota punya **status**: Diterima → Dikerjakan → Menunggu konfirmasi → Selesai → Diambil (atau Dibatalkan), **garansi (hari)**, **No WA pelanggan**, dan kode lacak otomatis.
- Tab **Unit** = antrean: ubah status dengan satu pilihan, tombol **WA** (kabar otomatis ke pelanggan beserta link lacak), **Link**, **Cetak**. Unit belum diambil > 7 hari ditandai *menggantung*.
- **Nota cetak** memuat QR "scan untuk lacak status unit" dan garansi. Pelanggan membuka `lacak.html` (harus ikut diunggah ke hosting yang sama). QR/link hanya muncul jika URL server berbentuk `https://script.google.com/macros/s/…/exec`.
- Redeploy Apps Script setelah mengganti `Code.gs` (Manage deployments → Edit → New version) agar halaman lacak aktif.

## 6. Tim (baru)
- **Tata Tertib**: tampil dari `tertib.js` dengan [NAMA TOKO] otomatis terisi; Owner bisa edit/kembalikan bawaan, semua bisa cetak.
- **Absensi & Bonus Rajin** (Owner): catat HADIR/TELAT/IZIN/SAKIT/ALPA/LIBUR per teknisi; rekap bulanan menghitung syarat bonus (izin ≤ 1, telat ≤ 2, tanpa alpa, zero rework, tanpa nota menggantung). "Rework" diberi centang di nota.
- **Kasbon** (Owner): catat, tandai lunas, total belum lunas per orang.

## 7. Catatan penting
- **HWID di browser** adalah ID perangkat+browser (gabungan ciri perangkat dan kode unik yang tersimpan di browser), bukan nomor seri motherboard/disk. Jika data browser dihapus atau ganti browser, HWID berubah → admin cukup mengganti HWID member.
- **Nota merah** = part/modal belum dibayar (nota), **Nota putih** = part dll yang dibeli cash. Keduanya mengurangi laba: Laba = Biaya − Nota Merah − Nota Putih (bisa dimatikan di *Atur → Perhitungan*).
- Password admin & kunci rahasia hanya tersimpan di Script Properties Apps Script Anda, tidak ada di file aplikasi.

## 8. Gaji & bonus (Tim → Gaji, khusus Owner)
Urutan hitung tiap bulan: **clean margin sebulan → zakat 2,5 % dikeluarkan dulu → sisa dibagi hak karyawan → sisa owner**.
- Gaji pokok Rp1.000.000 + tunjangan kerja Rp500.000
- Bonus pengerjaan 5 % per item (persentase teknisi yang sudah ada)
- Bonus margin clean 1 % (dari margin setelah zakat; per karyawan, bisa diubah jadi dibagi rata)
- Uang absensi Rp200.000/bulan = Rp50.000 per minggu (minggu 1–7, 8–14, 15–21, 22–akhir); gugur bila ada ALPA/IZIN atau telat melebihi toleransi
- Semua angka bisa diubah di *Atur → Gaji & bonus karyawan*; centang "digaji" per orang. Slip gaji bisa dicetak.

## 9. Tema & tampilan
Tombol **🎨 Tema** (kanan atas, juga di layar login dan menu Akun) mengatur, per perangkat: mode Otomatis/Terang/Gelap, warna aksen (6 pilihan, termasuk Biru Droid), ukuran teks (14–20 px), kerapatan, posisi menu (samping/bawah), lebar halaman, Kasir 2 kolom, dan kontras tinggi.

## 10. Pembaruan v2

- **No nota otomatis**: terbuat begitu form Nota Baru dibuka, format `TAHUN-BULAN-TANGGAL-URUT` (mis. `20261210-004`). Ikut berubah bila tanggal diganti, dan dicek ulang saat simpan agar tidak kembar.
- **Format rupiah**: semua kolom harga/nominal memakai titik ribuan otomatis (1.234.567); yang tersimpan tetap angka.
- **Tanggal pengeluaran**: kolom tanggal + tombol Hari ini/Kemarin, daftar dikelompokkan per tanggal dengan subtotal harian. Di Laporan dan Sheet bulanan, tanggal tampil di setiap baris pengeluaran.
- **Kasbon tim**: bisa dicicil (tombol Bayar, riwayat cicilan) dan bisa **dipotong dari gaji** di slip gaji (Tim → Gaji).
- **Tab Utang**: Hutang (kita berutang ke supplier) dan Piutang (orang berutang ke kita): nominal, jatuh tempo, cicilan, status lunas, tombol Tagih lewat WA. Tersimpan di sheet `DB_HUTANG`.
- **Update backend**: buka Apps Script, tempel `Code.gs` terbaru, lalu Deploy → Manage deployments → Edit → New version. Sheet dan kolom baru dibuat otomatis.

## 11. Status unit & berangkas unit

Urutan status: 1. Dicek teknisi → 2. Menunggu konfirmasi pelanggan → 3. Proses dikerjakan → 4. Selesai (unit masih di toko) → 5. Diambil / serah terima. Unit yang dibatalkan memakai status "Batal (unit masih di toko)" sampai diserahkan, lalu diubah ke Diambil.
Tab **Unit** menampilkan jumlah unit di toko per status. Filter "Di toko" (bawaan) memuat semua unit yang belum diserahkan, diurutkan dari yang paling lama, lengkap dengan lama di toko. Status bisa diganti langsung dari daftar, dan tanggal selesai/ambil tercatat otomatis.

## 12. Pajak tahunan (tab Pajak, khusus owner)

- Dasar hitung: omzet bruto = total tagihan semua nota (tunai + TF), nota Dibatalkan tidak dihitung.
- Pajak baru muncul setelah omzet kumulatif setahun melewati batas (bawaan Rp500.000.000), dan hanya atas kelebihannya. Tarif bawaan 0,5% (bisa diubah di tab ini).
- Tab menampilkan bar progres ke batas, sisa omzet bebas pajak, proyeksi omzet setahun, perkiraan bulan melewati batas, rincian per bulan dengan tanggal setor (tanggal 15 bulan berikutnya) dan tombol "Tandai disetor".
- Opsi "Sisihkan pajak bulan berjalan sebelum zakat dan hak karyawan" membuat pajak bulan itu dikurangkan di Tim → Gaji sebelum zakat dihitung. Opsi ini hanya memengaruhi perhitungan gaji di aplikasi, tidak mengubah sheet laporan bulanan.
- Ini alat bantu hitung, bukan nasihat pajak. Cocokkan dengan KPP atau konsultan pajak.

## 13. Perbaikan sheet laporan (Code.gs terbaru)

- Kolom PERSENTASE, CLEAN MARGIN, dan ZAKAT TOKO yang tadinya #ERROR! sudah diperbaiki. Penyebabnya, rumus memakai angka desimal bertitik (0.05) yang ditolak Google Sheets berbahasa Indonesia. Sekarang memakai bilangan bulat (=I4*500/10000).
- Kolom NO di laporan bulanan kini berisi **nomor nota** (mis. 20261211-001) pada baris pertama tiap nota.
- Setelah menempel Code.gs baru dan Deploy → New version, buka sheet lalu jalankan sekali menu KASIR → Bangun ulang semua laporan bulanan (atau simpan satu nota baru) agar semua bulan dibuat ulang dengan rumus baru.

## 14. Kirim WA ke pelanggan

- Form Nota Baru: isi No HP pelanggan, lalu tekan **Simpan & kirim WA**. WhatsApp terbuka dengan pesan sesuai status nota, link lacak, dan total biaya (untuk status Menunggu konfirmasi dan Selesai).
- Daftar nota di sebelah kanan form Kasir dan tab **Unit** punya tombol **WA** per nota untuk mengirim ulang pesan setelah status diganti.

## 15. Alur lisensi (tanpa password member)

Lihat bagian 0 di atas. Ringkasnya: daftar sendiri, admin Setujui & buat key, member memasukkan key sekali, lalu masuk dengan Gmail + No WA. Tidak ada password member, tidak ada tombol Reset password, dan Google Sheet MEMBER tidak lagi punya kolom password. Sheet MEMBER lama dirapikan otomatis saat Code.gs baru dipakai, dengan sheet cadangan `MEMBER_CADANGAN_…`.

## 16. Satu Google Sheet per toko (v2.1)

- **Toko utama** = Google Sheet Anda yang sekarang. Semua member lama tetap di sini, tidak ada yang berubah.
- **Toko baru** = Google Sheet terpisah, dibuat otomatis di Google Drive Anda saat Anda menekan **Setujui & buat key** lalu memilih OK pada pertanyaan "Buat database terpisah", atau tombol **Buat database toko** di baris member. Member itu menjadi OWNER toko tersebut.
- Pemilik toko hanya bisa **melihat** sheet-nya (dibagikan sebagai Viewer ke Gmail-nya). Data hanya berubah lewat aplikasi.
- **Karyawan toko lain**: Edit member, pilih kolom **Toko**. Karyawan memakai data toko pemilik, dan ikut berhenti bila langganan pemilik diblokir atau habis.
- Link lacak otomatis menyertakan kode toko, jadi nota toko A tidak bisa dibuka dari toko B.
- Sheet toko tersimpan di folder utama Google Drive Anda dengan nama `KASIR - <nama toko> (<ID>)`. Pindahkan ke folder sendiri bila mau.

**Langkah memasang:** tempel Code.gs baru, Simpan, Deploy > Manage deployments > Edit > New version. Kolom TOKO di sheet MEMBER dan sheet TOKO dibuat otomatis. Pertama kali membuat toko, Google meminta izin tambahan: pilih Izinkan.

## 17. Printer Bluetooth langsung, ambil kontak, total unit diambil (v2.2)

- Tombol **🖨 Printer** di bagian atas: Cari & hubungkan printer, Tes cetak, Putuskan. Setelah terhubung, tombol Cetak mencetak langsung tanpa dialog. Bila putus, aplikasi menyambung ulang sendiri saat cetak.
- Hanya printer thermal **BLE** (Chrome Android atau komputer, alamat https). Printer Bluetooth klasik tidak muncul di daftar: pakai mode Dialog cetak browser dengan aplikasi RawBT.
- Nota Baru: tombol **Ambil dari kontak HP** (Chrome Android) dan nama pelanggan lama mengisi no WA otomatis.
- Tab Unit: tile **Sudah diambil (total)** dan **Diambil bulan ini**, bisa diklik untuk membuka riwayat.

## 18. Pembaruan v2.3

**Gaji karyawan**
- Menu **Laporan** (pemilik) kini memuat kartu *Gaji & pendapatan karyawan* per bulan: komisi, pokok, tunjangan, bonus margin, absensi, total gaji, potongan kasbon, dan jumlah diterima, plus slip gaji dan total semua karyawan.
- Menu **Atur → Karyawan & gaji**: isi gaji pokok, tunjangan, bonus margin %, dan uang absensi **per orang**. Kosongkan kolomnya bila ingin mengikuti nilai umum di atasnya.
- **Kasbon:** isi *Cicilan / bulan* saat mencatat kasbon, lalu centang *Potong kasbon otomatis dari gaji* di Atur. Di Laporan muncul tulisan "akan dipotong", dan tombol **Terapkan potongan kasbon** mencatatnya sebagai cicilan. Tombol **Potong** tetap ada untuk potongan manual.

**Nota:** kolom **Diskon**, **Retur / refund**, dan **Klaim garansi**. Semuanya tercatat sebagai baris di nota dan laporan, dan ikut mengurangi omzet, laba, komisi, serta pajak.

**Tab Kas:** tutup kas harian (cash, TF, pengeluaran, kas awal, uang fisik, selisih) dengan cetak dan kirim ringkasan ke WA.

**Unit:** tile dan filter *Menginap lama* (batas hari diatur di Atur, bawaan 30).

**Tim → Akun Karyawan:** pemilik membuat akun karyawan sendiri (maks. 5), kirim undangan WA, reset perangkat, hapus. Karyawan langsung aktif tanpa key admin dan ikut berhenti bila langganan pemilik habis.

**Panel admin:** daftar *Langganan segera habis* (WA perpanjang, +30 hari) dan kartu *Backup Google Drive*.

**Memasang backup harian:** buka Apps Script, pilih fungsi `setupAwal`, klik Jalankan sekali, lalu Izinkan akses Drive. Atau pakai tombol di panel admin setelah izin itu diberikan. Salinan masuk ke folder KASIR BACKUP di Drive Anda.

## 19. Absen mandiri karyawan dan Dashboard staf (v2.4)

**Pemilik, sekali setup (menu Atur):**
1. Kartu **Absensi & lokasi toko**: berdiri di dalam toko, tekan **📍 Pakai lokasi saya sekarang**, atur **Radius** (bawaan 100 m), **Jam masuk**, **Toleransi telat**, dan **Jam pulang**, lalu **Simpan pengaturan**.
2. Pastikan karyawan sudah punya akun (Tim → Akun Karyawan). Di kartu **Karyawan & gaji**, pilih **Akun login absen** untuk tiap karyawan. Jika nama akun sama dengan nama karyawan, tertaut otomatis.
3. Opsi **Wajib absen di lokasi toko** bisa dimatikan bila tidak diperlukan.

**Karyawan:**
- Buka tab **Dashboard** (halaman pertama saat login). Izinkan lokasi di browser.
- Tekan **Absen Masuk** dan **Absen Pulang**. Tombol hanya berhasil bila HP berada dalam radius toko dan akurasi GPS cukup (maks. 120 m). Masuk lewat jam + toleransi tercatat TELAT; pulang sebelum jam pulang diberi catatan.
- Dashboard menampilkan hanya data miliknya: hak gaji bulan ini (komisi, pokok, tunjangan, bonus margin, uang absensi, potongan kasbon, perkiraan diterima), riwayat absensi (jam masuk/pulang/jarak), dan daftar komisi pekerjaan.
- Karyawan tidak bisa melihat gaji, kasbon, atau absensi karyawan lain, dan tidak bisa mengubah absen lewat jalur lain.

**Pemilik memantau:** Tim → Absensi & Bonus Rajin menampilkan jam masuk, pulang, dan jarak tiap karyawan. Pemilik tetap bisa mengoreksi status manual; data jam dan jarak tidak hilang.

**Batasan jujur:** GPS HP bisa dipalsukan dengan aplikasi lokasi palsu. Karena itu jarak, koordinat, dan akurasi dicatat di sheet absensi sebagai bukti. Tidak ada verifikasi swafoto. Aplikasi lokasi palsu biasanya meninggalkan pola janggal (jarak selalu 0 m, akurasi persis sama).


## Pembaruan nota & pesan WA
- Nomor WA disamarkan (0812****890) di nota cetak dan isi pesan.
- Kolom DP dan Kelengkapan unit di Nota Baru (bagian Pembayaran). DP hanya tampil di nota/pesan, tidak mengubah perhitungan kas/laporan.
- WAJIB: tempel Code.gs terbaru lalu Deploy > Manage deployments > Edit > New version, agar DP dan kelengkapan tersimpan.


## Pembaruan rev4
- DP masuk Kas pada tanggal nota; sisa masuk saat status Diambil (pilih CASH/TF). Laporan tetap mencatat omzet di tanggal nota.
- Tombol Label dan Foto pada daftar nota/unit, estimasi selesai, ketentuan 30 hari di nota dan pesan WA.
- Slip gaji bertanda tangan dan Cetak serah terima.
- WAJIB: tempel Code.gs baru, pilih fungsi setupAwal lalu Run (izinkan Drive), kemudian Deploy > Manage deployments > Edit > New version.

## Pembaruan rev5: hak akses
| Peran | Menu | Batasan |
|---|---|---|
| OWNER | semua | - |
| KASIR | Dashboard, Kasir, Unit, Keluar, Kas, Utang, Stok, Tim, Akun | tidak bisa hapus/batalkan, turunkan biaya/DP, ubah nota yang sudah diambil, ubah data lama |
| TEKNISI | Dashboard, Unit, Tim, Akun | hanya unit miliknya, ubah status sampai Selesai, nomor WA pelanggan disembunyikan |

Aturan diperiksa di server dan dicatat di sheet LOG (Atur > Riwayat aktivitas staf). WAJIB: tempel Code.gs baru lalu Deploy versi baru.


## rev6
- Kasir tidak bisa mengubah cara bayar nota lama.
- DP pada nota batal tetap tercatat di Kas; bila dikembalikan, catat sebagai Keluar.
- Nota kasir bertanggal lama (mis. offline) tetap disimpan dan ditandai CEK di LOG.


## rev7
- Kas: hasil tutup kas staf terkirim ke server; owner lihat lewat "Tutup kas semua staf".
- Kasir: tombol Ajukan (diskon/batal). Owner: tombol lonceng untuk setuju/tolak.
- Tombol Klaim pada nota diambil yang masih bergaransi, Unit menginap (menu Unit), riwayat pelanggan saat isi No WA, peringatan stok menipis.
- Backup harian: panel admin > Aktifkan backup harian.
- WAJIB: tempel Code.gs baru lalu Deploy versi baru.


## rev8: tanda tangan
- Pelanggan: coret di kolom pada form nota (digital), atau kosongkan untuk tanda tangan manual di kertas.
- Petugas: menu Akun > Tanda tangan saya, centang cetak otomatis.
- WAJIB tempel Code.gs baru dan Deploy versi baru.

## rev13
- Kolom password dihapus dari sheet MEMBER (migrasi otomatis + sheet cadangan), tombol/kolom password dihapus dari panel admin.
- Perbaikan baris MEMBER yang kolomnya bergeser (toko tidak terbaca, jumlah anggota 0).
- Sinkron otomatis: batas waktu 45 detik, percobaan ulang bertahap, sinkron saat online/buka aplikasi/fokus.
- Akun yang dibuatkan database toko tidak lagi tercatat sebagai karyawan toko lain.

- Perbaikan penting: kasir yang membuat nota BARU gagal sinkron (error server 'Cannot read properties of null'), sehingga antrean macet dan status Offline terus. Sudah diperbaiki; satu data bermasalah juga tidak lagi menahan antrean lain. Status merah kini menampilkan pesan error server.

## rev16: lebih simpel
- Di Apps Script cukup jalankan **setupAwal** (aman diulang). Fungsi ini sekaligus: menyiapkan sheet, merapikan MEMBER, meminta izin Drive untuk foto, memasang backup harian jam 02.00, dan merapikan tampilan PENGATURAN. Fungsi pasangBackupHarian dan izinFoto sudah digabung ke sini.
- Fungsi lain di daftar: doGet, doPost, onOpen berjalan otomatis; backupHarian = backup sekarang; bangunUlangSemuaLaporan = bangun ulang laporan bulanan bila perlu.
- Sheet **PENGATURAN** sekarang punya tabel ringkasan yang mudah dibaca di kolom D:E (identitas toko, perhitungan, gaji, absensi, pajak, karyawan). Itu hanya tampilan; ubah pengaturan lewat menu Atur di aplikasi. Kolom B (data sistem) diperkecil dan diberi warna abu.

## rev17: alur uang yang jelas
Laporan kini berbasis unit **Diambil**. Ditambah sheet STATUS UNIT dan KAS HARIAN, pilihan DP saat membatalkan nota, kas awal otomatis, dan Modal awal laci. Lihat bagian 0.F. Setelah menempel Code.gs baru: jalankan **setupAwal**, lalu Deploy → New version. Sheet bulanan lama akan dibangun ulang otomatis memakai aturan baru saat ada perubahan nota, atau jalankan **bangunUlangSemuaLaporan** sekali.

## rev19
1. **Pindah domain tanpa HWID berubah.** HWID dihitung dari kode acak yang tersimpan di browser, dan browser menyimpannya per alamat. Alamat baru = browser dianggap perangkat baru. Cara aman: di `config.js` versi yang masih ada di alamat lama isi `PINDAH_KE: "https://deroidservicepro.web.id/"`. Di layar login alamat lama muncul tombol **Buka alamat baru**, yang membawa kode perangkat sehingga HWID tetap sama. Untuk perangkat yang sudah terlanjur berubah: panel admin → Edit member → ganti HWID dengan yang tampil di layar login, atau **Reset HWID**.
2. Tulisan **Hubungi admin** di layar login sekarang bisa diketuk dan membuka WhatsApp admin berisi Gmail, No WA, dan HWID perangkat.
3. **Laporan:** kolom pertama sekarang **NO NOTA**, ditambah kolom **TGL NOTA** dan **STATUS UNIT** (aplikasi dan sheet bulanan). Kartu kuning "Unit belum diambil" punya daftar unit beserta statusnya.
4. **QR pembayaran berwarna.** Unggah gambar QRIS utuh (poster/screenshot) di Atur. Halaman lacak dan nota cetak menampilkannya berwarna seperti aslinya. Printer thermal otomatis memakai bagian QR-nya saja (hitam-putih). Anggota toko lain cukup mengunggah gambar QRIS mereka sendiri. Unggah ulang gambar QR agar versi warnanya tersimpan.
5. **Unit batal.** Di menu Unit ada kotak **Batal, unit masih di toko** dan **Batal, sudah dikembalikan ke pelanggan**; keduanya bisa diketuk. Tombol **Sudah dikembalikan** mencatat unit diserahkan kembali (kasir boleh). Pilihan status pada baris unit batal bisa dipakai untuk membuka nota lagi (misalnya pelanggan memutuskan lanjut servis). Sheet STATUS UNIT menulis "Dibatalkan, masih di toko" atau "Dibatalkan, sudah dikembalikan".
6. Tanggal selesai/diambil kini dijaga server: staf tidak bisa mengarang tanggal.
