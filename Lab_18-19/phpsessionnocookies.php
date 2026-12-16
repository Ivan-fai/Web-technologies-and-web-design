<?php
session_start();
?>
<html>
    <head>
        <title> Передача ідентифікатора сеансу без cookies </title>
    </head>
<body>
<center>
<h1> Передача ідентифікатора сеансу без cookies </h1>

<?php
$_SESSION ['temperature'] = "36.6";
echo "Температура: ".$_SESSION ['temperature'];
?>
<BR> Для відображення температури на наступній сторінці натисніть OK: </BR>
<form action="phpsession2.php" method = "POST">
    <input type = "Hidden" name = "PHPSESSID" Value = "<?php echo session_id();?>">
    <input type = 'submit' Value = 'OK'>
</form>
</center>
</body>
</html>