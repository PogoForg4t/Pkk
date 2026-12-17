<?php
require_once 'guard.php';
header('Content-Type: application/json; charset=utf-8');
require_once '../koneksi.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['status'=>'error','message'=>'Metode tidak diizinkan.']); exit; }
$username = trim($_POST['username'] ?? ''); $email = trim($_POST['email'] ?? ''); $password = $_POST['password'] ?? '';
if ($username === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || strlen($username) > 50) { echo json_encode(['status'=>'error','message'=>'Isi data dengan benar. Password minimal 8 karakter.']); exit; }
$stmt = $conn->prepare('SELECT id FROM users WHERE username = ? OR email = ?'); $stmt->bind_param('ss',$username,$email); $stmt->execute();
if ($stmt->get_result()->num_rows) { echo json_encode(['status'=>'error','message'=>'Username atau email sudah digunakan.']); exit; }
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (username,email,password,role) VALUES (?,?,?,'admin')"); $stmt->bind_param('sss',$username,$email,$hash);
echo $stmt->execute() ? json_encode(['status'=>'success','message'=>'Admin baru berhasil ditambahkan.']) : json_encode(['status'=>'error','message'=>'Gagal menambahkan Admin.']);
