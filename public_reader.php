<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'koneksi.php';
$mangaId = filter_input(INPUT_GET, 'manga', FILTER_VALIDATE_INT);
if (!$mangaId) { http_response_code(400); echo json_encode(['status'=>'error','message'=>'Manga tidak valid.']); exit; }
$stmt = $conn->prepare('SELECT id, title, cover FROM mangas WHERE id = ?');
$stmt->bind_param('i', $mangaId); $stmt->execute();
$manga = $stmt->get_result()->fetch_assoc();
if (!$manga) { http_response_code(404); echo json_encode(['status'=>'error','message'=>'Manga tidak ditemukan.']); exit; }
$stmt = $conn->prepare('SELECT id, chapter_number, title FROM chapters WHERE manga_id = ? ORDER BY chapter_number ASC, id ASC');
$stmt->bind_param('i', $mangaId); $stmt->execute(); $chapters = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
$chapterId = filter_input(INPUT_GET, 'chapter', FILTER_VALIDATE_INT);
if (!$chapterId && $chapters) $chapterId = (int)$chapters[0]['id'];
$pages = [];
if ($chapterId) {
    $stmt = $conn->prepare('SELECT image_path FROM manga_pages WHERE chapter_id = ? AND chapter_id IN (SELECT id FROM chapters WHERE manga_id = ?) ORDER BY page_number ASC');
    $stmt->bind_param('ii', $chapterId, $mangaId); $stmt->execute();
    $pages = array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'image_path');
}
echo json_encode(['status'=>'success','manga'=>$manga,'chapters'=>$chapters,'selected_chapter'=>$chapterId,'pages'=>$pages]);
