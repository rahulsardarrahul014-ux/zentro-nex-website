
import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");

  if (!contactForm || !formMessage) return;

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const service = document.getElementById("customerService").value;
    const message = document.getElementById("customerMessage").value.trim();

    if (!name || !email || !service || !message) {
      formMessage.textContent = "Please complete all required fields.";
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
      await addDoc(collection(db, "enquiries"), {
        name,
        email,
        phone,
        service,
        message,
        status: "new",
        createdAt: serverTimestamp()
      });

      formMessage.textContent =
        "Thank you! Your enquiry has been submitted successfully.";

      contactForm.reset();

    } catch (error) {
      console.error("Firebase enquiry error:", error);

      formMessage.textContent =
        "Unable to submit your enquiry. Please try again later.";

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });
});
