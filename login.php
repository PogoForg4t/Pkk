<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan.']);
    exit;
}
$username = trim($_POST['username'] ?? '');
$password = $_POST['password'] ?? '';
if ($username === '' || $password === '') {
    echo json_encode(['status' => 'error', 'message' => 'Username dan password wajib diisi!']);
    exit;
}
$stmt = $conn->prepare('SELECT id, username, password, role FROM users WHERE username = ? OR email = ? LIMIT 1');
$stmt->bind_param('ss', $username, $username);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
if ($user && password_verify($password, $user['password'])) {
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['role'] = $user['role'] ?? 'member';
    echo json_encode(['status' => 'success', 'message' => 'Login berhasil!', 'username' => $user['username'], 'role' => $_SESSION['role']]);
    exit;
}
echo json_encode(['status' => 'error', 'message' => 'Username atau password salah!']);
