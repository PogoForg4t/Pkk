<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
echo json_encode([
    'status' => 'success',
    'logged_in' => isset($_SESSION['user_id']),
    'user' => isset($_SESSION['user_id']) ? [
        'id' => (int)$_SESSION['user_id'],
        'username' => $_SESSION['username'] ?? '',
        'role' => $_SESSION['role'] ?? 'member'
    ] : null
]);
