<?php
if (session_status() !== PHP_SESSION_ACTIVE) session_start();
function require_admin(): void {
    if (!isset($_SESSION['user_id']) || ($_SESSION['role'] ?? 'member') !== 'admin') {
        http_response_code(403);
        $isApi = str_contains($_SERVER['SCRIPT_NAME'] ?? '', '.php') && basename($_SERVER['SCRIPT_NAME']) !== 'index.php';
        if ($isApi) {
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['status' => 'error', 'message' => 'Akses ditolak. Khusus Admin.']);
        } else {
            header('Location: ../index.html?admin=denied');
        }
        exit;
    }
}
require_admin();
