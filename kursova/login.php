<?php
$role = 'Користувач';
if ($_POST['email'] === 'admin_company@gmail.com' && $_POST['password'] === 'admin') {
    $role = 'Адміністратор';
}

$loginData = [
    $_POST['email'],        
    $_POST['password'],     
    $role,                  
    date('H:i:s, d.m.Y')   
];
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Результат авторизації</title>
    <link rel="stylesheet" href="auth-form.css">
</head>
<body>
    <div class="form-bg">
        <div class="form-container">
            <h2>Авторизація успішна!</h2>
            <p><strong>Email:</strong> <?php echo $loginData[0]; ?></p><br>
            <p><strong>Роль у системі:</strong> <?php echo $loginData[2]; ?></p><br>
            <p><strong>Час входу:</strong> <?php echo $loginData[3]; ?></p>

            <hr class="form-divider">
            <p><strong>Вміст масиву $loginData:</strong></p>
            <?php
            for ($i = 0; $i < count($loginData); $i++) {
                echo $loginData[$i]."<br>";
            }
            ?>

            <?php
            $nextPage = 'main.html?auth=1';
            $nextText = 'Перейти на сайт';
            if ($role === 'Адміністратор') {
                $nextPage = 'admin.html?auth=1';
                $nextText = 'Перейти в панель адміністратора';
            }
            ?>

            <div style="margin-top: 24px; text-align: center;">
                <a href="<?php echo $nextPage; ?>" style="display: block; padding: 12px 20px; background-color: #FF5722; color: #FFFFFF; text-decoration: none; font-weight: bold; border-radius: 4px; margin-bottom: 12px;">
                    <?php echo $nextText; ?>
                </a>
                <a href="auth-form.html" class="back-link">Повернутися до форми</a>
            </div>
        </div>
    </div>
</body>
</html>