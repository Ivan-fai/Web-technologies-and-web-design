<?php
$sub = 'Ні';
if (!empty($_POST['discount_sub'])) {
    $sub = 'Так';
}

$registeredUser = [
    $_POST['reg_surname'],   
    $_POST['reg_name'],      
    $_POST['email'],        
    $_POST['password'],     
    $sub,                  
    date('H:i:s, d.m.Y')     
];
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Результат реєстрації</title>
    <link rel="stylesheet" href="auth-form.css">
</head>
<body>
    <div class="form-bg">
        <div class="form-container">
            <h2>Реєстрація успішна!</h2>
            <p><strong>Прізвище:</strong> <?php echo $registeredUser[0]; ?></p><br>
            <p><strong>Ім'я:</strong> <?php echo $registeredUser[1]; ?></p><br>
            <p><strong>Email:</strong> <?php echo $registeredUser[2]; ?></p><br>
            <p><strong>Розсилка на пошту:</strong> <?php echo $registeredUser[4]; ?></p><br>
            <p><strong>Час реєстрації:</strong> <?php echo $registeredUser[5]; ?></p>

            <hr class="form-divider">
            <p><strong>Вміст масиву $registeredUser:</strong></p>
            <?php
            for ($i = 0; $i < count($registeredUser); $i++) {
                echo $registeredUser[$i]."<br>";
            }
            ?>

            <div style="margin-top: 24px; text-align: center;">
                <a href="main.html?auth=1" style="display: block; padding: 12px 20px; background-color: #FF5722; color: #FFFFFF; text-decoration: none; font-weight: bold; border-radius: 4px; margin-bottom: 12px;">
                    Перейти на сайт
                </a>
                <a href="auth-form.html" class="back-link">Повернутися до форми</a>
            </div>
        </div>
    </div>
</body>
</html>