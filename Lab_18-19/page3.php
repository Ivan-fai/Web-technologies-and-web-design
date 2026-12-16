<?php
// ініціюємо сесію
session_start();
// знищуємо  змінну test
unset($_SESSION['test']);
echo $_SESSION['test'] ?? 'Variable "test" doesn`t exist';
// знищуємо сесію
session_destroy();
?>