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
$minutes = 4;
if ($minutes > 3)
{
echo "Ваш час вичерпано!<BR>";
echo "Будь ласка, покладіть слухавку.";
$hang_up_now = TRUE;
}
?>
</BODY>
</HTML>