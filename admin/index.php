<?php
require_once 'guard.php';
require_once '../koneksi.php';
// Periksa apakah database setup sudah dijalankan sebelum membaca statistik.
$requiredTables = ['users', 'mangas', 'chapters', 'manga_pages'];
foreach ($requiredTables as $table) {
    $check = $conn->query("SHOW TABLES LIKE '" . $conn->real_escape_string($table) . "'");
    if (!$check || $check->num_rows === 0) {
        http_response_code(500);
        die('<!DOCTYPE html><html lang="id"><meta charset="UTF-8"><title>Setup Database</title><body style="font-family:Arial;background:#111;color:#eee;padding:40px"><h2>Database belum disiapkan</h2><p>Tabel <b>' . htmlspecialchars($table) . '</b> belum ditemukan di database <b>db_manga</b>.</p><ol><li>Buka phpMyAdmin.</li><li>Pilih database <b>db_manga</b>.</li><li>Buka tab <b>Import</b>.</li><li>Import file <b>setup_database.sql</b> dari folder JohnReader.</li><li>Refresh halaman Admin.</li></ol></body></html>');
    }
}

$mangaResult = $conn->query('SELECT COUNT(*) AS total FROM mangas');
$userResult = $conn->query('SELECT COUNT(*) AS total FROM users');
$adminResult = $conn->query("SELECT COUNT(*) AS total FROM users WHERE role='admin'");
if (!$mangaResult || !$userResult || !$adminResult) {
    http_response_code(500);
    die('Gagal membaca statistik database: ' . htmlspecialchars($conn->error));
}
$mangaCount = (int)$mangaResult->fetch_assoc()['total'];
$userCount = (int)$userResult->fetch_assoc()['total'];
$adminCount = (int)$adminResult->fetch_assoc()['total'];
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Dashboard - John Reader</title>
<link rel="stylesheet" href="../index.css"><link rel="stylesheet" href="admin.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body class="dark-theme">
<header class="navbar admin-navbar"><a class="logo" href="../index.html" style="text-decoration:none">John<span>Reader</span> <small> / Admin</small></a><div class="admin-nav"><span><i class="fa-solid fa-shield-halved"></i> <?= htmlspecialchars($_SESSION['username']) ?></span><a href="../index.html">Lihat Website</a><button id="adminLogout" class="btn-login">Logout</button></div></header>
<main class="admin-shell">
  <section class="admin-heading"><div><p class="eyebrow">CONTROL PANEL</p><h1>Dashboard Admin</h1><p>Kelola koleksi manga dan akun John Reader.</p></div><span class="admin-pill"><i class="fa-solid fa-lock"></i> Admin Access</span></section>
  <section class="stats-grid">
    <article class="stat-card"><i class="fa-solid fa-book"></i><span>Total Manga</span><strong><?= $mangaCount ?></strong></article>
    <article class="stat-card"><i class="fa-solid fa-users"></i><span>Total Pengguna</span><strong><?= $userCount ?></strong></article>
    <article class="stat-card"><i class="fa-solid fa-user-shield"></i><span>Total Admin</span><strong><?= $adminCount ?></strong></article>
  </section>
  <section class="admin-columns">
    <div class="admin-panel">
      <div class="panel-title"><div><h2><i class="fa-solid fa-cloud-arrow-up"></i> Upload Manga Baru</h2><p>Cover dan halaman chapter pertama.</p></div></div>
      <form id="mangaForm" enctype="multipart/form-data">
        <label>Judul Manga<input name="title" maxlength="180" required placeholder="Contoh: Manga Baru"></label>
        <label>Genre<input name="genre" maxlength="180" required placeholder="Action, Adventure, Fantasy"></label>
        <label>Deskripsi<textarea name="description" rows="3" placeholder="Deskripsi singkat manga"></textarea></label>
        <div class="form-two"><label>Nomor Chapter Pertama<input name="chapter_number" type="number" min="1" value="1" required></label><label>Judul Chapter<input name="chapter_title" placeholder="Awal Petualangan"></label></div>
        <label>Cover Manga <small>JPG, PNG, WEBP · maks. 15 MB</small><input name="cover" type="file" accept="image/jpeg,image/png,image/webp" required></label>
        <label>Halaman Chapter <small>Pilih beberapa gambar sekaligus. Urutkan nama file sebelum upload.</small><input name="pages[]" type="file" accept="image/jpeg,image/png,image/webp" multiple required></label>
        <button class="primary-action" type="submit"><i class="fa-solid fa-upload"></i> Upload Manga</button><p class="form-message" id="mangaMessage"></p>
      </form>
    </div>
    <div class="admin-panel">
      <div class="panel-title"><div><h2><i class="fa-solid fa-layer-group"></i> Tambah Chapter</h2><p>Tambahkan chapter pada manga yang sudah ada.</p></div></div>
      <form id="chapterForm" enctype="multipart/form-data">
        <label>Pilih Manga<select name="manga_id" id="chapterMangaSelect" required><option value="">Memuat manga...</option></select></label>
        <div class="form-two"><label>Nomor Chapter<input name="chapter_number" type="number" min="1" required></label><label>Judul Chapter<input name="chapter_title" placeholder="Opsional"></label></div>
        <label>Halaman Chapter <small>Pilih beberapa gambar sekaligus · maksimal 100 halaman</small><input name="pages[]" type="file" accept="image/jpeg,image/png,image/webp" multiple required></label>
        <button class="primary-action" type="submit"><i class="fa-solid fa-plus"></i> Tambah Chapter</button><p class="form-message" id="chapterMessage"></p>
      </form>
      <div class="panel-divider"></div>
      <div class="panel-title"><div><h2><i class="fa-solid fa-user-plus"></i> Tambah Admin</h2><p>Akun baru langsung memiliki role Admin.</p></div></div>
      <form id="adminForm">
        <label>Username<input name="username" maxlength="50" required></label>
        <label>Email<input name="email" type="email" maxlength="100" required></label>
        <label>Password<input name="password" type="password" minlength="8" required></label>
        <button class="secondary-action" type="submit">Buat Akun Admin</button><p class="form-message" id="adminMessage"></p>
      </form>
    </div>
  </section>
  <section class="admin-panel manga-management"><div class="panel-title"><div><h2><i class="fa-solid fa-list"></i> Manga yang Diunggah</h2><p>Daftar manga yang tersimpan di database.</p></div><button id="refreshManga" class="refresh-button"><i class="fa-solid fa-rotate"></i> Refresh</button></div><div id="mangaList" class="manga-list"><p>Memuat data...</p></div></section>
</main>
<script src="admin.js"></script>
</body></html>
