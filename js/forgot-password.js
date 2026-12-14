import {
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import { auth } from "./firebase.js";

const form = document.getElementById("forgotPasswordForm");

const emailInput = document.getElementById("email");

const resetBtn = document.getElementById("resetBtn");

const message = document.getElementById("resetMessage");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = emailInput.value.trim();

    if (!email) {
        message.textContent = "Please enter your email address.";
        message.style.color = "red";
        return;
    }

    resetBtn.disabled = true;
    resetBtn.textContent = "Sending...";

    message.textContent = "";

    try {

        await sendPasswordResetEmail(auth, email);

        message.style.color = "green";

        message.textContent =
            "Password reset link sent! Please check your email inbox and spam folder.";

        form.reset();

    } catch (error) {

        console.error("Password Reset Error:", error);

        message.style.color = "red";

        switch (error.code) {

            case "auth/invalid-email":
                message.textContent = "Invalid email address.";
                break;

            case "auth/user-not-found":
                message.textContent = "No account found with this email.";
                break;

            case "auth/too-many-requests":
                message.textContent =
                    "Too many attempts. Please try again later.";
                break;

            case "auth/network-request-failed":
                message.textContent =
                    "Network error. Please check your internet.";
                break;

            default:
                message.textContent =
                    "Unable to send reset link. Please try again.";
        }

    } finally {

        resetBtn.disabled = false;
        resetBtn.textContent = "Send Reset Link";

    }

});