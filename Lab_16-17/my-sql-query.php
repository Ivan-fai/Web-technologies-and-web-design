<html>
<head>
    <meta charset="UTF-8">
    <title>Додавання запису до таблиці</title>
</head>
<body>
<?php
$filename = 'my_sql_settnigs.txt';
$password = file_exists($filename) ? trim(file_get_contents($filename)) : '';

$db = mysqli_connect("localhost", "root", $password);
$a = mysqli_select_db($db, "web");

if (!$a) {
    die("Помилка вибору БД!");
}

echo "<h3>Інформація про автомобілі після додавання запису</h3>";

mysqli_query($db, "INSERT IGNORE INTO `auto` (`key`, `marka`, `year`, `color`, `cost`) VALUES ('A7', 'BMW', '2007-01-11', 'grey', 30000)");

table("SELECT * FROM `auto`", $db);

function table($ggg, $db) {
    $result = mysqli_query($db, $ggg);

    if (!$result) {
        echo "error!";
        return;
    }

    echo "<table border='3'>";
    $p = 1;

    while ($myrow = mysqli_fetch_array($result, MYSQLI_ASSOC)) {
        if ($p == 1) {
            echo "<tr>";
            foreach ($myrow as $ind => $buf) {
                echo "<td>$ind</td>";
            }
            echo "</tr>";
            $p = 2;
        }

        echo "<tr>";
        foreach ($myrow as $buf) {
            echo "<td>$buf</td>";
        }
        echo "</tr>";
    }
    echo "</table>";
}
?>
</body>
</html>