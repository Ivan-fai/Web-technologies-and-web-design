<html>
<head>
<title>
Змінні, що містять в собі імена інших змінних
</title>
</head>
<body>
<H1>
Змінні, що містять в собі імена інших змінних
</H1>

<?php
$apples=4;
$oranges=3;
$fruitname="oranges";
echo "Кількість апельсинів: ${$fruitname}.<BR>";
$fruitname="apples";
echo "Кількість яблук: ${$fruitname}.<BR>";
?>
</body>
</html>