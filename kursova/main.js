const slideIndices = {
    "slider-1": 1,
    "slider-2": 1
};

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
function switchTab(tabName) {

    const allSections = document.querySelectorAll(".page-section");

    for (let i = 0; i < allSections.length; i++) {
        allSections[i].classList.add("hidden");
    }

    const targetSections = document.querySelectorAll(".tab-" + tabName);
    for (let i = 0; i < targetSections.length; i++) {
        targetSections[i].classList.remove("hidden");
    }

    setActiveNav("nav-" + tabName);

    return false;
}

//check if user is authorizated
function checkAuth() {
    const params = new URLSearchParams(window.location.search);
    let isAuthorized = params.get("auth") === "1";

    const authBlock = document.getElementById("authorized");
    const guestBlock = document.getElementById("for-guest");
    const contentButton = document.getElementById("nav-content");
    const basketButton = document.getElementById("nav-basket");

    isAuthorized = true;//for testing authorized user
    
    if (isAuthorized) {
        authBlock.classList.remove("hidden");
        guestBlock.classList.add("hidden");
        contentButton.parentElement.classList.remove("hidden");
        basketButton.classList.remove("hidden");
    }
    //if not auth, show guest message 
    else {
        authBlock.classList.add("hidden");
        guestBlock.classList.remove("hidden");
        contentButton.parentElement.classList.add("hidden");
        basketButton.classList.add("hidden");
    }
}
setActiveNav("nav-home");
checkAuth();