<?php
require_once 'guard.php';
header('Content-Type: application/json; charset=utf-8');
require_once '../koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan.']);
    exit;
}

$id = (int)($_POST['id'] ?? 0);
if (!$id) {
    echo json_encode(['status' => 'error', 'message' => 'ID manga tidak valid.']);
    exit;
}

// Ambil path cover & halaman untuk menghapus file fisik di uploads/ (tidak menghapus folder bawaan assets/)
$stmt = $conn->prepare('SELECT cover FROM mangas WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
$manga = $stmt->get_result()->fetch_assoc();

if (!$manga) {
    echo json_encode(['status' => 'error', 'message' => 'Manga tidak ditemukan.']);
    exit;
}

// Ambil semua image_path halaman terkait
$pageStmt = $conn->prepare('SELECT mp.image_path FROM manga_pages mp INNER JOIN chapters c ON mp.chapter_id = c.id WHERE c.manga_id = ?');
$pageStmt->bind_param('i', $id);
$pageStmt->execute();
$pageRows = $pageStmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Hapus manga dari database (chapters & manga_pages ikut terhapus otomatis via ON DELETE CASCADE)
$delStmt = $conn->prepare('DELETE FROM mangas WHERE id = ?');
$delStmt->bind_param('i', $id);
$delStmt->execute();

if ($delStmt->affected_rows > 0) {
    // Hapus file fisik cover jika berasal dari folder uploads/
    if (strpos($manga['cover'], 'uploads/') === 0) {
        $coverFullPath = __DIR__ . '/../' . $manga['cover'];
        if (is_file($coverFullPath)) {
            @unlink($coverFullPath);
        }
    }

    // Hapus file fisik halaman chapter jika berasal dari folder uploads/
    $dirsToCheck = [];
    foreach ($pageRows as $p) {
        if (strpos($p['image_path'], 'uploads/') === 0) {
            $pageFullPath = __DIR__ . '/../' . $p['image_path'];
            if (is_file($pageFullPath)) {
                @unlink($pageFullPath);
            }
            $dirsToCheck[dirname($pageFullPath)] = true;
        }
    }

    // Bersihkan folder kosong di uploads/manga/
    foreach (array_keys($dirsToCheck) as $dir) {
        @rmdir($dir);
        @rmdir(dirname($dir));
    }

    echo json_encode(['status' => 'success', 'message' => 'Manga dan seluruh chapternya berhasil dihapus.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Gagal menghapus manga dari database.']);
}
