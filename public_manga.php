<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'koneksi.php';
$sql = "SELECT m.id, m.title, m.description, m.genre, m.cover, c.id AS chapter_id, c.chapter_number, c.title AS chapter_title
        FROM mangas m LEFT JOIN chapters c ON c.id = (
          SELECT c2.id FROM chapters c2 WHERE c2.manga_id = m.id ORDER BY c2.chapter_number ASC, c2.id ASC LIMIT 1
        ) ORDER BY m.created_at DESC";
$result = $conn->query($sql);
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        'id' => 'db-' . (int)$row['id'],
        'dbId' => (int)$row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'genre' => $row['genre'],
        'cover' => $row['cover'],
        'chapter' => $row['chapter_id'] ? ('Chapter ' . $row['chapter_number'] . ($row['chapter_title'] ? ' - ' . $row['chapter_title'] : '')) : 'Belum ada chapter'
    ];
}
echo json_encode(['status' => 'success', 'data' => $data]);
