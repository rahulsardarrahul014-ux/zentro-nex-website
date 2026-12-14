import { auth, db } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  collection,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

const emailElement = document.getElementById("adminEmail");
const statusElement = document.getElementById("messageStatus");
const tableBody = document.getElementById("enquiryTableBody");
const countElement = document.getElementById("enquiryCount");
const refreshButton = document.getElementById("refreshButton");
const logoutButton = document.getElementById("logoutButton");

let verifiedAdmin = false;
let currentUser = null;

function showStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.style.color = isError ? "#b42318" : "#1769ff";
}

function formatDate(value) {
  if (!value) return "Not available";

  let date;

  if (typeof value.toDate === "function") {
    date = value.toDate();
  } else if (typeof value.seconds === "number") {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-IN");
}

function createCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value || "—";
  return cell;
}

function renderEnquiries(enquiries) {
  tableBody.replaceChildren();

  if (!enquiries.length) {
    const row = document.createElement("tr");
    const cell = createCell("No enquiries found.");
    cell.colSpan = 6;
    row.appendChild(cell);
    tableBody.appendChild(row);
    countElement.textContent = "0";
    return;
  }

  enquiries.forEach((enquiry) => {
    const row = document.createElement("tr");

    row.appendChild(createCell(enquiry.name));
    row.appendChild(createCell(
      [enquiry.email, enquiry.phone].filter(Boolean).join(" | ")
    ));
    row.appendChild(createCell(enquiry.service));
    row.appendChild(createCell(enquiry.message));
    row.appendChild(createCell(formatDate(enquiry.createdAt)));
    row.appendChild(createCell(enquiry.status));

    tableBody.appendChild(row);
  });

  countElement.textContent = String(enquiries.length);
}

async function loadEnquiries() {
  if (!verifiedAdmin || !currentUser) return;

  refreshButton.disabled = true;
  showStatus("Loading customer enquiries...");

  try {
    const enquiriesQuery = query(
      collection(db, "enquiries"),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const snapshot = await getDocs(enquiriesQuery);

    const enquiries = snapshot.docs.map((document) => ({
      id: document.id,
      ...document.data()
    }));

    renderEnquiries(enquiries);

    showStatus(`Successfully loaded ${enquiries.length} enquiries.`);

  } catch (error) {
    console.error("Enquiries loading error:", error);

    showStatus(
      error.code === "permission-denied"
        ? "Access denied. Check Firestore Security Rules."
        : "Unable to load enquiries. Please try again.",
      true
    );

    tableBody.replaceChildren();

    const row = document.createElement("tr");
    const cell = createCell("Unable to load enquiries.");
    cell.colSpan = 6;
    row.appendChild(cell);
    tableBody.appendChild(row);

    countElement.textContent = "--";

  } finally {
    refreshButton.disabled = !verifiedAdmin;
  }
}

onAuthStateChanged(auth, async (user) => {
  verifiedAdmin = false;
  currentUser = null;
  refreshButton.disabled = true;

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

    currentUser = user;
    verifiedAdmin = true;

    emailElement.textContent = "Admin: " + user.email;

    await loadEnquiries();

  } catch (error) {
    console.error("Admin verification error:", error);
    showStatus("Admin verification failed.", true);

    await signOut(auth);
    window.location.replace("index.html");
  }
});

refreshButton.addEventListener("click", loadEnquiries);

logoutButton.addEventListener("click", async () => {
  if (!verifiedAdmin) return;

  try {
    verifiedAdmin = false;
    await signOut(auth);
    window.location.replace("index.html");

  } catch (error) {
    console.error("Logout error:", error);
    showStatus("Unable to logout. Please try again.", true);
  }
});
