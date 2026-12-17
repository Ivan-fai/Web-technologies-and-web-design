const slideIndices = {
    "slider-1": 1,
    "slider-2": 1
};
let isUserAuthorized = false;

showSlides("slider-1", 1);
showSlides("slider-2", 1);

function plusSlide(sliderId, step) {
    showSlides(sliderId, slideIndices[sliderId] += step);
}

function minusSlide(sliderId,step) {
    showSlides(sliderId, slideIndices[sliderId] -= step);
}

function currentSlide(sliderId, n) {
    showSlides(sliderId, slideIndices[sliderId] = n);
}

//switch slides
function showSlides(sliderId, n) {
    const container = document.getElementById(sliderId);
    if (!container) return;

    const slides = container.querySelectorAll(".slider .photo");
    const dots = container.getElementsByClassName("slider-dots_item");

    if (n > slides.length) {
        slideIndices[sliderId] = 1;
    }
    if (n < 1) {
        slideIndices[sliderId] = slides.length;
    }

    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }

    for (let i = 0; i < dots.length; i++) {
        dots[i].className = dots[i].className.replace(" active", "");
    }

    slides[slideIndices[sliderId] - 1].style.display = "block";
    dots[slideIndices[sliderId] - 1].className += " active";
}

//set active nav button in menu tab
function setActiveNav(activeId) {
    const navLinks = document.querySelectorAll(".menu a.inactive-link");
    
    for (let i = 0; i < navLinks.length; i++) {
        navLinks[i].classList.remove("inactive-link");
    }

    const activeLink = document.getElementById(activeId);
    if (activeLink) {
        activeLink.classList.add("inactive-link");
    }
}
//switch tab pages 
function switchTab(tabName, addToHistory = true) {
    const allSections = document.querySelectorAll(".page-section");

    for (let i = 0; i < allSections.length; i++) {
        allSections[i].classList.add("hidden");
    }

    const targetSections = document.querySelectorAll(".tab-" + tabName);
    for (let i = 0; i < targetSections.length; i++) {
        targetSections[i].classList.remove("hidden");
    }

    const guestBlock = document.getElementById("for-guest");
    if (guestBlock) {
        if (!isUserAuthorized && tabName === "home") {
            guestBlock.classList.remove("hidden");
        } else {
            guestBlock.classList.add("hidden");
        }
    }

    setActiveNav("nav-" + tabName);

    if (addToHistory && window.location.hash !== "#" + tabName) {
        history.pushState({ tab: tabName }, "", "#" + tabName);
    }

    return false;
}

//check if user is authorizated
async function checkAuth() {
    isUserAuthorized = false;

    try {
        const response = await fetch("check_auth.php", { cache: "no-store" });
        const data = await response.json();
        isUserAuthorized = data.authorized === true;

        if (data.authorized && data.role === 'admin') {
            const headerActions = document.getElementById('header-actions');
            if (headerActions && !document.getElementById('admin-back-btn')) {
                const adminBtn = document.createElement('a');
                adminBtn.id = 'admin-back-btn';
                adminBtn.href = 'admin.html';
                adminBtn.textContent = 'Назад в панель адміністратора';
                adminBtn.className = 'header-log-btn';
                headerActions.appendChild(adminBtn);
            }
        }
        else{
            const adminBtn = document.getElementById('admin-back-btn');
            if (adminBtn)
                 adminBtn.remove();
        }
    } catch (e) {
        console.error("Помилка перевірки авторизації:", e);
    }

    const authBlock = document.getElementById("authorized");
    const guestBlock = document.getElementById("for-guest");
    const contentButton = document.getElementById("nav-content");
    const basketButton = document.getElementById("nav-basket");
    const loginButton = document.getElementById("nav-login");
    const logoutButton = document.getElementById("nav-logout");

    const currentTab = window.location.hash.replace("#", "") || "home";

    if (isUserAuthorized) {
        authBlock.classList.remove("hidden");
        guestBlock.classList.add("hidden");
        contentButton.parentElement.classList.remove("hidden");
        basketButton.classList.remove("hidden");
        loginButton.classList.add("hidden");
        logoutButton.classList.remove("hidden");
    } else {
        authBlock.classList.add("hidden");
        if (currentTab === "home") {
            guestBlock.classList.remove("hidden");
        } else {
            guestBlock.classList.add("hidden");
        }
        contentButton.parentElement.classList.add("hidden");
        basketButton.classList.add("hidden");
        loginButton.classList.remove("hidden");
        logoutButton.classList.add("hidden");
    }
}

//end user session
async function logoutUser() {
    try {
        await fetch("logout.php", { cache: "no-store" });
    } catch (e) {
        console.error("Помилка при виході:", e);
    }
    switchTab("home");
    await checkAuth(); 
    return false;
}

window.onpopstate = function(event) {
    if (event.state && event.state.tab) {
        switchTab(event.state.tab, false);
    } else {
        switchTab("home", false);
    }
};

history.replaceState({ tab: "home" }, "", "#home");
setActiveNav("nav-home");
checkAuth();