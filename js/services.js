import { db } from "./firebase.js";

import {
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

"use strict";

const serviceGrid = document.querySelector("#services .service-grid");

if (!serviceGrid) {
  console.error("Zentro Nex: Services grid not found.");
} else {

  function getCurrentLanguage() {
    const language = document.documentElement.lang;
    return ["en", "hi", "or"].includes(language) ? language : "en";
  }

  function createServiceCard(service) {
    const card = document.createElement("article");
    card.className = "service-card";

    const icon = document.createElement("div");
    icon.className = "service-icon";
    icon.textContent = service.icon || "🌐";

    const title = document.createElement("h3");
    title.dataset.en = service.serviceName || "";
    title.dataset.hi = service.serviceNameHi || service.serviceName || "";
    title.dataset.or = service.serviceNameOr || service.serviceName || "";

    const description = document.createElement("p");
    description.dataset.en = service.description || "";
    description.dataset.hi = service.descriptionHi || service.description || "";
    description.dataset.or = service.descriptionOr || service.description || "";

    card.append(icon, title, description);

    updateCardLanguage(card);

    return card;
  }

  function updateCardLanguage(card) {
    const language = getCurrentLanguage();

    card.querySelectorAll("[data-en][data-hi][data-or]").forEach(element => {
      element.textContent =
        element.getAttribute(`data-${language}`) ||
        element.getAttribute("data-en") ||
        "";
    });
  }

  function updateAllServiceLanguages() {
    serviceGrid.querySelectorAll(".service-card").forEach(card => {
      updateCardLanguage(card);
    });
  }

  // Detect English, Hindi or Odia language changes.
  const languageObserver = new MutationObserver(() => {
    updateAllServiceLanguages();
  });

  languageObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  async function loadPublicServices() {
    try {
      const servicesQuery = query(
        collection(db, "services"),
        where("status", "==", "active")
      );

      const snapshot = await getDocs(servicesQuery);

      const fragment = document.createDocumentFragment();

      snapshot.forEach(documentSnapshot => {
        const service = documentSnapshot.data();
        fragment.appendChild(createServiceCard(service));
      });

      // Replace static cards only after Firestore loads successfully.
      serviceGrid.replaceChildren(fragment);

      if (snapshot.empty) {
        const message = document.createElement("p");
        message.className = "services-empty-state";
        message.textContent = "Our services will be available soon.";
        serviceGrid.appendChild(message);
      }

      console.log(
        `Zentro Nex: ${snapshot.size} active services loaded successfully.`
      );

    } catch (error) {
      // Keep existing static cards if Firestore loading fails.
      console.error("Zentro Nex: Services loading failed:", error);
    }
  }

  loadPublicServices();
}