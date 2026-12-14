<?php
session_start();
require_once 'db.php';

//deny access for unauthorized guests
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized', 'message' => 'Необхідна авторизація'], JSON_UNESCAPED_UNICODE);
    exit;
}

header('Content-Type: application/json');

//fetch all products with category names
$sql = "SELECT g.goodsid, g.namemodel, g.catid, c.catname, g.manufacturer, g.amount, g.Image, g.price, g.description 
        FROM goods g
        JOIN categories c ON g.catid = c.catid";
$result = mysqli_query($db, $sql);

$products = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $products[] = [
            'id' => (int)$row['goodsid'],
            'name' => $row['namemodel'],
            'catid' => (int)$row['catid'],
            'category' => $row['catname'], 
            'manufacturer' => $row['manufacturer'],
            'amount' => (int)$row['amount'],
            'image_path' => $row['Image'],
            'price' => (float)$row['price'],
            'description' => $row['description']
        ];
    }
}

echo json_encode($products, JSON_UNESCAPED_UNICODE);
?>