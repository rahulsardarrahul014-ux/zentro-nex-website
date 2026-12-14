import { auth } from "../../js/firebase.js";

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

const form = document.getElementById("adminLoginForm");
const message = document.getElementById("loginMessage");
const button = document.getElementById("loginButton");

function checkAdmin(user) {
  return (
    user.uid === ADMIN_UID &&
    user.email?.toLowerCase() === ADMIN_EMAIL
  );
}

onAuthStateChanged(auth, async (user) => {
  if (!user) return;

  try {
    if (checkAdmin(user)) {
      window.location.replace("dashboard.html");
    } else {
      await signOut(auth);
      message.textContent = "Access denied. Admin account required.";
    }
  } catch (error) {
    console.error("Admin verification error:", error);
    message.textContent = "Unable to verify admin access.";
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  if (email !== ADMIN_EMAIL) {
    message.textContent = "Unauthorized admin email.";
    return;
  }

  button.disabled = true;
  button.textContent = "Verifying...";
  message.textContent = "";

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);

    if (!checkAdmin(credential.user)) {
      await signOut(auth);
      throw new Error("Admin account verification failed.");
    }

    window.location.replace("dashboard.html");

  } catch (error) {
    console.error("Admin login error:", error);

    message.textContent =
      error.code === "auth/invalid-credential"
        ? "Incorrect email or password."
        : error.message || "Admin login failed.";

  } finally {
    button.disabled = false;
    button.textContent = "Admin Login";
  }
});
