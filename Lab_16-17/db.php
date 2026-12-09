<?php
$filename = __DIR__.'/my_sql_settnigs.txt';
$password = file_exists($filename) ? trim(file_get_contents($filename)) : '';

$db = mysqli_connect("localhost", "root", $password);
$a = mysqli_select_db($db, "fitness_shop");

if (!$db) {
    die("Помилка підключення до БД: " . mysqli_connect_error());
}

?>