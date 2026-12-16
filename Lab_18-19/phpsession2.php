<?php
session_start();
?>
<html>
    <head>
        <title>
            Зчитування даних сеансу
        </title>
    </head>
<body>
<center>
<h1>Зчитування даних сеансу</h1>
<?php
if (isset ($_SESSION['temperature'])){
echo "Значення температури складає ".$_SESSION['temperature'];
}?>
</center>
</body>
</html>