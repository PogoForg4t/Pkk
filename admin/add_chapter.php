<?php
require_once 'guard.php'; header('Content-Type: application/json; charset=utf-8'); require_once '../koneksi.php';
function chapter_error($m,$c=400){http_response_code($c);echo json_encode(['status'=>'error','message'=>$m]);exit;}
if($_SERVER['REQUEST_METHOD']!=='POST')chapter_error('Metode tidak diizinkan.',405);
$mangaId=(int)($_POST['manga_id']??0);$number=(int)($_POST['chapter_number']??0);$title=trim($_POST['chapter_title']??'');
if(!$mangaId||$number<1||empty($_FILES['pages']['name'][0]))chapter_error('Pilih manga, isi nomor chapter, dan pilih halaman.');
if(count($_FILES['pages']['name'])>100)chapter_error('Maksimal 100 halaman.');
$stmt=$conn->prepare('SELECT id FROM mangas WHERE id=?');$stmt->bind_param('i',$mangaId);$stmt->execute();if(!$stmt->get_result()->num_rows)chapter_error('Manga tidak ditemukan.',404);
$stmt=$conn->prepare('SELECT id FROM chapters WHERE manga_id=? AND chapter_number=?');$stmt->bind_param('ii',$mangaId,$number);$stmt->execute();if($stmt->get_result()->num_rows)chapter_error('Nomor chapter tersebut sudah ada.');
$stmt=$conn->prepare('INSERT INTO chapters(manga_id,chapter_number,title) VALUES(?,?,?)');$stmt->bind_param('iis',$mangaId,$number,$title);$stmt->execute();$chapterId=$conn->insert_id;
$folder='m'.$mangaId.'/chapter-'.$number;$base=__DIR__.'/../uploads/manga/'.$folder;if(!is_dir($base))mkdir($base,0755,true);
$finfo=new finfo(FILEINFO_MIME_TYPE);$exts=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];$insert=$conn->prepare('INSERT INTO manga_pages(chapter_id,page_number,image_path) VALUES(?,?,?)');
for($i=0;$i<count($_FILES['pages']['name']);$i++){$tmp=$_FILES['pages']['tmp_name'][$i];if($_FILES['pages']['error'][$i]!==UPLOAD_ERR_OK||$_FILES['pages']['size'][$i]>15*1024*1024)chapter_error('Ada file gagal diunggah atau melebihi 15 MB.');$mime=$finfo->file($tmp);if(!isset($exts[$mime])||!getimagesize($tmp))chapter_error('Format halaman harus JPG, PNG, atau WEBP.');$name='page-'.($i+1).'-'.bin2hex(random_bytes(5)).'.'.$exts[$mime];if(!move_uploaded_file($tmp,$base.'/'.$name))chapter_error('Gagal menyimpan halaman.',500);$path='uploads/manga/'.$folder.'/'.$name;$page=$i+1;$insert->bind_param('iis',$chapterId,$page,$path);$insert->execute();}
echo json_encode(['status'=>'success','message'=>'Chapter berhasil ditambahkan.']);
