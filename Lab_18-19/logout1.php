<?php
session_start();
$_SESSION = [];
session_destroy();
?>

<html>
    <body>
        <p>Ви вийшли із облікового запису</p>
        <button onclick="window.location.href='index.php'">Повернутися на головну</button>
        </p>
    </body>
</html>