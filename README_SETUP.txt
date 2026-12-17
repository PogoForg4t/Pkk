JOHN READER - VERSI ADMIN & UPLOAD MANGA
========================================

ISI FITUR
---------
- Login PHP Session dengan role admin/member dari database.
- Akun yang mendaftar otomatis menjadi member.
- Akun Yazids dipromosikan menjadi admin oleh setup_database.sql.
- Link Dashboard Admin hanya tampil untuk akun admin.
- Pemeriksaan akses admin dilakukan di server PHP, bukan localStorage.
- Upload manga baru dengan cover dan banyak halaman chapter pertama.
- Tambah chapter ke manga yang sudah diunggah.
- Urutan halaman otomatis diurutkan berdasarkan nama file secara natural.
- Tambah akun admin dari Dashboard.
- Daftar dan hapus manga yang diunggah melalui Dashboard.
- Sembilan koleksi manga lama dan tampilan utama tetap dipertahankan.

CARA MEMASANG DI XAMPP
---------------------
1. Ekstrak folder JohnReader ke C:\xampp\htdocs\
2. Jalankan Apache dan MySQL dari XAMPP Control Panel.
3. Buka phpMyAdmin: http://localhost/phpmyadmin
4. Pastikan database db_manga yang lama sudah ada dan tabel users masih ada.
5. Pilih database db_manga, lalu buka tab Import.
6. Import file setup_database.sql yang ada di folder JohnReader.
   Script ini menambah kolom role, menjadikan Yazids sebagai admin,
   dan membuat tabel mangas, chapters, serta manga_pages.
   Jalankan satu kali saja pada database yang belum memiliki kolom role.
7. Buka http://localhost/JohnReader/index.html
8. Login menggunakan akun Yazids dan password yang sebelumnya sudah kamu miliki.
9. Setelah login, klik Admin di navbar atau buka:
   http://localhost/JohnReader/admin/index.php

PENTING
-------
- Gunakan Apache XAMPP, jangan Live Server/Live Preview VS Code untuk menjalankan PHP.
  Alamat 127.0.0.1:3000 biasanya hanya menyajikan file statis dan tidak menjalankan PHP.
- koneksi.php memakai konfigurasi XAMPP bawaan: host localhost, user root,
  password kosong, database db_manga. Ubah sesuai konfigurasi MySQL milikmu bila berbeda.
- Password akun lama tidak diubah. Login tetap memverifikasi password hash yang tersimpan.
- Pastikan ekstensi PHP mysqli dan fileinfo aktif.
- Untuk upload halaman dalam jumlah banyak, buka file php.ini yang digunakan Apache
  lalu sesuaikan nilai berikut (restart Apache setelah mengubah):

  file_uploads = On
  upload_max_filesize = 16M
  post_max_size = 512M
  max_file_uploads = 120
  max_execution_time = 300
  max_input_time = 300

BATAS UPLOAD APLIKASI
---------------------
- Format gambar: JPG, PNG, WEBP.
- Maksimal ukuran satu gambar: 15 MB.
- Maksimal 100 halaman per upload chapter.
- Halaman diurutkan otomatis berdasarkan nama file (contoh: 1.jpg, 2.jpg, 10.jpg).
- Gunakan nama file yang berurutan agar urutan halaman sesuai.

CATATAN
-------
- Koleksi manga bawaan yang lama tetap berasal dari folder assets/manga dan kode katalog
  lama. Manga yang diunggah melalui Dashboard tersimpan di database dan folder uploads/manga.
- Fitur tambah/hapus pada Dashboard mengelola manga yang diunggah melalui database.
- Sebelum mengganti project lama, simpan backup folder project dan database db_manga.
