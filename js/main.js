"use strict";

document.addEventListener("DOMContentLoaded", () => {

  // =================================
  // 1. MOBILE NAVIGATION
  // =================================

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  function closeMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.textContent = "☰";
  }

  if (menuToggle && navMenu) {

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
  }


  // =================================
  // 2. THREE LANGUAGE SYSTEM
  // =================================

  const languageToggle = document.getElementById("languageToggle");

  const languages = ["en", "hi", "or"];

  const languageNames = {
    en: "हिंदी",
    hi: "ଓଡ଼ିଆ",
    or: "English"
  };

  const titles = {
    en: "Zentro Nex | Your Trusted Service Partner",
    hi: "Zentro Nex | आपका विश्वसनीय सेवा भागीदार",
    or: "Zentro Nex | ଆପଣଙ୍କ ବିଶ୍ୱସ୍ତ ସେବା ସହଯୋଗୀ"
  };

  function changeLanguage(language) {

    if (!languages.includes(language)) return;

    // Translate all available elements
    document.querySelectorAll("[data-en], [data-hi], [data-or]")
      .forEach(element => {

        const translatedText = element.getAttribute(`data-${language}`);

        if (translatedText !== null) {
          element.textContent = translatedText;
        }

      });

    // Update document language
    document.documentElement.lang = language;

    // Update language classes
    document.body.classList.toggle("lang-hi", language === "hi");
    document.body.classList.toggle("lang-or", language === "or");

    // Update language button
    if (languageToggle) {

      languageToggle.textContent = languageNames[language];

      languageToggle.setAttribute(
        "aria-label",
        "Change website language"
      );
    }

    // Update browser title
    document.title = titles[language];

    // Save selected language
    localStorage.setItem("zentroNexLanguage", language);
  }

  if (languageToggle) {

    languageToggle.addEventListener("click", () => {

      const savedLanguage =
        localStorage.getItem("zentroNexLanguage") || "en";

      const currentIndex = languages.indexOf(savedLanguage);

      const nextIndex = (currentIndex + 1) % languages.length;

      changeLanguage(languages[nextIndex]);
    });
  }

  // Restore saved language
  const savedLanguage =
    localStorage.getItem("zentroNexLanguage") || "en";

  changeLanguage(savedLanguage);


  // =================================
  // 3. CURRENT YEAR
  // =================================

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  // =================================
  // 4. PORTFOLIO IMAGE LIGHTBOX
  // =================================

  const portfolioImages =
    document.querySelectorAll(".portfolio-card img");

  const lightbox = document.getElementById("imageLightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const closeLightbox = document.getElementById("lightboxClose");

  if (lightbox && lightboxImage && closeLightbox) {

    // Open image
    portfolioImages.forEach(img => {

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
    lightbox.addEventListener("click", event => {

      if (event.target === lightbox) {
        hideLightbox();
      }

    });

    // Click enlarged image to close
    lightboxImage.addEventListener("click", hideLightbox);

    // ESC key to close
    document.addEventListener("keydown", event => {

      if (
        event.key === "Escape" &&
        lightbox.classList.contains("active")
      ) {
        hideLightbox();
      }

    });

  }

});