<?php
// відкриваємо сесію
session_start();
if(!isset($_SESSION['logged_user'])){
    header("Location: index.php");
    exit;
}
?>
<html>
<body>
Вітаємо, <?php echo $_SESSION['logged_user']; ?>, ви перейшли на закриту сторінку сайта!!! :)
<button onclick="window.location.href='logout1.php'">Logout</button> 
</body>
</html> 