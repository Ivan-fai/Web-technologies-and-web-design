//validation registration form
function validateRegForm() {

    document.getElementById("err-surname").innerHTML = "";
    document.getElementById("err-name").innerHTML = "";
    document.getElementById("err-email").innerHTML = "";
    document.getElementById("err-password").innerHTML = "";

    let surname = document.getElementById("reg-surname").value.trim();
    let name = document.getElementById("reg-name").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value;
    let emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

    let isValid = true;

    if (surname == "") {
        document.getElementById("err-surname").innerHTML = " *поле прізвища повинно бути заповнене";
        isValid = false;
    }

    if (name == "") {
        document.getElementById("err-name").innerHTML = " *поле імені повинно бути заповнене";
        isValid = false;
    }

    if (email == "") {
        document.getElementById("err-email").innerHTML = " *поле з електронною поштою повинно бути заповнене";
        isValid = false;
    } else if (!email.match(emailRegex)) {
        document.getElementById("err-email").innerHTML = " *впишіть правильний формат електронної пошти";
        isValid = false;
    }

    if (password == "") {
        document.getElementById("err-password").innerHTML = " *поле паролю повинно бути заповнене";
        isValid = false;
    }
    //if registered open the full page
    if (isValid) {
        return true;
    }
    return false;
}
//validation login form
function validateLoginForm(){
    document.getElementById("err-login-email").innerHTML = "";
    document.getElementById("err-login-password").innerHTML = "";

    let email = document.getElementById("login-email").value.trim();
    let password = document.getElementById("login-password").value;
    let emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

    let isValid = true;

    if (email == "") {
        document.getElementById("err-login-email").innerHTML = " *поле з електронною поштою повинно бути заповнене";
        isValid = false;
    } else if (!email.match(emailRegex)) {
        document.getElementById("err-login-email").innerHTML = " *впишіть правильний формат електронної пошти";
        isValid = false;
    }

    if (password == "") {
        document.getElementById("err-login-password").innerHTML = " *поле паролю повинно бути заповнене";
        isValid = false;
    }

    //if registered open the full page
    if (isValid) {
        return true; 
    }
    return false;
}
//switch registration and login form
function switchForm(target) {
    const loginBox = document.getElementById('login-box');
    const registerBox = document.getElementById('register-box');

    if (target === 'register') {
        loginBox.classList.add('hidden');
        registerBox.classList.remove('hidden');
    } else {
        registerBox.classList.add('hidden');
        loginBox.classList.remove('hidden');
    }
}
//validation registration form from database
window.onload = function () {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error === "no_user") {
        document.getElementById("err-login-email").innerHTML = " *користувача з таким Email не знайдено";
    } else if (error === "wrong_pass") {
        document.getElementById("err-login-password").innerHTML = " *невірний пароль";
    } else if (error === "email_already_exists") {
        switchForm('register');
        document.getElementById("err-email").innerHTML = " *користувач з таким Email вже зареєстрований";
    }
};