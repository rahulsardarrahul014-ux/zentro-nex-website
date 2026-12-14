
import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const form = document.getElementById("registerForm");
const message = document.getElementById("registerMessage");
const button = document.getElementById("registerButton");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    message.textContent = "Passwords do not match.";
    return;
  }

  if (name.length < 2 || password.length < 8) {
    message.textContent = "Please enter valid details.";
    return;
  }

  button.disabled = true;
  button.textContent = "Creating Account...";
  message.textContent = "";

  let createdUser = null;

  try {
    const credential = await createUserWithEmailAndPassword(
      auth, email, password
    );

    createdUser = credential.user;

    await updateProfile(createdUser, {
      displayName: name
    });

    await setDoc(doc(db, "users", createdUser.uid), {
      name,
      email,
      phone,
      service: "General",
      role: "user",
      emailVerified: false,
      createdAt: serverTimestamp()
    });

    await sendEmailVerification(createdUser);

    await signOut(auth);

    message.textContent =
      "Account created! Check your email and verify your account before login.";

    form.reset();

  } catch (error) {
    console.error("Registration error:", error);

    const errors = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email.",
      "auth/weak-password": "Please choose a stronger password.",
      "auth/network-request-failed": "Check your internet connection.",
      "permission-denied": "Database permission denied. Check Firestore Rules."
    };

    message.textContent =
      errors[error.code] || error.message || "Registration failed.";

    // If profile creation failed after account creation,
    // do not leave the new user signed in.
    if (createdUser) {
      try {
        await signOut(auth);
      } catch (logoutError) {
        console.error(logoutError);
      }
    }

  } finally {
    button.disabled = false;
    button.textContent = "Create Account";
  }
});
