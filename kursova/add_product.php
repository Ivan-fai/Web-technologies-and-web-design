<?php
$categoryName = 'Силове обладнання';
if ($_POST['prod_category'] === 'cardio') {
    $categoryName = 'Кардіо та фітнес';
}

$newProduct = [
    $_POST['prod_name'],            
    $categoryName,                  
    $_POST['prod_manufacturer'],    
    $_POST['prod_amount'],          
    $_POST['prod_img']              
];
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Товар додано</title>
    <link rel="stylesheet" href="admin.css">
</head>
<body>
    <div class="admin-container">
        <div class="admin-form-box">
            <h2>Новий товар успішно додано!</h2>
            <p><strong>Назва товару:</strong> <?php echo $newProduct[0]; ?></p><br>
            <p><strong>Категорія:</strong> <?php echo $newProduct[1]; ?></p><br>
            <p><strong>Виробник:</strong> <?php echo $newProduct[2]; ?></p><br>
            <p><strong>Кількість на складі:</strong> <?php echo $newProduct[3]; ?> шт.</p><br>
            <p><strong>Шлях до зображення:</strong> <?php echo $newProduct[4]; ?></p>

            <hr style="border-color: #333333; margin: 20px 0;">
            <p><strong>Вміст масиву $newProduct:</strong></p>
            <?php
            for ($i = 0; $i < count($newProduct); $i++) {
                echo $newProduct[$i]."<br>";
            }
            ?>

            <br>
            <a href="admin.html" class="nav-btn">Назад</a>
        </div>
    </div>
</body>
</html>