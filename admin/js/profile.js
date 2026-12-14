import { auth } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

// ADMIN SECURITY
const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

// HTML ELEMENTS
const profileName = document.getElementById("profileName");
const adminName = document.getElementById("adminName");
const adminEmail = document.getElementById("adminEmail");
const adminUID = document.getElementById("adminUID");

const emailVerification =
  document.getElementById("emailVerification");

const accountCreated =
  document.getElementById("accountCreated");

const lastLogin =
  document.getElementById("lastLogin");

const profileAvatar =
  document.getElementById("profileAvatar");

const profileMessage =
  document.getElementById("profileMessage");

const logoutButton =
  document.getElementById("logoutButton");

const profileLogoutButton =
  document.getElementById("profileLogoutButton");

// DATE FORMAT
function formatDate(dateValue) {

  if (!dateValue) {
    return "Not available";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

// ADMIN AUTHENTICATION
onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.replace("index.html");
    return;
  }

  try {

    // VERIFY ADMIN UID AND EMAIL
    if (
      user.uid !== ADMIN_UID ||
      user.email?.toLowerCase() !== ADMIN_EMAIL
    ) {

      await signOut(auth);

      window.location.replace("index.html");

      return;
    }

    // ADMIN INFORMATION
    const name = user.displayName || "Zentro Nex Admin";

    profileName.textContent = name;
    adminName.textContent = name;

    adminEmail.textContent = user.email;

    adminUID.textContent = user.uid;

    profileAvatar.textContent =
      name.charAt(0).toUpperCase();

    // EMAIL VERIFICATION
    emailVerification.textContent =
      user.emailVerified ? "Verified" : "Not Verified";

    // ACCOUNT CREATED
    accountCreated.textContent =
      formatDate(user.metadata.creationTime);

    // LAST LOGIN
    lastLogin.textContent =
      formatDate(user.metadata.lastSignInTime);

    profileMessage.textContent =
      "Administrator account verified successfully.";

  } catch (error) {

    console.error("Profile Authentication Error:", error);

    profileMessage.textContent =
      "Unable to load administrator profile.";

  }

});

// ADMIN LOGOUT
async function logoutAdmin() {

  logoutButton.disabled = true;
  profileLogoutButton.disabled = true;

  logoutButton.textContent = "Logging out...";
  profileLogoutButton.textContent = "Logging out...";

  try {

    await signOut(auth);

    window.location.replace("index.html");

  } catch (error) {

    console.error("Admin Logout Error:", error);

    profileMessage.textContent =
      "Logout failed. Please try again.";

    logoutButton.disabled = false;
    profileLogoutButton.disabled = false;

    logoutButton.textContent = "Logout";
    profileLogoutButton.textContent = "Logout";

  }

}

logoutButton.addEventListener("click", logoutAdmin);

profileLogoutButton.addEventListener("click", logoutAdmin);
