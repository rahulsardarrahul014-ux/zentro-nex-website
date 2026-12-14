import { auth, db } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// ADMIN SECURITY
const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

// HTML ELEMENTS
const adminEmail = document.getElementById("adminEmail");
const totalUsersCount = document.getElementById("totalUsersCount");
const usersTableBody = document.getElementById("usersTableBody");
const usersStatus = document.getElementById("usersStatus");
const userSearch = document.getElementById("userSearch");
const refreshUsersButton = document.getElementById("refreshUsersButton");
const logoutButton = document.getElementById("logoutButton");

let allUsers = [];
let verifiedAdmin = false;

// DATE FORMAT
function formatDate(timestamp) {
  if (!timestamp) return "Not available";

  let date;

  if (typeof timestamp.toDate === "function") {
    date = timestamp.toDate();
  } else {
    date = new Date(timestamp);
  }

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

// CREATE TABLE CELL SAFELY
function createCell(value) {
  const cell = document.createElement("td");
  cell.textContent = value || "—";
  return cell;
}

// DISPLAY USERS
function renderUsers(searchText = "") {

  usersTableBody.replaceChildren();

  const search = searchText.trim().toLowerCase();

  const filteredUsers = allUsers.filter((user) => {

    const searchableText = [
      user.name,
      user.email,
      user.phone,
      user.service,
      user.role
    ].join(" ").toLowerCase();

    return searchableText.includes(search);
  });

  if (filteredUsers.length === 0) {

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 7;
    cell.textContent = allUsers.length === 0
      ? "No registered users found."
      : "No matching users found.";

    row.appendChild(cell);
    usersTableBody.appendChild(row);

    return;
  }

  filteredUsers.forEach((user, index) => {

    const row = document.createElement("tr");

    row.appendChild(createCell(String(index + 1)));
    row.appendChild(createCell(user.name));
    row.appendChild(createCell(user.email));
    row.appendChild(createCell(user.phone));
    row.appendChild(createCell(user.service));
    row.appendChild(createCell(user.role));
    row.appendChild(createCell(formatDate(user.createdAt)));

    usersTableBody.appendChild(row);
  });

}

// LOAD USERS FROM FIRESTORE
async function loadUsers() {

  if (!verifiedAdmin) return;

  refreshUsersButton.disabled = true;
  refreshUsersButton.textContent = "Loading...";
  usersStatus.textContent = "Loading registered users...";
  totalUsersCount.textContent = "...";

  usersTableBody.innerHTML = `
    <tr>
      <td colspan="7">Loading registered users...</td>
    </tr>
  `;

  try {

    const usersRef = collection(db, "users");
    const snapshot = await getDocs(usersRef);

    allUsers = snapshot.docs.map((document) => {

      const data = document.data();

      return {
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        service: data.service || "",
        role: data.role || "user",
        createdAt: data.createdAt || null
      };

    });

    // SORT NEWEST USERS FIRST
    allUsers.sort((a, b) => {

      const dateA = a.createdAt?.toMillis
        ? a.createdAt.toMillis()
        : 0;

      const dateB = b.createdAt?.toMillis
        ? b.createdAt.toMillis()
        : 0;

      return dateB - dateA;
    });

    totalUsersCount.textContent = allUsers.length;

    renderUsers(userSearch.value);

    usersStatus.textContent =
      `Successfully loaded ${allUsers.length} registered users.`;

    console.log("Registered Users Loaded:", allUsers.length);

  } catch (error) {

    console.error("Users Loading Error:", error);

    allUsers = [];
    totalUsersCount.textContent = "Error";

    usersTableBody.innerHTML = `
      <tr>
        <td colspan="7">Unable to load registered users.</td>
      </tr>
    `;

    usersStatus.textContent =
      error.code === "permission-denied"
        ? "Access denied. Check Firestore Rules: Admin needs permission to list users."
        : "Unable to load users. Please check your Firebase connection.";

  } finally {

    refreshUsersButton.disabled = false;
    refreshUsersButton.textContent = "Refresh Users";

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

    adminEmail.textContent = "Admin: " + user.email;

    await loadUsers();

  } catch (error) {

    console.error("Admin Verification Error:", error);

    usersStatus.textContent = "Admin verification failed.";

    await signOut(auth);
    window.location.replace("index.html");

  }

});

// SEARCH USERS
userSearch.addEventListener("input", () => {
  renderUsers(userSearch.value);
});

// REFRESH USERS
refreshUsersButton.addEventListener("click", () => {
  loadUsers();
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

    console.error("Admin Logout Error:", error);

    usersStatus.textContent = "Logout failed. Please try again.";

    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";

  }

});
