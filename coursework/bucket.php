<?php
session_start();
require_once 'db.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized']);
    exit;
}

$userId = (int)$_SESSION['user_id'];
$action = $_POST['action'] ?? $_GET['action'] ?? '';

//loading bucket page
if ($action === 'load') {
    $sql = "SELECT c.goods_id AS id, c.quantity, g.namemodel AS name, cat.catname AS category, g.price 
            FROM cart c
            JOIN goods g ON c.goods_id = g.goodsid
            JOIN categories cat ON g.catid = cat.catid
            WHERE c.user_id = ?";
    $stmt = mysqli_prepare($db, $sql);
    mysqli_stmt_bind_param($stmt, "i", $userId);
    mysqli_stmt_execute($stmt);
    $res = mysqli_stmt_get_result($stmt);
    $items = mysqli_fetch_all($res, MYSQLI_ASSOC);
    mysqli_stmt_close($stmt);

    echo json_encode(['status' => 'ok', 'items' => $items], JSON_UNESCAPED_UNICODE);
    exit;
}

//add product in bucket
if ($action === 'add') {
    $goodsId = (int)($_POST['goods_id']);

    $stmt = mysqli_prepare($db, "SELECT g.amount, COALESCE(c.quantity, 0) AS in_cart 
                                 FROM goods g 
                                 LEFT JOIN cart c ON g.goodsid = c.goods_id AND c.user_id = ? 
                                 WHERE g.goodsid = ?");
    mysqli_stmt_bind_param($stmt, "ii", $userId, $goodsId);
    mysqli_stmt_execute($stmt);
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    mysqli_stmt_close($stmt);

    if (!$row || $row['in_cart'] + 1 > $row['amount']) {
        echo json_encode(['status' => 'error', 'message' => 'Недостатньо товару на складі']);
        exit;
    }

    $stmt = mysqli_prepare($db, "INSERT INTO cart (user_id, goods_id, quantity) VALUES (?, ?, 1) 
                                 ON DUPLICATE KEY UPDATE quantity = quantity + 1");
    mysqli_stmt_bind_param($stmt, "ii", $userId, $goodsId);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    echo json_encode(['status' => 'ok']);
    exit;
}

//delete from cart
if ($action === 'remove') {
    $goodsId = (int)($_POST['goods_id']);

    $stmt = mysqli_prepare($db, "UPDATE cart SET quantity = quantity - 1 WHERE user_id = ? AND goods_id = ? AND quantity > 1");
    mysqli_stmt_bind_param($stmt, "ii", $userId, $goodsId);
    mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);
    mysqli_stmt_close($stmt);

    if ($affected === 0) {
        $stmt = mysqli_prepare($db, "DELETE FROM cart WHERE user_id = ? AND goods_id = ?");
        mysqli_stmt_bind_param($stmt, "ii", $userId, $goodsId);
        mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
    }

    echo json_encode(['status' => 'ok']);
    exit;
}

//placing an order
if ($action === 'checkout') {
    mysqli_begin_transaction($db);//use transaction
    try {
        $stmt = mysqli_prepare($db, "SELECT c.goods_id, c.quantity, g.amount, g.namemodel 
                                     FROM cart c 
                                     JOIN goods g ON c.goods_id = g.goodsid 
                                     WHERE c.user_id = ? FOR UPDATE");
        mysqli_stmt_bind_param($stmt, "i", $userId);
        mysqli_stmt_execute($stmt);
        $items = mysqli_fetch_all(mysqli_stmt_get_result($stmt), MYSQLI_ASSOC);
        mysqli_stmt_close($stmt);

        if (empty($items)) {
            throw new Exception("Кошик порожній");
        }

        foreach ($items as $item) {
            if ($item['quantity'] > $item['amount']) {
                throw new Exception("Товару {$item['namemodel']} залишилось лише {$item['amount']} шт.");
            }
            $upd = mysqli_prepare($db, "UPDATE goods SET amount = amount - ? WHERE goodsid = ?");
            mysqli_stmt_bind_param($upd, "ii", $item['quantity'], $item['goods_id']);
            mysqli_stmt_execute($upd);
            mysqli_stmt_close($upd);
        }

        $del = mysqli_prepare($db, "DELETE FROM cart WHERE user_id = ?");
        mysqli_stmt_bind_param($del, "i", $userId);
        mysqli_stmt_execute($del);
        mysqli_stmt_close($del);

        mysqli_commit($db);
        echo json_encode(['status' => 'ok']);
    } catch (Exception $e) {
        mysqli_rollback($db);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
    }
    exit;
}