<?php
require_once 'guard.php';
header('Content-Type: application/json; charset=utf-8');
require_once '../koneksi.php';
function fail_upload(string $message, int $code=400): void { http_response_code($code); echo json_encode(['status'=>'error','message'=>$message]); exit; }
function save_image(array $file, string $folder, string $prefix): string {
    if (!isset($file['tmp_name']) || $file['error'] !== UPLOAD_ERR_OK) fail_upload('Upload gambar gagal.');
    if ($file['size'] > 15 * 1024 * 1024) fail_upload('Ukuran setiap gambar maksimal 15 MB.');
    $finfo = new finfo(FILEINFO_MIME_TYPE); $mime = $finfo->file($file['tmp_name']);
    $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
    if (!isset($allowed[$mime]) || !getimagesize($file['tmp_name'])) fail_upload('Format gambar harus JPG, PNG, atau WEBP.');
    $base = __DIR__ . '/../uploads/manga/' . $folder;
    if (!is_dir($base) && !mkdir($base, 0755, true)) fail_upload('Folder upload tidak bisa dibuat.',500);
    $name = $prefix . '_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
    if (!move_uploaded_file($file['tmp_name'], $base . '/' . $name)) fail_upload('Gagal menyimpan gambar.',500);
    return 'uploads/manga/' . $folder . '/' . $name;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail_upload('Metode tidak diizinkan.',405);
$title = trim($_POST['title'] ?? ''); $genre = trim($_POST['genre'] ?? ''); $description = trim($_POST['description'] ?? '');
$chapterNumber = (int)($_POST['chapter_number'] ?? 1); $chapterTitle = trim($_POST['chapter_title'] ?? '');
if ($title === '' || $genre === '' || $chapterNumber < 1) fail_upload('Judul, genre, dan nomor chapter wajib diisi.');
if (!isset($_FILES['cover'])) fail_upload('Cover manga wajib diunggah.');
if (!isset($_FILES['pages']) || !is_array($_FILES['pages']['name']) || count($_FILES['pages']['name']) < 1) fail_upload('Pilih minimal satu halaman chapter.');
if (count($_FILES['pages']['name']) > 100) fail_upload('Maksimal 100 halaman dalam satu kali upload.');
$slug = 'm' . bin2hex(random_bytes(6));
$coverPath = save_image($_FILES['cover'], $slug, 'cover');
$conn->begin_transaction();
try {
    $stmt = $conn->prepare('INSERT INTO mangas (title, description, genre, cover, created_by) VALUES (?,?,?,?,?)');
    $uid = (int)$_SESSION['user_id']; $stmt->bind_param('ssssi',$title,$description,$genre,$coverPath,$uid); $stmt->execute(); $mangaId = $conn->insert_id;
    $stmt = $conn->prepare('INSERT INTO chapters (manga_id, chapter_number, title) VALUES (?,?,?)');
    $stmt->bind_param('iis',$mangaId,$chapterNumber,$chapterTitle); $stmt->execute(); $chapterId = $conn->insert_id;
    $pageStmt = $conn->prepare('INSERT INTO manga_pages (chapter_id, page_number, image_path) VALUES (?,?,?)');
    $count = count($_FILES['pages']['name']);
    for ($i=0; $i<$count; $i++) {
        $one = ['name'=>$_FILES['pages']['name'][$i], 'type'=>$_FILES['pages']['type'][$i], 'tmp_name'=>$_FILES['pages']['tmp_name'][$i], 'error'=>$_FILES['pages']['error'][$i], 'size'=>$_FILES['pages']['size'][$i]];
        $path = save_image($one, $slug . '/chapter-' . $chapterNumber, 'page-' . ($i+1));
        $pageNo = $i+1; $pageStmt->bind_param('iis',$chapterId,$pageNo,$path); $pageStmt->execute();
    }
    $conn->commit();
    echo json_encode(['status'=>'success','message'=>'Manga dan chapter berhasil diunggah.','manga_id'=>$mangaId,'pages'=>$count]);
} catch (Throwable $e) {
    $conn->rollback();
    http_response_code(500); echo json_encode(['status'=>'error','message'=>'Gagal menyimpan manga. Periksa batas upload PHP dan database.']);
}
