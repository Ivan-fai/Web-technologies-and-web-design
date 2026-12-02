<!DOCTYPE html>
<html>
<body>
<?php
$sum = 0;
for($i = 500;$i<=1000;$i++){
    if ($i % 5 == 0) {
        $sum += $i;
    }
}
echo "Сума натуральних чисел, кратних 5, в діапазоні (500,1000) = ".$sum;
?>
</body>
</html>