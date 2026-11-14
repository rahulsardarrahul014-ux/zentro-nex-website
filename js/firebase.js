
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";

import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-analytics.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAknyRwOEWWVuzVsqwNcTWsGnZUWGhz-cw",
  authDomain: "zentro-nex.firebaseapp.com",
  projectId: "zentro-nex",
  storageBucket: "zentro-nex.firebasestorage.app",
  messagingSenderId: "382187220620",
  appId: "1:382187220620:web:3e0a0677078f5fddeb95a9",
  measurementId: "G-MS8GVWL3P9"
};

const app = initializeApp(firebaseConfig);

const analytics = getAnalytics(app);

const db = getFirestore(app);

const auth = getAuth(app);

export { app, analytics, db, auth };
