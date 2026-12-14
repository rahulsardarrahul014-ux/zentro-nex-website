import { auth, db } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// ADMIN SECURITY
const ADMIN_EMAIL = "sabitasardar2234@gmail.com";
const ADMIN_UID = "o9fmf1UUAiTYXryhWcghQBQK4R93";

// HTML ELEMENTS
const emailElement = document.getElementById("adminEmail");

const totalElement = document.getElementById("totalServicesCount");
const activeElement = document.getElementById("activeServicesCount");
const inactiveElement = document.getElementById("inactiveServicesCount");

const tableBody = document.getElementById("servicesTableBody");
const statusElement = document.getElementById("servicesStatus");

const searchInput = document.getElementById("serviceSearch");
const refreshButton = document.getElementById("refreshServicesButton");
const logoutButton = document.getElementById("logoutButton");

const addButton = document.getElementById("addServiceButton");
const serviceForm = document.getElementById("serviceForm");
const formHeading = document.getElementById("serviceFormHeading");
const saveButton = document.getElementById("saveServiceButton");
const cancelButton = document.getElementById("cancelServiceButton");

const serviceIdInput = document.getElementById("serviceId");

const fields = {
  serviceName: document.getElementById("serviceName"),
  serviceNameHi: document.getElementById("serviceNameHi"),
  serviceNameOr: document.getElementById("serviceNameOr"),

  description: document.getElementById("serviceDescription"),
  descriptionHi: document.getElementById("serviceDescriptionHi"),
  descriptionOr: document.getElementById("serviceDescriptionOr"),

  icon: document.getElementById("serviceIcon"),
  status: document.getElementById("serviceStatus")
};

let allServices = [];
let verifiedAdmin = false;

// SAFE VALUE
function getValue(data, keys, fallback = "—") {
  for (const key of keys) {
    if (data[key] !== undefined && data[key] !== null) {
      return data[key];
    }
  }

  return fallback;
}

// SAFE TABLE CELL
function createCell(value) {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  return cell;
}

