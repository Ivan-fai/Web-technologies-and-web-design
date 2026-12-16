<?php
// відкриваємо сесію
session_start();
if(isset($_SESSION['logged_user'])){
header("Location: secretplace.php");
exit;
}
?>
<html>
    <head>
        <title>Введіть пароль</title>
    </head>
<body>
<form action="authorize.php" method="post">
    Логін: <input type="text" name="user_name"><br>
    Пароль: <input type="password" name="user_pass"><br>
    <input type="submit" name="Submit">
</form>
</body>
</html>