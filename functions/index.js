
const { onRequest } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const logger = require("firebase-functions/logger");

initializeApp();

const db = getFirestore();

setGlobalOptions({
  maxInstances: 3,
  region: "asia-south1"
});

exports.submitEnquiry = onRequest(
  {
    cors: [
      "https://rahulsardarrahul014-ux.github.io",
      "http://localhost:5500"
    ]
  },
  async (req, res) => {

    if (req.method !== "POST") {
      return res.status(405).json({
        success: false,
        message: "Method not allowed"
      });
    }

    try {
      const { name, email, phone, service, message } = req.body || {};

      if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof service !== "string" ||
        typeof message !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid form data"
        });
      }

      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanPhone =
        typeof phone === "string" ? phone.trim() : "";
      const cleanService = service.trim();
      const cleanMessage = message.trim();

      if (
        cleanName.length < 2 ||
        cleanName.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
        cleanEmail.length > 254 ||
        cleanPhone.length > 20 ||
        cleanService.length < 2 ||
        cleanService.length > 100 ||
        cleanMessage.length < 10 ||
        cleanMessage.length > 3000
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid form details"
        });
      }

      const docRef = await db.collection("enquiries").add({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        service: cleanService,
        message: cleanMessage,
        status: "new",
        createdAt: FieldValue.serverTimestamp()
      });

      logger.info("New enquiry saved", {
        enquiryId: docRef.id
      });

      return res.status(200).json({
        success: true,
        message: "Enquiry submitted successfully"
      });

    } catch (error) {
      logger.error("Enquiry submission failed", error);

      return res.status(500).json({
        success: false,
        message: "Unable to submit enquiry"
      });
    }
  }
);


// =====================================
// ZENTRO NEX ADMIN AUTHORIZATION
// =====================================

async function verifyAdmin(req) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    throw new Error("UNAUTHORIZED");
  }

  const idToken = authorization.substring(7);

  const decoded = await getAuth().verifyIdToken(idToken);

  if (
    decoded.admin !== true ||
    decoded.email?.toLowerCase() !== "sabitasardar2234@gmail.com"
  ) {
    throw new Error("FORBIDDEN");
  }

  return decoded;
}

// =====================================
// ADMIN ENQUIRIES API
// =====================================

exports.adminListEnquiries = onRequest(
  {
    cors: [
      "https://rahulsardarrahul014-ux.github.io",
      "http://localhost:5500"
    ]
  },
  async (req, res) => {

    if (req.method !== "GET") {
      return res.status(405).json({
        success: false,
        message: "Method not allowed"
      });
    }

    try {
      await verifyAdmin(req);

      const snapshot = await db
        .collection("enquiries")
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();

      const enquiries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return res.status(200).json({
        success: true,
        total: enquiries.length,
        enquiries
      });

    } catch (error) {
      logger.error("Admin enquiries error:", error);

      const status =
        error.message === "UNAUTHORIZED" ? 401 :
        error.message === "FORBIDDEN" ? 403 : 500;

      return res.status(status).json({
        success: false,
        message:
          status === 401 ? "Authentication required" :
          status === 403 ? "Admin access denied" :
          "Unable to load enquiries"
      });
    }
  }
);


// =====================================
