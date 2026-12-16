<?php
//load database credentials and establish connection
$config = require __DIR__.'/config.php';

$db = mysqli_connect($config['host'], $config['user'], $config['password']);
$a = mysqli_select_db($db, $config['name']);

if (!$db) {
    die("Помилка підключення до БД: " . mysqli_connect_error());
}
?>