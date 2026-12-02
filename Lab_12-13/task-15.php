<?php
echo trim("Життя прекрасне"),"<br>";
echo substr("Життя прекрасне",6,9),"<br>";
$x = "Hello";
echo "кількість літер у слові Hello=", strlen($x),"<br>";
echo ucfirst("життя прекрасне"),"<br>";
echo substr_replace("Життя прекрасне","чудове",6,9),"<br>";
echo strtoupper("життя прекрасне"),"<br>";
echo chr(65), chr(67), chr(69),"<br>";
$appl="яблук";
$kol=10;
$format="Вчора я купив %2\$d стиглих %1\$s в магазині неподалік від власного будинку <br>
Сьогодні 5 %1\$s я віддав сестрі. Завтра, скоріш за все, куплю %2\$d апельсинів <br>";
printf($format, $appl,$kol);
$number = 362525200;
echo sprintf("%.2e <br>", $number);
$money=2.5;
echo $money, "<br>";
$formatted = sprintf("%01.2f  <br>", $money );
echo $formatted;
$float=1.23456;
echo $float, "\n";
echo strval($float);
?>