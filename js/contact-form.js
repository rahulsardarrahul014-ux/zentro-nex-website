import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// GOOGLE APPS SCRIPT WEB APP URL
const EMAIL_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxGHx2CvE6QnBPKne0ClVbJHxXCYJHzkXHFlN-zhVC0xGzw3hlSjF7f6XMlL9lX5m-cWg/exec";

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

    const submitButton =
      contactForm.querySelector('button[type="submit"]');

    if (!submitButton) return;

    const originalButtonText = submitButton.textContent;

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    formMessage.textContent = "";

    try {

      // STEP 1: SAVE ENQUIRY IN FIREBASE

      const firebasePromise = addDoc(
        collection(db, "enquiries"),
        {
          name,
          email,
          phone,
          service,
          message,
          status: "new",
          createdAt: serverTimestamp()
        }
      );

      // STEP 2: SEND EMAIL REQUEST TO GOOGLE APPS SCRIPT

      const emailData = new URLSearchParams();

      emailData.append("name", name);
      emailData.append("email", email);
      emailData.append("phone", phone);
      emailData.append("service", service);
      emailData.append("message", message);

      const emailPromise = fetch(EMAIL_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: emailData
      });

      // WAIT FOR BOTH OPERATIONS

      const results = await Promise.allSettled([
        firebasePromise,
        emailPromise
      ]);

      const firebaseSuccess =
        results[0].status === "fulfilled";

      const emailRequestSent =
        results[1].status === "fulfilled";

      if (firebaseSuccess && emailRequestSent) {

        formMessage.textContent =
          "Thank you, " + name +
          "! Your enquiry has been submitted successfully. A confirmation email will be sent shortly.";

        contactForm.reset();

      } else if (firebaseSuccess && !emailRequestSent) {

        console.error("Email request error:", results[1].reason);

        formMessage.textContent =
          "Your enquiry has been saved, but email service is unavailable. Please contact us directly.";

        contactForm.reset();

      } else if (!firebaseSuccess && emailRequestSent) {

        console.error("Firebase error:", results[0].reason);

        formMessage.textContent =
          "Email request submitted, but enquiry storage failed. Please contact us if needed.";

      } else {

        console.error("Firebase error:", results[0].reason);
        console.error("Email request error:", results[1].reason);

        formMessage.textContent =
          "Unable to submit your enquiry. Please try again later.";

      }

    } catch (error) {

      console.error("Enquiry submission error:", error);

      formMessage.textContent =
        "Something went wrong. Please try again later.";

    } finally {

      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;

    }

  });

});