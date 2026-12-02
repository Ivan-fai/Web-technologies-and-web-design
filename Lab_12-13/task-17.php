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
$temp = 26;
if ($temp > 25 && $temp < 30)
{
    echo "Температура комфортна - ".$temp;
}
else{
    echo "Температура не комфортна - ".$temp;
}
?>
</BODY>
</HTML>