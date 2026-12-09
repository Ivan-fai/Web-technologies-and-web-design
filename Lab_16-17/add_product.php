<?php
require_once 'db.php';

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

$prodName = trim($_POST['prod_name'] ?? '');
$catId = (int) ($_POST['prod_category'] ?? 1);
$prodManufacturer = trim($_POST['prod_manufacturer'] ?? '');
$prodAmount = (int) ($_POST['prod_amount'] ?? 0);
$prodPrice = (float) ($_POST['prod_price'] ?? 0);
$prodDesc = trim($_POST['prod_desc'] ?? '');

if (!isset($_FILES['prod_img'])) {
    die('Файл зображення не завантажено');
}

$fileTmpName = $_FILES['prod_img']['tmp_name'];
$errorCode = $_FILES['prod_img']['error'];

if ($errorCode !== UPLOAD_ERR_OK || !is_uploaded_file($fileTmpName)) {
    die('Помилка під час завантаження файлу. Код помилки: ' . $errorCode);
}

$fi = finfo_open(FILEINFO_MIME_TYPE);
$mime = (string) finfo_file($fi, $fileTmpName);
finfo_close($fi);

if (strpos($mime, 'image') === false) {
    die('Можна завантажувати лише зображення');
}

if (filesize($fileTmpName) > 1024 * 1024 * 5) {
    die('Розмір зображення не може перевищувати 5 Мбайт');
}

$imageInfo = getimagesize($fileTmpName);
$extension = image_type_to_extension($imageInfo[2]);
$format = str_replace('jpeg', 'jpg', $extension);

$uploadDir = __DIR__ . '/upload';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$savedFileName = generateReadableFileName($uploadDir, $prodName, $format);
$destinationPath = $uploadDir . '/' . $savedFileName;

if (!move_uploaded_file($fileTmpName, $destinationPath)) {
    die('Помилка запису файлу на диск');
}

$relativeImagePath = 'upload/' . $savedFileName;

//додавання нового товару в бд
$stmt = mysqli_prepare($db, "INSERT INTO goods (namemodel, catid, manufacturer, amount, Image, price, description) VALUES (?, ?, ?, ?, ?, ?, ?)");
mysqli_stmt_bind_param($stmt, "sisisds", $prodName, $catId, $prodManufacturer, $prodAmount, $relativeImagePath, $prodPrice, $prodDesc);

if (!mysqli_stmt_execute($stmt)) {
    die("Помилка додавання в БД: " . mysqli_error($db));
}
mysqli_stmt_close($stmt);

$catQuery = mysqli_query($db, "SELECT catname FROM categories WHERE catid = $catId");
$catRow = mysqli_fetch_assoc($catQuery);
$categoryName = $catRow ? $catRow['catname'] : 'Не вказано';
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Товар додано в БД</title>
    <link rel="stylesheet" href="admin.css">
</head>
<body>
    <div class="admin-container">
        <div class="admin-form-box">
            <h2>Новий товар успішно додано до бази даних!</h2>
            <p><strong>Назва товару:</strong> <?php echo htmlspecialchars($prodName); ?></p><br>
            <p><strong>Категорія:</strong> <?php echo htmlspecialchars($categoryName); ?></p><br>
            <p><strong>Виробник:</strong> <?php echo htmlspecialchars($prodManufacturer); ?></p><br>
            <p><strong>Кількість на складі:</strong> <?php echo $prodAmount; ?> шт.</p><br>
            <p><strong>Ціна:</strong> <?php echo number_format($prodPrice, 2, '.', ' '); ?> грн</p><br>
            <p><strong>Опис:</strong> <?php echo htmlspecialchars($prodDesc); ?></p><br>
            <p><strong>Шлях до зображення:</strong> <?php echo $relativeImagePath; ?></p><br>
            <img src="<?php echo $relativeImagePath; ?>" alt="" style="max-width: 180px; border-radius: 6px; border: 1px solid #444;">
            <br><br>
            <a href="admin.html" class="nav-btn">Назад до панелі адміністратора</a>
        </div>
    </div>
</body>
</html>