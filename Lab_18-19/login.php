<?php
require_once 'db.php';

//find user record by email
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

$stmt = mysqli_prepare($db, "SELECT user_id, email, password, role FROM users WHERE email = ?");
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);
mysqli_stmt_close($stmt);

if (!$user) {
    header("Location: auth-form.html?error=no_user");
    exit;
}

//verify password hash
if (!password_verify($password, $user['password'])) {
    header("Location: auth-form.html?error=wrong_pass");
    exit;
}

//start session and redirect based on user role
session_start();
$_SESSION['user_id'] = $user['user_id'];
$_SESSION['role'] = $user['role'];

$role = $user['role'];

if($role === "admin"){
    header("Location: admin.html");
    exit;
}
else{
    header("Location: main.html");
    exit;
}

?>