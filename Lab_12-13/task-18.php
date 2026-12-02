<HTML>
<HEAD>
<TITLE>
Використання оператора if
</TITLE>
</HEAD>
<BODY>
<H1>
Використання оператора if
</H1>
<?php
$temp = 20;
switch($temp){
    case ($temp >= 23 && $temp <= 26):
        echo "Приємна погода - ".$temp;
        break;
    case ($temp >= 27 && $temp <= 30):
        echo "Все ще приємна погода - ".$temp;
        break;
    case ($temp >= 31 && $temp <= 33):
        echo "Становиться жаркувато - ".$temp;
        break;
    default:
        echo "Температура поза межами діапазону - ".$temp;
}
?>
</BODY>
</HTML>