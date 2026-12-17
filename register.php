<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'koneksi.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan.']);
    exit;
}
$username = trim($_POST['username'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
if ($username === '' || $email === '' || $password === '') {
    echo json_encode(['status' => 'error', 'message' => 'Semua kolom wajib diisi!']);
    exit;
}
if (strlen($username) > 50 || strlen($email) > 100 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    echo json_encode(['status' => 'error', 'message' => 'Periksa username/email. Password minimal 8 karakter.']);
    exit;
}
$stmt = $conn->prepare('SELECT id FROM users WHERE username = ? OR email = ?');
$stmt->bind_param('ss', $username, $email);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Username atau email sudah terdaftar!']);
    exit;
}
$hash = password_hash($password, PASSWORD_DEFAULT);
// Role tidak pernah diambil dari input pendaftaran: akun baru selalu member.
$stmt = $conn->prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, 'member')");
$stmt->bind_param('sss', $username, $email, $hash);
echo $stmt->execute()
    ? json_encode(['status' => 'success', 'message' => 'Registrasi berhasil! Silakan login.'])
    : json_encode(['status' => 'error', 'message' => 'Gagal mendaftar, coba lagi.']);
