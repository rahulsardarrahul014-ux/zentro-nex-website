
"use strict";

document.addEventListener("DOMContentLoaded", () => {

  // =================================
  // 1. MOBILE NAVIGATION
  // =================================

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  function closeMenu() {
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.textContent = "☰";
  }

  menuToggle.addEventListener("click", () => {

    const isOpen = navMenu.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  // =================================
  // 2. THREE LANGUAGE SYSTEM
  // =================================

  const languageToggle =
    document.getElementById("languageToggle");

  const languages = ["en", "hi", "or"];

  const languageNames = {
    en: "हिंदी",
    hi: "ଓଡ଼ିଆ",
    or: "English"
  };

  let currentLanguage = "en";

  function changeLanguage(language) {

    if (!languages.includes(language)) return;

    currentLanguage = language;

    document.querySelectorAll(
      "[data-en][data-hi][data-or]"
    ).forEach(element => {

      const translatedText =
        element.getAttribute(`data-${language}`);

      if (translatedText !== null) {
        element.textContent = translatedText;
      }

    });

    document.documentElement.lang = language;

    document.body.classList.toggle(
      "lang-hi",
      language === "hi"
    );

    document.body.classList.toggle(
      "lang-or",
      language === "or"
    );

    languageToggle.textContent =
      languageNames[language];

    languageToggle.setAttribute(
      "aria-label",
      "Change website language"
    );

    // Update page title
    const titles = {
      en: "Zentro Nex | Your Trusted Service Partner",
      hi: "Zentro Nex | आपका विश्वसनीय सेवा भागीदार",
      or: "Zentro Nex | ଆପଣଙ୍କ ବିଶ୍ୱସ୍ତ ସେବା ସହଯୋଗୀ"
    };

    document.title = titles[language];
  }

  languageToggle.addEventListener("click", () => {

    const currentIndex =
      languages.indexOf(currentLanguage);

    const nextIndex =
      (currentIndex + 1) % languages.length;

    changeLanguage(languages[nextIndex]);

  });

  // Default language
  changeLanguage("en");

  // =================================
  // 3. CURRENT YEAR
  // =================================

  document.getElementById("year").textContent =
    new Date().getFullYear();

  

});


// ZENTRO NEX PORTFOLIO IMAGE ZOOM

const portfolioImages = document.querySelectorAll(".portfolio-card img");

const lightbox = document.getElementById("imageLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closeLightbox = document.getElementById("lightboxClose");

// Open image
portfolioImages.forEach((img) => {
    img.addEventListener("click", () => {
        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt;

        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    });
});

// Close image
function hideLightbox() {
    lightbox.classList.remove("active");
    lightboxImage.src = "";
    document.body.style.overflow = "";
}

closeLightbox.addEventListener("click", hideLightbox);

// Click outside image to close
lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
        hideLightbox();
    }
});

// Click enlarged image to close
lightboxImage.addEventListener("click", hideLightbox);

// ESC key to close
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("active")) {
        hideLightbox();
    }
});

