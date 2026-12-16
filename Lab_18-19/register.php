<?php
require_once 'db.php';

$sub = 'Ні';
if (!empty($_POST['discount_sub'])) {
    $sub = 'Так';
}

$registeredUser = [
    $_POST['reg_surname'],   
    $_POST['reg_name'],      
    $_POST['email'],        
    $_POST['password'],     
    $sub,                  
    date('Y-m-d H:i:s')    
];

//validate required registration fields
if (trim($registeredUser[0]) === '' || trim($registeredUser[1]) === '' || 
    trim($registeredUser[2]) === '' || trim($registeredUser[3]) === '') {
    header("Location: auth-form.html");
    exit;
}

//new user registration
try{
    $stmt = mysqli_prepare($db, "INSERT INTO users (name,surname,password,email,is_newsletter,registration_time) VALUES (?,?,?,?,?,?)");
    $hash = password_hash($_POST['password'], PASSWORD_DEFAULT);

    $is_newsletter = false;
    if($sub === 'Так'){
        $is_newsletter = true;
    }
    mysqli_stmt_bind_param($stmt,"ssssis",$registeredUser[1],$registeredUser[0],$hash,$registeredUser[2],$is_newsletter,$registeredUser[5]);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    session_start();
    $_SESSION['user_id'] = mysqli_insert_id($db);
    $_SESSION['role'] = 'user';
}
catch(Exception $e){
    header("Location: auth-form.html?error=email_already_exists");
    exit;
}

header("Location: main.html");
exit;
?>
