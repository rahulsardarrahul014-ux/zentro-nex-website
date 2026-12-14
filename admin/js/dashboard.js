import { auth, db } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  collection,
  getCountFromServer,
  query,
  where
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// ADMIN SECURITY
const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

// HTML ELEMENTS
const emailElement = document.getElementById("adminEmail");
const message = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");

const totalUsersElement = document.getElementById("totalUsers");
const totalServicesElement = document.getElementById("totalServices");
const newEnquiriesElement = document.getElementById("newEnquiries");
const totalMessagesElement = document.getElementById("totalMessages");

let verifiedAdmin = false;

// LOAD REAL FIRESTORE COUNTS
async function loadDashboardStats() {

  message.textContent = "Loading dashboard statistics...";

  totalUsersElement.textContent = "...";
  totalServicesElement.textContent = "...";
  newEnquiriesElement.textContent = "...";
  totalMessagesElement.textContent = "...";

  try {

    const usersRef = collection(db, "users");
    const servicesRef = collection(db, "services");
    const enquiriesRef = collection(db, "enquiries");

    const newEnquiriesQuery = query(
      enquiriesRef,
      where("status", "==", "new")
    );

    const [
      usersSnapshot,
      servicesSnapshot,
      enquiriesSnapshot,
      messagesSnapshot
    ] = await Promise.all([

      getCountFromServer(usersRef),

      getCountFromServer(servicesRef),

      getCountFromServer(newEnquiriesQuery),

      getCountFromServer(enquiriesRef)

    ]);

    totalUsersElement.textContent =
      usersSnapshot.data().count;

    totalServicesElement.textContent =
      servicesSnapshot.data().count;

    newEnquiriesElement.textContent =
      enquiriesSnapshot.data().count;

    totalMessagesElement.textContent =
      messagesSnapshot.data().count;

    message.textContent =
      "Dashboard statistics updated successfully.";

    console.log("Dashboard Statistics:", {
      totalUsers: usersSnapshot.data().count,
      totalServices: servicesSnapshot.data().count,
      newEnquiries: enquiriesSnapshot.data().count,
      totalMessages: messagesSnapshot.data().count
    });

  } catch (error) {

    console.error("Dashboard Statistics Error:", error);

    totalUsersElement.textContent = "Error";
    totalServicesElement.textContent = "Error";
    newEnquiriesElement.textContent = "Error";
    totalMessagesElement.textContent = "Error";

    message.textContent =
      error.code === "permission-denied"
        ? "Access denied. Check Firestore Security Rules."
        : "Unable to load dashboard statistics.";

  }
}

// ADMIN AUTHENTICATION
onAuthStateChanged(auth, async (user) => {

  verifiedAdmin = false;

  if (!user) {
    window.location.replace("index.html");
    return;
  }

  try {

    if (
      user.uid !== ADMIN_UID ||
      user.email?.toLowerCase() !== ADMIN_EMAIL
    ) {

      await signOut(auth);

      window.location.replace("index.html");

      return;
    }

    verifiedAdmin = true;

    emailElement.textContent = "Admin: " + user.email;

    await loadDashboardStats();

  } catch (error) {

    console.error("Admin verification error:", error);

    message.textContent = "Admin verification failed.";

    await signOut(auth);

    window.location.replace("index.html");

  }

});

// ADMIN LOGOUT
logoutButton.addEventListener("click", async () => {

  if (!verifiedAdmin) return;

  logoutButton.disabled = true;
  logoutButton.textContent = "Logging out...";

  try {

    await signOut(auth);

    window.location.replace("index.html");

  } catch (error) {

    console.error("Logout error:", error);

    message.textContent = "Unable to logout. Please try again.";

    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";

  }

});
