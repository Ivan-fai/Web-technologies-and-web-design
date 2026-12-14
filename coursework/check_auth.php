<?php
//check current user authorization status and role
session_start();
header('Content-Type: application/json');
echo json_encode([
    'authorized' => isset($_SESSION['user_id']),
    'role' => $_SESSION['role'] ?? 'guest'
]);