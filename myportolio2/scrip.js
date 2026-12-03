
/* =================================
   1. MOBILE NAVIGATION
================================= */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("show");

    const isOpen = navLinks.classList.contains("show");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);

});


/* CLOSE MENU AFTER CLICKING A LINK */

document.querySelectorAll(".nav-links a").forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.classList.remove("show");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");

    });

});


/* =================================
   2. SCROLL REVEAL ANIMATION
================================= */

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(function(entries) {

    entries.forEach(function(entry) {

        if (entry.isIntersecting) {

            entry.target.classList.add("active");

            revealObserver.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});


revealElements.forEach(function(element) {

    revealObserver.observe(element);

});


/* =================================
   3. TYPING ANIMATION
================================= */

const typingText = document.querySelector(".typing-text");

const words = [
    "Web Developer",
    "UI/UX Designer",
    "Creative Designer"
];

let wordIndex = 0;
let characterIndex = 0;
let deleting = false;

function typeAnimation() {

    if (!typingText) return;

    const currentWord = words[wordIndex];

    if (deleting) {

        characterIndex--;

    } else {

        characterIndex++;

    }

    typingText.textContent =
        currentWord.substring(0, characterIndex);

    let speed = deleting ? 55 : 110;

    if (!deleting && characterIndex === currentWord.length) {

        deleting = true;
        speed = 1500;

    } else if (deleting && characterIndex === 0) {

        deleting = false;

        wordIndex = (wordIndex + 1) % words.length;

        speed = 400;

    }

    setTimeout(typeAnimation, speed);

}

typeAnimation();


/* =================================
   4. AUTOMATIC COPYRIGHT YEAR
================================= */

const yearElement = document.getElementById("year");

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


/* =================================
   5. CONTACT FORM
================================= */

const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !subject || !message) {

        formStatus.textContent = "Please complete all fields.";
        return;

    }

    const myEmail = "yourname@gmail.com";

    const emailSubject = encodeURIComponent(subject);

    const emailBody = encodeURIComponent(
        "Name: " + name +
        "\nEmail: " + email +
        "\n\nMessage:\n" + message
    );

    formStatus.textContent =
        "Opening your email application...";

    window.location.href =
        "mailto:" + myEmail +
        "?subject=" + emailSubject +
        "&body=" + emailBody;

});


/* =================================
   6. BUTTON HOVER EFFECT
================================= */

document.querySelectorAll(".primary-btn, .secondary-btn").forEach(function(button) {

    button.addEventListener("mouseenter", function() {

        button.style.transition = "0.3s ease";

    });

});


/* =================================
   7. WELCOME MESSAGE
================================= */

console.log("Welcome to my Glassmorphism Portfolio!");

const myEmail = "jagozirimdaniel@gmail.com";