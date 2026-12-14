import { auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  reload,
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const form = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");
const button = document.getElementById("loginButton");

const googleButton = document.getElementById("googleLoginButton");
const googleMessage = document.getElementById("googleMessage");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  button.disabled = true;
  button.textContent = "Logging in...";
  message.textContent = "";

  let user = null;

  try {
    const credential = await signInWithEmailAndPassword(
      auth, email, password
    );

    user = credential.user;

    await reload(user);

    if (!user.emailVerified) {
      await signOut(auth);
      message.textContent =
        "Please verify your email before logging in.";
      return;
    }

    window.location.href = "user/dashboard.html";

  } catch (error) {
    console.error("Login error:", error);

    const errors = {
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/too-many-requests": "Too many attempts. Try again later.",
      "auth/network-request-failed": "Check your internet connection."
    };

    message.textContent =
      errors[error.code] || "Login failed. Please try again.";

    if (user) {
      try {
        await signOut(auth);
      } catch (logoutError) {
        console.error(logoutError);
      }
    }

  } finally {
    button.disabled = false;
    button.textContent = "Login";
  }
});

// Google Login
googleButton.addEventListener("click", async () => {
  googleButton.disabled = true;
  googleButton.textContent = "Connecting to Google...";
  googleMessage.textContent = "";

  try {
    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
      prompt: "select_account"
    });

    await signInWithPopup(auth, provider);

    window.location.href = "user/dashboard.html";

  } catch (error) {
    console.error("Google Login Error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google login was cancelled.",

      "auth/popup-blocked":
        "Popup blocked. Please allow popups for this website.",

      "auth/unauthorized-domain":
        "This website domain is not authorized in Firebase.",

      "auth/account-exists-with-different-credential":
        "An account already exists with another login method.",

      "auth/network-request-failed":
        "Check your internet connection."
    };

    googleMessage.textContent =
      errors[error.code] || "Google login failed. Please try again.";

  } finally {
    googleButton.disabled = false;
    googleButton.innerHTML =
      '<span class="google-icon">G</span> Continue with Google';
  }
});