// DATE FORMAT
function formatDate(value) {
  if (!value) return "—";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  if (isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN");
}

// RESET FORM
function resetServiceForm() {
  serviceForm.reset();
  serviceIdInput.value = "";

  formHeading.textContent = "Add New Service";
  saveButton.textContent = "Save Service";

  serviceForm.hidden = true;
}

// OPEN ADD FORM
addButton.addEventListener("click", () => {
  if (!verifiedAdmin) return;

  resetServiceForm();

  fields.status.value = "active";

  serviceForm.hidden = false;
  formHeading.textContent = "Add New Service";

  serviceForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// CANCEL FORM
cancelButton.addEventListener("click", () => {
  resetServiceForm();
});

// LOAD SERVICES
async function loadServices() {
  if (!verifiedAdmin) return;

  statusElement.textContent = "Loading services...";

  tableBody.replaceChildren();

  totalElement.textContent = "...";
  activeElement.textContent = "...";
  inactiveElement.textContent = "...";

  try {
    const snapshot = await getDocs(
      collection(db, "services")
    );

    allServices = snapshot.docs.map((serviceDoc) => ({
      id: serviceDoc.id,
      ...serviceDoc.data()
    }));

    updateStatistics();
    applySearch();

    statusElement.textContent =
      allServices.length === 0
        ? "No services found in Firestore. Add your first service."
        : "Services loaded successfully.";

  } catch (error) {
    console.error("Services Loading Error:", error);

    totalElement.textContent = "Error";
    activeElement.textContent = "Error";
    inactiveElement.textContent = "Error";

    statusElement.textContent =
      error.code === "permission-denied"
        ? "Access denied. Check Firestore Security Rules."
        : "Unable to load services.";

    tableBody.replaceChildren();

    const row = document.createElement("tr");
    const cell = createCell("Unable to load services.");

    cell.colSpan = 7;
    row.appendChild(cell);
    tableBody.appendChild(row);
  }
}

// UPDATE STATISTICS
function updateStatistics() {
  const activeServices = allServices.filter(
    service => service.status === "active"
  );

  const inactiveServices = allServices.filter(
    service => service.status === "inactive"
  );

  totalElement.textContent = allServices.length;
  activeElement.textContent = activeServices.length;
  inactiveElement.textContent = inactiveServices.length;
}

// RENDER SERVICES
function renderServices(services) {
  tableBody.replaceChildren();

  if (services.length === 0) {
    const row = document.createElement("tr");
    const cell = createCell("No services available.");

    cell.colSpan = 7;

    row.appendChild(cell);
    tableBody.appendChild(row);

    return;
  }

  services.forEach((service, index) => {
    const row = document.createElement("tr");

    row.appendChild(createCell(index + 1));

    row.appendChild(
      createCell(
        getValue(service, ["serviceName", "name", "title"], service.id)
      )
    );

    row.appendChild(
      createCell(
        getValue(service, ["description", "serviceDescription", "details"])
      )
    );

    row.appendChild(
      createCell(
        getValue(service, ["price", "servicePrice", "amount"])
      )
    );

    row.appendChild(
      createCell(
        getValue(service, ["status", "serviceStatus"])
      )
    );

    row.appendChild(
      createCell(
        formatDate(
          getValue(service, ["createdAt", "created_at", "date"], null)
        )
      )
    );

    // ACTIONS
    const actionCell = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";

    editButton.style.margin = "3px";
    deleteButton.style.margin = "3px";
    deleteButton.style.background = "#dc3545";

    editButton.addEventListener("click", () => {
      editService(service);
    });

    deleteButton.addEventListener("click", () => {
      deleteService(service);
    });

    actionCell.append(editButton, deleteButton);
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });
}

// APPLY SEARCH
function applySearch() {
  const searchText = searchInput.value.trim().toLowerCase();

  const filteredServices = allServices.filter(service => {
    return Object.values(service).some(value => {
      if (value === null || value === undefined) return false;

      return String(value).toLowerCase().includes(searchText);
    });
  });

  renderServices(filteredServices);
}

// SEARCH
searchInput.addEventListener("input", applySearch);

// EDIT SERVICE
function editService(service) {
  if (!verifiedAdmin) return;

  serviceIdInput.value = service.id;

  fields.serviceName.value =
    getValue(service, ["serviceName", "name", "title"], "");

  fields.serviceNameHi.value =
    getValue(service, ["serviceNameHi"], fields.serviceName.value);

  fields.serviceNameOr.value =
    getValue(service, ["serviceNameOr"], fields.serviceName.value);

  fields.description.value =
    getValue(service, ["description", "serviceDescription", "details"], "");

  fields.descriptionHi.value =
    getValue(service, ["descriptionHi"], fields.description.value);

  fields.descriptionOr.value =
    getValue(service, ["descriptionOr"], fields.description.value);

  fields.icon.value =
    getValue(service, ["icon"], "🌐");

  fields.status.value =
    service.status === "inactive" ? "inactive" : "active";

  formHeading.textContent = "Edit Service";
  saveButton.textContent = "Update Service";

  serviceForm.hidden = false;

  serviceForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// SAVE SERVICE
serviceForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!verifiedAdmin) return;

  if (!serviceForm.reportValidity()) return;

  const serviceData = {
    serviceName: fields.serviceName.value.trim(),
    serviceNameHi: fields.serviceNameHi.value.trim(),
    serviceNameOr: fields.serviceNameOr.value.trim(),

    description: fields.description.value.trim(),
    descriptionHi: fields.descriptionHi.value.trim(),
    descriptionOr: fields.descriptionOr.value.trim(),

    icon: fields.icon.value.trim(),
    status: fields.status.value,
    updatedAt: serverTimestamp()
  };

  if (
    !serviceData.serviceName ||
    !serviceData.serviceNameHi ||
    !serviceData.serviceNameOr ||
    !serviceData.description ||
    !serviceData.descriptionHi ||
    !serviceData.descriptionOr ||
    !serviceData.icon
  ) {
    statusElement.textContent = "Please complete all service fields.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  try {
    const existingId = serviceIdInput.value;

    if (existingId) {
      await updateDoc(
        doc(db, "services", existingId),
        serviceData
      );

      statusElement.textContent = "Service updated successfully.";

    } else {
      await addDoc(
        collection(db, "services"),
        {
          ...serviceData,
          createdAt: serverTimestamp()
        }
      );

      statusElement.textContent = "New service added successfully.";
    }

    resetServiceForm();
    await loadServices();

  } catch (error) {
    console.error("Service Save Error:", error);

    statusElement.textContent =
      error.code === "permission-denied"
        ? "Permission denied. Check Admin UID and Firestore Rules."
        : "Unable to save service. Please check the console.";

  } finally {
    saveButton.disabled = false;
    saveButton.textContent = serviceIdInput.value
      ? "Update Service"
      : "Save Service";
  }
});

// DELETE SERVICE
async function deleteService(service) {
  if (!verifiedAdmin) return;

  const serviceName = getValue(
    service,
    ["serviceName", "name", "title"],
    service.id
  );

  const confirmed = window.confirm(
    `Are you sure you want to delete "${serviceName}"?`
  );

  if (!confirmed) return;

  statusElement.textContent = "Deleting service...";

  try {
    await deleteDoc(
      doc(db, "services", service.id)
    );

    statusElement.textContent = "Service deleted successfully.";

    if (serviceIdInput.value === service.id) {
      resetServiceForm();
    }

    await loadServices();

  } catch (error) {
    console.error("Service Delete Error:", error);

    statusElement.textContent =
      error.code === "permission-denied"
        ? "Permission denied. Admin access required."
        : "Unable to delete service.";
  }
}

// REFRESH
refreshButton.addEventListener("click", async () => {
  if (!verifiedAdmin) return;

  refreshButton.disabled = true;
  refreshButton.textContent = "Loading...";

  await loadServices();

  refreshButton.disabled = false;
  refreshButton.textContent = "Refresh";
});

// ADMIN AUTHENTICATION
onAuthStateChanged(auth, async user => {
  verifiedAdmin = false;

  if (!user) {
    window.location.replace("index.html");
    return;
  }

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

  await loadServices();
});

// LOGOUT
logoutButton.addEventListener("click", async () => {
  if (!verifiedAdmin) return;

  logoutButton.disabled = true;

  try {
    await signOut(auth);
    window.location.replace("index.html");

  } catch (error) {
    console.error("Logout Error:", error);

    statusElement.textContent =
      "Unable to logout. Please try again.";

    logoutButton.disabled = false;
  }
});
