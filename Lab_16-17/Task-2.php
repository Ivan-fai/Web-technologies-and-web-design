<html>
<head>
<title> інформація про автомобілі</title>
</head>
<?php
$filename = 'my_sql_settnigs.txt';
if (file_exists($filename)){
    $password = file_get_contents($filename); 
}
$db = mysqli_connect("localhost","root",$password);
$a= mysqli_select_db($db,"web");

if ($a) {echo "";} else {echo "error!";}
echo "<h3>Інформація про автомобілі</h3>";
$ggg= 'SELECT * From auto';
$result = mysqli_query ($db,$ggg);
if ($result) {echo "";} else {echo "error!";} echo "<table border=3>"; $p=1;
while ($myrow = mysqli_fetch_array($result,MYSQLI_ASSOC)) {

if ($p == 1) {
    echo"<tr>";
    foreach ($myrow as $ind => $buf){echo
    "<td>$ind</td>";}
    echo"</tr>";
    $p=2;
}

echo "<tr>";
foreach ($myrow as $buf)
{echo "<td> $buf </td>"; }
echo "</tr>";
}
echo "</table>";
?>
<body>
</body>