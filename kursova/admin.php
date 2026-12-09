<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

//зчитування списку товарів
if ($method === 'GET') {
    $products = [];
    $sql = "SELECT g.goodsid, g.namemodel, g.catid, c.catname, g.manufacturer, g.amount, g.Image, g.price, g.description
            FROM goods g
            JOIN categories c ON g.catid = c.catid
            ORDER BY g.goodsid DESC";
    $res = mysqli_query($db, $sql);
    if ($res) {
        while ($row = mysqli_fetch_assoc($res)) {
            $products[] = $row;
        }
    }

    $categories = [];
    $catRes = mysqli_query($db, "SELECT catid, catname FROM categories ORDER BY catid ASC");
    if ($catRes) {
        while ($row = mysqli_fetch_assoc($catRes)) {
            $categories[] = $row;
        }
    }

    echo json_encode([
        'status' => 'ok',
        'products' => $products,
        'categories' => $categories
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

//редагування або видалення інформації
if ($method === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'update') {
        $id = (int) ($_POST['goodsid'] ?? 0);
        $amount = (int) ($_POST['amount'] ?? 0);
        $price = (float) ($_POST['price'] ?? 0);

        $stmt = mysqli_prepare($db, "UPDATE goods SET amount = ?, price = ? WHERE goodsid = ?");
        mysqli_stmt_bind_param($stmt, "idi", $amount, $price, $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        echo json_encode(['status' => $ok ? 'ok' : 'error']);
        exit;
    }

    if ($action === 'delete') {
        $id = (int) ($_POST['goodsid'] ?? 0);

        $stmt = mysqli_prepare($db, "DELETE FROM goods WHERE goodsid = ?");
        mysqli_stmt_bind_param($stmt, "i", $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        echo json_encode(['status' => $ok ? 'ok' : 'error']);
        exit;
    }
}

?>