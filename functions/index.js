
const { onRequest } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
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
