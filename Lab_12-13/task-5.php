<?php
echo "Визначення типів змінних <br>";
$a = 121;
$b = "abc";
$c = TRUE;
echo $a." - ";
echo gettype($a)."<br>";
echo $b." - ";
echo gettype($b)."<br>";
echo $c." - ";
echo gettype($c)."<br>";
?>