<?php
require_once 'guard.php'; header('Content-Type: application/json; charset=utf-8'); require_once '../koneksi.php';
$res=$conn->query('SELECT m.id,m.title,m.genre,m.cover,COUNT(DISTINCT c.id) AS chapters FROM mangas m LEFT JOIN chapters c ON c.manga_id=m.id GROUP BY m.id ORDER BY m.created_at DESC');
echo json_encode(['status'=>'success','data'=>$res->fetch_all(MYSQLI_ASSOC)]);
