<!DOCTYPE html>
<html>
    <style>
        table {
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            border: 1px solid #333;
            padding: 8px 14px;
            text-align: center;
        }
        .changed {
            background-color: #8ed24b;
        }
    </style>
<body>
<?php
$A = [12, 4, 15, 9, 8, 16, 21, 25, 14, 10];
echo "<b>Початковий масив A:</b> ";
foreach ($A as $value) {
    echo $value." ";
}
echo "<br><br>";

$changed = [];

for ($i = 0; $i < count($A); $i++) {
    if ($i % 2 != 0) {
        $A[$i] = round(sqrt($A[$i]), 2);
        $changed[$i] = true;
    }
}

echo "<table>";
echo "<tr><th>Індекс</th>";
for ($i = 0; $i < count($A); $i++) {
    echo "<td>$i</td>";
}
echo "</tr>";

echo "<tr><th>Значення</th>";
for ($i = 0; $i < count($A); $i++) {
    if (isset($changed[$i])){//для перевірки індексу, чи було змінено число
        $class = ' class="changed"';
    }else{
        $class = '';
    }
    echo "<td$class>{$A[$i]}</td>";
}
echo "</tr>";
echo "</table>";
?>
</body>
</html>