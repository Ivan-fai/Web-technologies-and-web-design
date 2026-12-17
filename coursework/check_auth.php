<?php
//check current user authorization status and role
session_start();
header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    echo json_encode([
        'authorized' => true,
        'role' => $_SESSION['role'] ?? 'user'
    ]);
} else {
    echo json_encode([
        'authorized' => false,
        'role' => null
    ]);
}