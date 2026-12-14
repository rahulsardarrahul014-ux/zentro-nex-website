import { auth, db } from "../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const userName = document.getElementById("userName");
const profileInitial = document.getElementById("profileInitial");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profilePhone = document.getElementById("profilePhone");
const emailStatus = document.getElementById("emailStatus");
const statusMessage = document.getElementById("statusMessage");
const logoutButton = document.getElementById("logoutButton");

document.getElementById("year").textContent = new Date().getFullYear();

function showMessage(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.className = "status-message " + type;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.replace("../login.html");
    return;
  }

  try {
    const profileRef = doc(db, "users", user.uid);
    const profileSnapshot = await getDoc(profileRef);

    let name = user.displayName || "User";
    let phone = "Not added";

    if (profileSnapshot.exists()) {
      const profile = profileSnapshot.data();
      name = profile.name || name;
      phone = profile.phone || phone;
    } else {
      showMessage(
        "Your account is signed in, but your profile document is not available yet."
      );
    }

    userName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = user.email || "Email unavailable";
    profilePhone.textContent = phone;
    profileInitial.textContent = name.charAt(0).toUpperCase() || "U";

    if (user.emailVerified) {
      emailStatus.textContent = "Verified";
      emailStatus.style.color = "#15803d";
    } else {
      emailStatus.textContent = "Not verified";
      emailStatus.style.color = "#b45309";
      showMessage("Please verify your email address to secure your account.");
    }

    if (profileSnapshot.exists() && user.emailVerified) {
      showMessage("Your account is ready.", "success");
    }

  } catch (error) {
    console.error("Dashboard profile error:", error);

    if (error.code === "permission-denied") {
      showMessage(
        "Profile access denied. Firestore Security Rules need to be checked.",
        "error"
      );
    } else {
      showMessage(
        "Your account is signed in, but profile information could not be loaded.",
        "error"
      );
    }

    userName.textContent = user.displayName || "User";
    profileName.textContent = user.displayName || "User";
    profileEmail.textContent = user.email || "Email unavailable";
    profileInitial.textContent =
      (user.displayName || "U").charAt(0).toUpperCase();

    emailStatus.textContent = user.emailVerified ? "Verified" : "Not verified";
  }
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  logoutButton.textContent = "Logging out...";

  try {
    await signOut(auth);
    window.location.replace("../login.html");
  } catch (error) {
    console.error("Logout error:", error);
    showMessage("Logout failed. Please try again.", "error");
    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";
  }
});
