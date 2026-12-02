<!DOCTYPE html>
<html>
<body>
<?php
$a = 4;
$b = 5;

if ($a > $b) {
    $x = 2 * $a + $b;
} else if ($a == $b) {
    $x = -2;
} else {
    $x = ($a - 5) / $b;
}

echo "При a = $a та b = $b значення X = $x";
?>
</body>
</html>