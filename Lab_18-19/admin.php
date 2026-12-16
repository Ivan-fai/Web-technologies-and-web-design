<?php
require_once 'db.php';
session_start();
//check admin access rights
if (!isset($_SESSION['user_id']) || ($_SESSION['role'] ?? '') !== 'admin') {
    http_response_code(403);
    echo json_encode(['status' => 'forbidden']);
    exit;
}

//transliterate product name into unique image filename
function generateReadableFileName($path, $productName, $extension)
{
    $translitMap = [
        'а' => 'a',  'б' => 'b',  'в' => 'v',  'г' => 'g',  'ґ' => 'g',
        'д' => 'd',  'е' => 'e',  'є' => 'ye', 'ж' => 'zh', 'з' => 'z',
        'и' => 'y',  'і' => 'i',  'ї' => 'yi', 'й' => 'y',  'к' => 'k',
        'л' => 'l',  'м' => 'm',  'н' => 'n',  'о' => 'o',  'п' => 'p',
        'р' => 'r',  'с' => 's',  'т' => 't',  'у' => 'u',  'ф' => 'f',
        'х' => 'kh', 'ц' => 'ts', 'ч' => 'ch', 'ш' => 'sh', 'щ' => 'shch',
        'ь' => '',   'ю' => 'yu', 'я' => 'ya', 'ъ' => '',   'ы' => 'y',
        'э' => 'e',  'ё' => 'yo'
    ];

    $slug = mb_strtolower(trim($productName), 'UTF-8');
    $slug = strtr($slug, $translitMap);
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
    $slug = trim($slug, '-');

    if ($slug === '') {
        $slug = 'product';
    }

    $path = $path ? rtrim($path, '/\\') . '/' : '';
    $timestamp = date('Y-m-d_H-i-s');
    $counter = 0;

    do {
        $suffix = $counter > 0 ? '_' . $counter : '';
        $name = $slug . '_' . $timestamp . $suffix . $extension;
        $fullPath = $path . $name;
        $counter++;
    } while (file_exists($fullPath));

    return $name;
}

$method = $_SERVER['REQUEST_METHOD'];

//load products and categories list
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

//create, update and delete actions
if ($method === 'POST') {
    $action = $_POST['action'] ?? '';

    //create new product record
    if ($action === 'create') {
        $name = trim($_POST['prod_name'] ?? '');
        $catid = (int) ($_POST['prod_category'] ?? 1);
        $manufacturer = trim($_POST['prod_manufacturer'] ?? '');
        $amount = (int) ($_POST['prod_amount'] ?? 0);
        $price = (float) ($_POST['prod_price'] ?? 0);
        $description = trim($_POST['prod_desc'] ?? '');

        if ($name === '' || $manufacturer === '' || $price < 0 || $amount < 0) {
            echo json_encode(['status' => 'error', 'message' => 'Перевірте коректність заповнення полів'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if (!isset($_FILES['prod_img']) || $_FILES['prod_img']['error'] !== UPLOAD_ERR_OK) {
            echo json_encode(['status' => 'error', 'message' => 'Помилка завантаження зображення'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $fileTmpName = $_FILES['prod_img']['tmp_name'];
        $fi = finfo_open(FILEINFO_MIME_TYPE);
        $mime = (string) finfo_file($fi, $fileTmpName);
        finfo_close($fi);

        if (strpos($mime, 'image') === false || filesize($fileTmpName) > 1024 * 1024 * 5) {
            echo json_encode(['status' => 'error', 'message' => 'Дозволені лише зображення до 5 МБ'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $imageInfo = getimagesize($fileTmpName);
        $extension = str_replace('jpeg', 'jpg', image_type_to_extension($imageInfo[2]));

        $uploadDir = __DIR__ . '/upload';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $savedFileName = generateReadableFileName($uploadDir, $name, $extension);
        $relativeImagePath = 'upload/' . $savedFileName;

        if (!move_uploaded_file($fileTmpName, $uploadDir . '/' . $savedFileName)) {
            echo json_encode(['status' => 'error', 'message' => 'Помилка збереження файлу'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stmt = mysqli_prepare($db, "INSERT INTO goods (namemodel, catid, manufacturer, amount, Image, price, description) VALUES (?, ?, ?, ?, ?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "sisisds", $name, $catid, $manufacturer, $amount, $relativeImagePath, $price, $description);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        echo json_encode(['status' => $ok ? 'ok' : 'error']);
        exit;
    }

    //update existing product record
    if ($action === 'update') {
        $id = (int) ($_POST['goodsid']);
        $name = trim($_POST['namemodel']);
        $catid = (int) ($_POST['catid']);
        $manufacturer = trim($_POST['manufacturer']);
        $price = (float) ($_POST['price']);
        $amount = (int) ($_POST['amount']);
        $description = trim($_POST['description']);

        if ($name === '' || $manufacturer === '' || $price < 0 || $amount < 0) {
            echo json_encode(['status' => 'error', 'message' => 'Перевірте коректність заповнення полів'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        if (isset($_FILES['prod_img']) && $_FILES['prod_img']['error'] === UPLOAD_ERR_OK) {
            $ext = strtolower(pathinfo($_FILES['prod_img']['name'], PATHINFO_EXTENSION));
            $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
            if (!in_array($ext, $allowed)) {
                echo json_encode(['status' => 'error', 'message' => 'Недопустимий формат зображення'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $uploadDir = __DIR__ . '/upload';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            $savedFileName = generateReadableFileName($uploadDir, $name, '.' . $ext);
            $newPath = 'upload/' . $savedFileName;
            move_uploaded_file($_FILES['prod_img']['tmp_name'], $uploadDir . '/' . $savedFileName);

            $stmt = mysqli_prepare($db, "UPDATE goods SET namemodel = ?, catid = ?, manufacturer = ?, price = ?, amount = ?, description = ?, Image = ? WHERE goodsid = ?");
            mysqli_stmt_bind_param($stmt, "sisdissi", $name, $catid, $manufacturer, $price, $amount, $description, $newPath, $id);
        } else {
            $stmt = mysqli_prepare($db, "UPDATE goods SET namemodel = ?, catid = ?, manufacturer = ?, price = ?, amount = ?, description = ? WHERE goodsid = ?");
            mysqli_stmt_bind_param($stmt, "sisdisi", $name, $catid, $manufacturer, $price, $amount, $description, $id);
        }

        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        echo json_encode(['status' => $ok ? 'ok' : 'error']);
        exit;
    }

    //delete product from database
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