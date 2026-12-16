<?php session_start();
?>
<html>
    <head>
        <title>
            Лічильник відвідувань
        </title>
    </head>
<body>
    <center>
    <h1>Лічильник відвідувань</h1>
    Цю сторінку відвідували 
    <?php
    if (!isset ($_SESSION ['count']))
    {
    $_SESSION['count']=0;
    }
    else
    {
    $_SESSION['count']++;
    }
    echo $_SESSION['count'];
    ?>
    разів.
    </center>
    </body>
</html>