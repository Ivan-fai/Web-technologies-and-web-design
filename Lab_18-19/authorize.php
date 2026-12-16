<?php
// відкриваємо сесію
session_start();
// чи дані були відправлені формою?
if(($_POST["user_name"]=="user")&&($_POST["user_pass"]=="111")){
// запам’ятовуємо ім’я користувача
$_SESSION['logged_user']= $_POST["user_name"];
header("Location: secretplace.php");
exit;
}
//якщо будуть введені неправильні дані користувач одержить повідомлення про помилку
?>
<html>
<body>Ви ввели неправильний пароль!</body>
</html>