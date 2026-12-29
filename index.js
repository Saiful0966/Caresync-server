
// import "dotenv/config";
// import express from "express";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";

// const app = express();

// const allowedOrigins = [
//   "http://localhost:3000",
//   "http://127.0.0.1:3000",
// ];

// const corsOptions = {
//   origin(origin, callback) {
//     if (!origin || allowedOrigins.includes(origin)) {
//       return callback(null, true);
//     }
//     return callback(new Error("Not allowed by CORS"));
//   },
//   credentials: true,
//   methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// };

// app.use(cors(corsOptions));
// app.options(/.*/, cors(corsOptions));
// app.use(express.json());

// const client = new MongoClient(process.env.MONGODB_URL);

// export async function connectToMongoDB() {
//   try {
//     await client.connect();
//     console.log("You successfully connected to MongoDB!");
//     return client;
//   } catch (err) {
//     console.dir(err);
//   }
// }

// const connectedClient = await connectToMongoDB();
// const db = connectedClient.db("caresync");

// const usersCollection = db.collection("user");
// const doctorsCollection = db.collection("doctors");
// const appointmentsCollection = db.collection("appointments");
// const departmentsCollection = db.collection("departments");
// const transactionsCollection = db.collection("transactions");
// const slotsCollection = db.collection("slots");
// const wishlistCollection = db.collection("wishlist");

// // Health check
// app.get("/", (req, res) => {
//   res.send("CareSync server is running");
// });

// // ========================
// // Users APIs
// // ========================

// app.get("/user", async (req, res) => {
//   try {
//     const { role } = req.query;
//     const query = role ? { role: String(role).toLowerCase() } : {};
//     const users = await usersCollection.find(query).toArray();
//     res.send(users);
//   } catch (err) {
//     console.error("GET /user error:", err);
//     res.status(500).send({ message: "Failed to fetch users" });
//   }
// });

// app.get("/users", async (req, res) => {
//   try {
//     const { role } = req.query;
//     const query = role ? { role: String(role).toLowerCase() } : {};
//     const users = await usersCollection.find(query).toArray();
//     res.send(users);
//   } catch (err) {
//     console.error("GET /users error:", err);
//     res.status(500).send({ message: "Failed to fetch users" });
//   }
// });

// app.post("/user", async (req, res) => {
//   try {
//     const {
//       name,
//       email,
//       phone = "",
//       role = "patient",
//       image = "",
//       department = "",
//       status,
//       verificationStatus,
//     } = req.body;

//     if (!email) {
//       return res.status(400).send({ message: "Email is required" });
//     }

//     const normalizedEmail = String(email).toLowerCase().trim();
//     const normalizedRole = String(role).toLowerCase().trim();
//     const defaultStatus =
//       status || (normalizedRole === "doctor" ? "pending" : "active");
//     const defaultVerification =
//       verificationStatus ||
//       (normalizedRole === "doctor" ? "pending" : undefined);

//     const insertDoc = {
//       name: name || "User",
//       email: normalizedEmail,
//       phone: String(phone || "").trim(),
//       role: normalizedRole,
//       image,
//       department: String(department || "").trim(),
//       status: String(defaultStatus).toLowerCase(),
//       createdAt: new Date(),
//     };

//     if (defaultVerification) {
//       insertDoc.verificationStatus = String(defaultVerification).toLowerCase();
//     }

//     const result = await usersCollection.updateOne(
//       { email: normalizedEmail },
//       { $setOnInsert: insertDoc },
//       { upsert: true }
//     );

//     res.status(201).send(result);
//   } catch (err) {
//     console.error("POST /user error:", err);
//     res.status(500).send({ message: "Failed to save user" });
//   }
// });

// app.patch("/user/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid user id" });
//     }

//     const {
//       name,
//       role,
//       phone,
//       dateOfBirth,
//       address,
//       image,
//       imageUrl,
//       department,
//       specialization,
//       bmdc,
//       status,
//       verificationStatus,
//       education,
//     } = req.body;

//     const updateDoc = { updatedAt: new Date() };
//     if (name !== undefined) updateDoc.name = String(name).trim();
//     if (role !== undefined) {
//       const nextRole = String(role).toLowerCase();
//       updateDoc.role = nextRole;
//       if (nextRole === "doctor" && verificationStatus === undefined) {
//         updateDoc.verificationStatus = "pending";
//       }
//     }
//     if (phone !== undefined) updateDoc.phone = String(phone).trim();
//     if (dateOfBirth !== undefined) {
//       updateDoc.dateOfBirth = String(dateOfBirth).trim();
//     }
//     if (address !== undefined) updateDoc.address = String(address).trim();
//     if (image !== undefined) updateDoc.image = String(image).trim();
//     if (imageUrl !== undefined) updateDoc.imageUrl = String(imageUrl).trim();
//     if (department !== undefined) {
//       updateDoc.department = String(department).trim();
//     }
//     if (specialization !== undefined) {
//       updateDoc.specialization = String(specialization).trim();
//     }
//     if (bmdc !== undefined) updateDoc.bmdc = String(bmdc).trim();
//     if (status !== undefined) updateDoc.status = String(status).toLowerCase();
//     if (verificationStatus !== undefined) {
//       updateDoc.verificationStatus = String(verificationStatus).toLowerCase();
//     }
//     if (Array.isArray(education)) {
//       updateDoc.education = education;
//     }

//     const objectId = new ObjectId(id);
//     const result = await usersCollection.updateOne(
//       { _id: objectId },
//       { $set: updateDoc }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "User not found" });
//     }

//     const doctorSyncFields = {};
//     if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
//     if (updateDoc.department !== undefined) {
//       doctorSyncFields.department = updateDoc.department;
//     }
//     if (updateDoc.status !== undefined) {
//       doctorSyncFields.status = updateDoc.status;
//     }
//     if (updateDoc.verificationStatus !== undefined) {
//       doctorSyncFields.verificationStatus = updateDoc.verificationStatus;
//     }
//     if (Object.keys(doctorSyncFields).length > 0) {
//       doctorSyncFields.updatedAt = new Date();
//       await doctorsCollection.updateOne(
//         { _id: objectId },
//         { $set: doctorSyncFields }
//       );
//     }

//     const updated = await usersCollection.findOne({ _id: objectId });
//     res.send(updated);
//   } catch (err) {
//     console.error("PATCH /user/:id error:", err);
//     res.status(500).send({ message: "Failed to update user" });
//   }
// });

// app.patch("/user/:id/status", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid user id" });
//     }

//     const nextStatus = String(req.body?.status || "").toLowerCase();
//     if (!["active", "inactive", "suspended"].includes(nextStatus)) {
//       return res.status(400).send({ message: "Invalid status value" });
//     }

//     const result = await usersCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $set: { status: nextStatus, updatedAt: new Date() } }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "User not found" });
//     }

//     const updated = await usersCollection.findOne({ _id: new ObjectId(id) });
//     res.send(updated);
//   } catch (err) {
//     console.error("PATCH /user/:id/status error:", err);
//     res.status(500).send({ message: "Failed to update user status" });
//   }
// });

// app.delete("/user/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid user id" });
//     }

//     const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
//     if (result.deletedCount === 0) {
//       return res.status(404).send({ message: "User not found" });
//     }

//     res.send({ deleted: true, id });
//   } catch (err) {
//     console.error("DELETE /user/:id error:", err);
//     res.status(500).send({ message: "Failed to delete user" });
//   }
// });

// // ========================
// // Doctors APIs
// // ========================

// async function updateDoctorVerificationStatus(id, rawStatus) {
//   if (!ObjectId.isValid(id)) {
//     return { errorStatus: 400, message: "Invalid doctor id" };
//   }

//   const status = String(rawStatus || "").toLowerCase();
//   const allowed = ["pending", "approved", "verified", "rejected"];
//   if (!allowed.includes(status)) {
//     return { errorStatus: 400, message: "Invalid verification status" };
//   }

//   const normalized = status === "verified" ? "approved" : status;
//   const objectId = new ObjectId(id);

//   const updateFields = {
//     $set: {
//       verificationStatus: normalized,
//       status: normalized === "approved" ? "active" : normalized,
//       reviewedAt: new Date(),
//       updatedAt: new Date(),
//     },
//   };

//   const [docRes, userRes] = await Promise.all([
//     doctorsCollection.updateOne({ _id: objectId }, updateFields),
//     usersCollection.updateOne({ _id: objectId }, updateFields),
//   ]);

//   if (docRes.matchedCount === 0 && userRes.matchedCount === 0) {
//     return { errorStatus: 404, message: "Doctor not found" };
//   }

//   const updated =
//     (await doctorsCollection.findOne({ _id: objectId })) ||
//     (await usersCollection.findOne({ _id: objectId }));

//   return { doctor: updated };
// }

// app.get("/doctors", async (req, res) => {
//   try {
//     const { status, department, verifiedOnly } = req.query;
//     const query = {};
//     if (status) query.verificationStatus = String(status).toLowerCase();
//     if (department) {
//       query.department = new RegExp(`^${String(department).trim()}$`, "i");
//     }

//     let doctors = await doctorsCollection.find(query).toArray();

//     if (doctors.length === 0 && !status && !department) {
//       const userDoctors = await usersCollection
//         .find({ role: new RegExp("^doctor$", "i") })
//         .toArray();
//       doctors = userDoctors.map((doc) => ({
//         ...doc,
//         verificationStatus: doc.verificationStatus || "pending",
//       }));
//     }

//     if (String(verifiedOnly) === "true") {
//       doctors = doctors.filter((d) =>
//         ["approved", "verified"].includes(
//           String(d.verificationStatus || "").toLowerCase()
//         )
//       );
//     }

//     res.send(doctors);
//   } catch (err) {
//     console.error("GET /doctors error:", err);
//     res.status(500).send({ message: "Failed to fetch doctors" });
//   }
// });

// app.get("/doctors/profile", async (req, res) => {
//   try {
//     const email = String(req.query.email || "").trim().toLowerCase();
//     if (!email) {
//       return res.status(400).json({ message: "Email is required" });
//     }

//     const doc = await doctorsCollection.findOne({ email });
//     if (!doc) {
//       return res.status(404).json({ message: "Doctor profile not found" });
//     }

//     return res.json({ data: doc });
//   } catch (err) {
//     console.error("GET /doctors/profile error:", err);
//     return res.status(500).json({ message: "Failed to load profile" });
//   }
// });

// app.patch("/doctors/profile", async (req, res) => {
//   try {
//     const email = String(req.query.email || req.body?.email || "")
//       .trim()
//       .toLowerCase();

//     if (!email) {
//       return res.status(400).json({ message: "Email is required" });
//     }

//     const { email: _ignoredEmail, _id: _ignoredId, ...safeUpdates } =
//       req.body || {};

//     const normalizedImage =
//       typeof safeUpdates.image === "string"
//         ? safeUpdates.image.trim()
//         : typeof safeUpdates.avatarUrl === "string"
//           ? safeUpdates.avatarUrl.trim()
//           : undefined;

//     if (normalizedImage !== undefined) {
//       safeUpdates.image = normalizedImage;
//       safeUpdates.avatarUrl = normalizedImage;
//     }

//     const result = await doctorsCollection.findOneAndUpdate(
//       { email },
//       {
//         $set: {
//           ...safeUpdates,
//           email,
//           updatedAt: new Date(),
//         },
//       },
//       { upsert: true, returnDocument: "after" }
//     );

//     const updatedDoc = result?.value ?? result;

//     const userSyncFields = { updatedAt: new Date() };
//     if (normalizedImage !== undefined) {
//       userSyncFields.image = normalizedImage;
//     }
//     if (
//       typeof safeUpdates.fullName === "string" &&
//       safeUpdates.fullName.trim()
//     ) {
//       userSyncFields.name = safeUpdates.fullName.trim();
//     } else if (
//       typeof safeUpdates.name === "string" &&
//       safeUpdates.name.trim()
//     ) {
//       userSyncFields.name = safeUpdates.name.trim();
//     }
//     if (typeof safeUpdates.primarySpecialty === "string") {
//       userSyncFields.department = safeUpdates.primarySpecialty.trim();
//     }
//     if (typeof safeUpdates.phone === "string") {
//       userSyncFields.phone = safeUpdates.phone.trim();
//     }

//     if (Object.keys(userSyncFields).length > 1) {
//       await usersCollection.updateOne({ email }, { $set: userSyncFields });
//     }

//     return res.json({ data: updatedDoc });
//   } catch (err) {
//     console.error("PATCH /doctors/profile error:", err);
//     return res
//       .status(500)
//       .json({ message: err?.message || "Failed to save profile" });
//   }
// });

// app.get("/doctors/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid doctor id" });
//     }

//     let doctor = await doctorsCollection.findOne({ _id: new ObjectId(id) });
//     if (!doctor) {
//       doctor = await usersCollection.findOne({ _id: new ObjectId(id) });
//     }

//     if (!doctor) {
//       return res.status(404).send({ message: "Doctor not found" });
//     }

//     res.send(doctor);
//   } catch (err) {
//     console.error("GET /doctors/:id error:", err);
//     res.status(500).send({ message: "Failed to fetch doctor details" });
//   }
// });

// app.patch("/doctors/:id/status", async (req, res) => {
//   try {
//     const outcome = await updateDoctorVerificationStatus(
//       req.params.id,
//       req.body?.status
//     );
//     if (outcome.errorStatus) {
//       return res.status(outcome.errorStatus).send({ message: outcome.message });
//     }
//     res.send(outcome.doctor);
//   } catch (err) {
//     console.error("PATCH /doctors/:id/status error:", err);
//     res.status(500).send({ message: "Failed to update doctor status" });
//   }
// });

// app.patch("/doctors/:id", async (req, res) => {
//   try {
//     const outcome = await updateDoctorVerificationStatus(
//       req.params.id,
//       req.body?.status
//     );
//     if (outcome.errorStatus) {
//       return res.status(outcome.errorStatus).send({ message: outcome.message });
//     }
//     res.send(outcome.doctor);
//   } catch (err) {
//     console.error("PATCH /doctors/:id error:", err);
//     res.status(500).send({ message: "Failed to update doctor status" });
//   }
// });

// // ========================
// // Appointments APIs
// // ========================

// app.get("/appointments", async (req, res) => {
//   try {
//     const { doctorEmail, patientEmail } = req.query;
//     const query = {};
//     if (doctorEmail) {
//       query.doctorEmail = {
//         $regex: `^${String(doctorEmail).trim()}$`,
//         $options: "i",
//       };
//     }
//     if (patientEmail) {
//       query.patientEmail = {
//         $regex: `^${String(patientEmail).trim()}$`,
//         $options: "i",
//       };
//     }

//     const appointments = await appointmentsCollection
//       .find(query)
//       .sort({ date: -1, _id: -1 })
//       .toArray();

//     res.json(appointments);
//   } catch (err) {
//     console.error("GET /appointments error:", err);
//     res.status(500).json({ message: "Failed to fetch appointments" });
//   }
// });

// app.post("/appointments", async (req, res) => {
//   try {
//     const {
//       doctorId,
//       doctorName,
//       doctorEmail,
//       slotId,
//       bookingType = "slot",
//       patientId = "",
//       patientEmail = "",
//       patientName = "",
//       contactPhone = "",
//       symptoms = "",
//       medicalHistory = "",
//       mode = "Online",
//       date,
//       time,
//       fee = 0,
//       status = "pending",
//     } = req.body || {};

//     if (!date || !time || !String(symptoms).trim()) {
//       return res
//         .status(400)
//         .json({ message: "date, time, and symptoms are required" });
//     }

//     const normalizedMode =
//       String(mode).toLowerCase().includes("person") ||
//       String(mode).toLowerCase().includes("clinic")
//         ? "In-Person"
//         : "Online";

//     const appointmentDoc = {
//       doctorId: String(doctorId || ""),
//       doctorName: String(doctorName || "Dr. Specialist"),
//       doctorEmail: String(doctorEmail || "").toLowerCase().trim(),
//       slotId: slotId ? String(slotId) : null,
//       bookingType: bookingType === "advance" ? "advance" : "slot",
//       patientId: String(patientId),
//       patientEmail: String(patientEmail).toLowerCase().trim(),
//       patientName: String(patientName),
//       contactPhone: String(contactPhone).trim(),
//       symptoms: String(symptoms).trim(),
//       medicalHistory: String(medicalHistory).trim(),
//       mode: normalizedMode,
//       date: String(date).slice(0, 10),
//       time: String(time).trim(),
//       fee: Number(fee) || 0,
//       status: String(status || "pending").toLowerCase(),
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     };

//     const result = await appointmentsCollection.insertOne(appointmentDoc);

//     if (slotId && ObjectId.isValid(String(slotId))) {
//       await slotsCollection.updateOne(
//         { _id: new ObjectId(String(slotId)) },
//         { $set: { status: "booked", updatedAt: new Date() } }
//       );
//     }

//     return res.status(201).json({
//       ...appointmentDoc,
//       _id: result.insertedId,
//     });
//   } catch (err) {
//     console.error("POST /appointments error:", err);
//     return res.status(500).json({ message: "Failed to book appointment" });
//   }
// });

// app.get("/appointments/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid appointment id" });
//     }
//     const appointment = await appointmentsCollection.findOne({
//       _id: new ObjectId(id),
//     });
//     if (!appointment) {
//       return res.status(404).json({ message: "Appointment not found" });
//     }
//     return res.json({ data: appointment });
//   } catch (err) {
//     console.error("GET /appointments/:id error:", err);
//     return res.status(500).json({ message: "Failed to fetch appointment" });
//   }
// });

// app.patch("/appointments/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid appointment id" });
//     }

//     const allowedFields = [
//       "status",
//       "disease",
//       "symptoms",
//       "date",
//       "time",
//       "notes",
//     ];
//     const updates = { updatedAt: new Date() };
//     for (const key of allowedFields) {
//       if (req.body[key] !== undefined) {
//         updates[key] = req.body[key];
//       }
//     }

//     const result = await appointmentsCollection.findOneAndUpdate(
//       { _id: new ObjectId(id) },
//       { $set: updates },
//       { returnDocument: "after" }
//     );

//     if (!result) {
//       return res.status(404).json({ message: "Appointment not found" });
//     }

//     res.json({ data: result });
//   } catch (err) {
//     console.error("PATCH /appointments/:id error:", err);
//     res.status(500).json({ message: "Failed to update appointment" });
//   }
// });



// // ========================
// // Transactions APIs
// // ========================

// app.get("/transactions", async (req, res) => {
//   try {
//     const { patientEmail, doctorEmail, email } = req.query;
//     const query = {};

//     const targetPatientEmail = String(patientEmail || email || "")
//       .trim()
//       .toLowerCase();
//     const targetDoctorEmail = String(doctorEmail || "")
//       .trim()
//       .toLowerCase();

//     if (targetPatientEmail && targetDoctorEmail) {
//       query.$and = [
//         {
//           $or: [
//             { patientEmail: new RegExp(`^${targetPatientEmail}$`, "i") },
//             { email: new RegExp(`^${targetPatientEmail}$`, "i") },
//           ],
//         },
//         { doctorEmail: new RegExp(`^${targetDoctorEmail}$`, "i") },
//       ];
//     } else if (targetPatientEmail) {
//       query.$or = [
//         { patientEmail: new RegExp(`^${targetPatientEmail}$`, "i") },
//         { email: new RegExp(`^${targetPatientEmail}$`, "i") },
//       ];
//     } else if (targetDoctorEmail) {
//       query.doctorEmail = new RegExp(`^${targetDoctorEmail}$`, "i");
//     }

//     const tx = await transactionsCollection
//       .find(query)
//       .sort({ createdAt: -1, _id: -1 })
//       .toArray();

//     res.json(tx);
//   } catch (err) {
//     console.error("GET /transactions error:", err);
//     res.status(500).json({ message: "Failed to fetch transactions" });
//   }
// });

// app.post("/transactions", async (req, res) => {
//   try {
//     const body = req.body || {};
//     const patientEmail = String(body.patientEmail || body.email || "")
//       .trim()
//       .toLowerCase();
//     const doctorEmail = String(body.doctorEmail || "")
//       .trim()
//       .toLowerCase();

//     const txDoc = {
//       appointmentId: body.appointmentId ? String(body.appointmentId) : null,
//       transactionId: String(body.transactionId || body.sessionId || "").trim(),
//       patientName: String(body.patientName || "").trim(),
//       patientEmail,
//       doctorName: String(body.doctorName || "Doctor").trim(),
//       doctorEmail,
//       department: String(body.department || "General").trim(),
//       date: body.date ? String(body.date) : new Date().toISOString().slice(0, 10),
//       time: String(body.time || "").trim(),
//       amount: Number(body.amount) || 0,
//       paymentMethod: String(body.paymentMethod || body.method || "Stripe").trim(),
//       status: String(body.status || "paid").toLowerCase(),
//       paymentStatus: String(body.paymentStatus || body.status || "paid").toLowerCase(),
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     };

//     const result = await transactionsCollection.insertOne(txDoc);
//     res.status(201).json({ ...txDoc, _id: result.insertedId });
//   } catch (err) {
//     console.error("POST /transactions error:", err);
//     res.status(500).json({ message: "Failed to create transaction" });
//   }
// });





















// // ========================
// // Wishlist APIs
// // ========================

// app.get("/wishlist", async (req, res) => {
//   try {
//     const email = String(req.query.email || "").trim().toLowerCase();
//     const query = email ? { $or: [{ userEmail: email }, { email }] } : {};

//     const items = await wishlistCollection
//       .find(query)
//       .sort({ createdAt: -1, _id: -1 })
//       .toArray();

//     res.json(items);
//   } catch (err) {
//     console.error("GET /wishlist error:", err);
//     res.status(500).json({ message: "Failed to fetch wishlist" });
//   }
// });

// app.post("/wishlist", async (req, res) => {
//   try {
//     const body = req.body || {};
//     const email = String(body.userEmail || body.email || "")
//       .trim()
//       .toLowerCase();
//     const doctorId = String(body.doctorId || "").trim();

//     if (!email || !doctorId) {
//       return res
//         .status(400)
//         .json({ message: "userEmail and doctorId are required" });
//     }

//     const existing = await wishlistCollection.findOne({
//       doctorId,
//       $or: [{ userEmail: email }, { email }],
//     });

//     if (existing) {
//       await wishlistCollection.deleteOne({ _id: existing._id });
//       return res.json({ saved: false, removedId: existing._id });
//     }

//     const doc = {
//       userEmail: email,
//       email,
//       doctorId,
//       doctorName: String(body.doctorName || body.name || "Doctor").trim(),
//       specialization: String(
//         body.specialization || body.specialty || body.department || "Specialist"
//       ).trim(),
//       rating: body.rating ?? 4.8,
//       reviewsCount: body.reviewsCount ?? body.reviews ?? 0,
//       availability: String(body.availability || "Available Today").trim(),
//       location: String(body.location || body.city || "Dhaka, Bangladesh").trim(),
//       doctorImage: String(body.doctorImage || body.image || "").trim(),
//       createdAt: new Date(),
//     };

//     const result = await wishlistCollection.insertOne(doc);
//     return res.status(201).json({
//       saved: true,
//       data: { ...doc, _id: result.insertedId },
//     });
//   } catch (err) {
//     console.error("POST /wishlist error:", err);
//     res.status(500).json({ message: "Failed to save wishlist item" });
//   }
// });

// app.delete("/wishlist/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid wishlist id" });
//     }

//     const result = await wishlistCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     if (result.deletedCount === 0) {
//       return res.status(404).json({ message: "Wishlist item not found" });
//     }

//     res.json({ deleted: true, id });
//   } catch (err) {
//     console.error("DELETE /wishlist/:id error:", err);
//     res.status(500).json({ message: "Failed to delete wishlist item" });
//   }
// });

// app.delete("/wishlist", async (req, res) => {
//   try {
//     const email = String(req.query.email || "").trim().toLowerCase();
//     const query = email ? { $or: [{ userEmail: email }, { email }] } : {};

//     const result = await wishlistCollection.deleteMany(query);
//     res.json({ cleared: true, deletedCount: result.deletedCount });
//   } catch (err) {
//     console.error("DELETE /wishlist error:", err);
//     res.status(500).json({ message: "Failed to clear wishlist" });
//   }
// });

// // ========================
// // Transactions APIs
// // ========================

// app.get("/transactions", async (req, res) => {
//   try {
//     const tx = await transactionsCollection
//       .find({})
//       .sort({ createdAt: -1, _id: -1 })
//       .toArray();
//     res.json(tx);
//   } catch (err) {
//     console.error("GET /transactions error:", err);
//     res.status(500).json({ message: "Failed to fetch transactions" });
//   }
// });

// // ========================
// // Doctor Schedules Verification APIs
// // ========================

// app.get("/doctor-schedules", async (req, res) => {
//   try {
//     const slots = await slotsCollection
//       .find({})
//       .sort({ createdAt: -1, _id: -1 })
//       .limit(50)
//       .toArray();

//     const objectIds = [
//       ...new Set(
//         slots
//           .map((s) => String(s.doctorId || ""))
//           .filter((id) => ObjectId.isValid(id))
//       ),
//     ].map((id) => new ObjectId(id));

//     const doctorMap = new Map();
//     if (objectIds.length > 0) {
//       const [users, doctors] = await Promise.all([
//         usersCollection.find({ _id: { $in: objectIds } }).toArray(),
//         doctorsCollection.find({ _id: { $in: objectIds } }).toArray(),
//       ]);

//       for (const u of users) {
//         doctorMap.set(String(u._id), {
//           name: u.name || "",
//           email: u.email || "",
//           department: u.department || "",
//         });
//       }
//       for (const d of doctors) {
//         const prev = doctorMap.get(String(d._id)) || {};
//         doctorMap.set(String(d._id), {
//           name: d.name || prev.name || "",
//           email: d.email || prev.email || "",
//           department: d.department || prev.department || "",
//         });
//       }
//     }

//     const schedules = slots.map((slot) => {
//       const doc = doctorMap.get(String(slot.doctorId || ""));
//       return {
//         ...slot,
//         doctorName: slot.doctorName || doc?.name || "Doctor",
//         doctorEmail: slot.doctorEmail || doc?.email || "",
//         department: slot.department || doc?.department || "General Medicine",
//         schedule: `${slot.date || ""} (${slot.startTime || ""} - ${
//           slot.endTime || ""
//         })`.trim(),
//       };
//     });

//     res.json(schedules);
//   } catch (err) {
//     console.error("GET /doctor-schedules error:", err);
//     res.status(500).json({ message: "Failed to fetch doctor schedules" });
//   }
// });

// app.patch("/doctor-schedules/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid schedule id" });
//     }

//     const rawDecision = String(
//       req.body?.verificationStatus || req.body?.status || ""
//     ).toLowerCase();

//     const slotStatus =
//       rawDecision === "verified" || rawDecision === "approved"
//         ? "available"
//         : rawDecision === "rejected"
//           ? "rejected"
//           : "pending";

//     const result = await slotsCollection.findOneAndUpdate(
//       { _id: new ObjectId(id) },
//       {
//         $set: {
//           status: slotStatus,
//           verificationStatus: rawDecision || slotStatus,
//           reviewedAt: new Date(),
//           updatedAt: new Date(),
//         },
//       },
//       { returnDocument: "after" }
//     );

//     if (!result) {
//       return res.status(404).send({ message: "Schedule not found" });
//     }

//     res.json({ data: result });
//   } catch (err) {
//     console.error("PATCH /doctor-schedules/:id error:", err);
//     res.status(500).send({ message: "Failed to update schedule" });
//   }
// });

// // ========================
// // Slots APIs
// // ========================

// app.get("/slots", async (req, res) => {
//   try {
//     const { doctorId, doctorEmail, status, department, month } = req.query;
//     const query = {};

//     if (doctorId && String(doctorId) !== "doctor-demo") {
//       query.doctorId = String(doctorId);
//     }
//     if (doctorEmail) {
//       query.doctorEmail = new RegExp(`^${String(doctorEmail).trim()}$`, "i");
//     }
//     if (status && String(status).toLowerCase() !== "all") {
//       query.status = String(status).toLowerCase();
//     }
//     if (department && String(department).toLowerCase() !== "all") {
//       query.department = new RegExp(`^${String(department).trim()}$`, "i");
//     }
//     if (month && /^\d{4}-\d{2}$/.test(String(month))) {
//       query.date = new RegExp(`^${String(month)}`);
//     }

//     const slots = await slotsCollection
//       .find(query)
//       .sort({ date: 1, startTime: 1 })
//       .toArray();

//     const objectIds = [
//       ...new Set(
//         slots
//           .map((s) => String(s.doctorId || ""))
//           .filter((id) => ObjectId.isValid(id))
//       ),
//     ].map((id) => new ObjectId(id));

//     const doctorMap = new Map();
//     if (objectIds.length > 0) {
//       const [users, doctors] = await Promise.all([
//         usersCollection.find({ _id: { $in: objectIds } }).toArray(),
//         doctorsCollection.find({ _id: { $in: objectIds } }).toArray(),
//       ]);

//       for (const u of users) {
//         doctorMap.set(String(u._id), {
//           name: u.name || "",
//           email: u.email || "",
//           image: u.image || "",
//           department: u.department || "",
//         });
//       }
//       for (const d of doctors) {
//         const prev = doctorMap.get(String(d._id)) || {};
//         doctorMap.set(String(d._id), {
//           name: d.name || prev.name || "",
//           email: d.email || prev.email || "",
//           image: d.image || prev.image || "",
//           department: d.department || prev.department || "",
//         });
//       }
//     }

//     const enrichedSlots = slots.map((slot) => {
//       const doc = doctorMap.get(String(slot.doctorId || ""));
//       return {
//         ...slot,
//         doctorName: slot.doctorName || doc?.name || "Doctor",
//         doctorEmail: slot.doctorEmail || doc?.email || "",
//         doctorImage: slot.doctorImage || doc?.image || "",
//         department: slot.department || doc?.department || "General Medicine",
//       };
//     });

//     res.send(enrichedSlots);
//   } catch (err) {
//     console.error("GET /slots error:", err);
//     res.status(500).send({ message: "Failed to fetch slots" });
//   }
// });

// app.post("/slots", async (req, res) => {
//   try {
//     const {
//       doctorId,
//       doctorName,
//       doctorEmail,
//       doctorPhone,
//       department,
//       date,
//       startTime,
//       endTime,
//       mode,
//       fee,
//       status,
//     } = req.body;

//     if (!date || !startTime || !endTime) {
//       return res
//         .status(400)
//         .send({ message: "date, startTime, and endTime are required" });
//     }

//     let name = doctorName ? String(doctorName) : "";
//     let email = doctorEmail ? String(doctorEmail) : "";
//     let phone = doctorPhone ? String(doctorPhone) : "";
//     let dept = department ? String(department) : "";

//     if (
//       (!name || !email || !dept) &&
//       doctorId &&
//       ObjectId.isValid(String(doctorId))
//     ) {
//       const doctor = await usersCollection.findOne({
//         _id: new ObjectId(String(doctorId)),
//       });
//       if (doctor) {
//         name = name || doctor.name || "";
//         email = email || doctor.email || "";
//         phone = phone || doctor.phone || "";
//         dept = dept || doctor.department || "";
//       }
//     }

//     const slotDoc = {
//       doctorId: String(doctorId || "doctor-demo"),
//       doctorName: name,
//       doctorEmail: email,
//       doctorPhone: phone,
//       department: dept || "General Medicine",
//       date: String(date),
//       startTime: String(startTime),
//       endTime: String(endTime),
//       mode: mode === "In-Person" ? "In-Person" : "Online",
//       fee: Number(fee) || 1500,
//       status: String(status || "pending").toLowerCase(),
//       createdAt: new Date(),
//     };

//     const result = await slotsCollection.insertOne(slotDoc);
//     res.status(201).send({ ...slotDoc, _id: result.insertedId });
//   } catch (err) {
//     console.error("POST /slots error:", err);
//     res.status(500).send({ message: "Failed to create slot" });
//   }
// });

// app.patch("/slots/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid slot id" });
//     }

//     const { date, startTime, endTime, mode, fee, status, department } =
//       req.body;
//     const updateDoc = { updatedAt: new Date() };

//     if (date !== undefined) updateDoc.date = String(date);
//     if (startTime !== undefined) updateDoc.startTime = String(startTime);
//     if (endTime !== undefined) updateDoc.endTime = String(endTime);
//     if (department !== undefined) updateDoc.department = String(department);
//     if (mode !== undefined) {
//       updateDoc.mode = mode === "In-Person" ? "In-Person" : "Online";
//     }
//     if (fee !== undefined) {
//       const parsedFee = Number(fee);
//       if (Number.isNaN(parsedFee) || parsedFee < 0) {
//         return res.status(400).send({ message: "Invalid fee value" });
//       }
//       updateDoc.fee = parsedFee;
//     }
//     if (status !== undefined) {
//       const normalizedStatus = String(status).toLowerCase();
//       const allowedStatuses = ["pending", "available", "booked", "rejected"];
//       if (!allowedStatuses.includes(normalizedStatus)) {
//         return res.status(400).send({ message: "Invalid status value" });
//       }
//       updateDoc.status = normalizedStatus;
//       updateDoc.reviewedAt = new Date();
//     }

//     const result = await slotsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $set: updateDoc }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "Slot not found" });
//     }

//     const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
//     res.send({ ...result, slot: updatedSlot });
//   } catch (err) {
//     console.error("PATCH /slots/:id error:", err);
//     res.status(500).send({ message: "Failed to update slot" });
//   }
// });

// app.patch("/slots/:id/status", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid slot id" });
//     }

//     const normalizedStatus = String(req.body?.status || "").toLowerCase();
//     const allowedStatuses = ["pending", "available", "booked", "rejected"];
//     if (!allowedStatuses.includes(normalizedStatus)) {
//       return res.status(400).send({ message: "Invalid status value" });
//     }

//     const result = await slotsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: {
//           status: normalizedStatus,
//           reviewedAt: new Date(),
//           updatedAt: new Date(),
//         },
//       }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "Slot not found" });
//     }

//     const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
//     res.send(updatedSlot);
//   } catch (err) {
//     console.error("PATCH /slots/:id/status error:", err);
//     res.status(500).send({ message: "Failed to update slot status" });
//   }
// });

// app.delete("/slots/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid slot id" });
//     }

//     const result = await slotsCollection.deleteOne({
//       _id: new ObjectId(id),
//       status: { $ne: "booked" },
//     });

//     if (result.deletedCount === 0) {
//       return res
//         .status(404)
//         .send({ message: "Slot not found or already booked" });
//     }

//     res.send(result);
//   } catch (err) {
//     console.error("DELETE /slots/:id error:", err);
//     res.status(500).send({ message: "Failed to delete slot" });
//   }
// });

// const port = process.env.PORT || 5000;
// app.listen(port, () => {
//   console.log(`CareSync server is running on port ${port}`);
// });








import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import { GoogleGenAI } from "@google/genai";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URL);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const connectedClient = await connectToMongoDB();
const db = connectedClient.db("caresync");

const usersCollection = db.collection("user");
const doctorsCollection = db.collection("doctors");
const appointmentsCollection = db.collection("appointments");
const departmentsCollection = db.collection("departments");
const transactionsCollection = db.collection("transactions");
const slotsCollection = db.collection("slots");
const wishlistCollection = db.collection("wishlist");

// Health check
app.get("/", (req, res) => {
  res.send("CareSync server is running");
});

// ========================
// Users APIs
// ========================

app.get("/user", async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role: String(role).toLowerCase() } : {};
    const users = await usersCollection.find(query).toArray();
    res.send(users);
  } catch (err) {
    console.error("GET /user error:", err);
    res.status(500).send({ message: "Failed to fetch users" });
  }
});

app.get("/users", async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role: String(role).toLowerCase() } : {};
    const users = await usersCollection.find(query).toArray();
    res.send(users);
  } catch (err) {
    console.error("GET /users error:", err);
    res.status(500).send({ message: "Failed to fetch users" });
  }
});

app.post("/user", async (req, res) => {
  try {
    const {
      name,
      email,
      phone = "",
      role = "patient",
      image = "",
      department = "",
      status,
      verificationStatus,
    } = req.body;

    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedRole = String(role).toLowerCase().trim();
    const defaultStatus =
      status || (normalizedRole === "doctor" ? "pending" : "active");
    const defaultVerification =
      verificationStatus ||
      (normalizedRole === "doctor" ? "pending" : undefined);

    const insertDoc = {
      name: name || "User",
      email: normalizedEmail,
      phone: String(phone || "").trim(),
      role: normalizedRole,
      image,
      department: String(department || "").trim(),
      status: String(defaultStatus).toLowerCase(),
      createdAt: new Date(),
    };

    if (defaultVerification) {
      insertDoc.verificationStatus = String(defaultVerification).toLowerCase();
    }

    const result = await usersCollection.updateOne(
      { email: normalizedEmail },
      { $setOnInsert: insertDoc },
      { upsert: true }
    );

    res.status(201).send(result);
  } catch (err) {
    console.error("POST /user error:", err);
    res.status(500).send({ message: "Failed to save user" });
  }
});




// app.patch("/user/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid user id" });
//     }

//     const {
//       name,
//       role,
//       phone,
//       dateOfBirth,
//       address,
//       image,
//       imageUrl,
//       department,
//       specialization,
//       bmdc,
//       status,
//       verificationStatus,
//       education,
//     } = req.body;

//     const updateDoc = { updatedAt: new Date() };
//     if (name !== undefined) updateDoc.name = String(name).trim();
//     if (role !== undefined) {
//       const nextRole = String(role).toLowerCase();
//       updateDoc.role = nextRole;
//       if (nextRole === "doctor" && verificationStatus === undefined) {
//         updateDoc.verificationStatus = "pending";
//       }
//     }
//     if (phone !== undefined) updateDoc.phone = String(phone).trim();
//     if (dateOfBirth !== undefined) {
//       updateDoc.dateOfBirth = String(dateOfBirth).trim();
//     }
//     if (address !== undefined) updateDoc.address = String(address).trim();
//     if (image !== undefined) updateDoc.image = String(image).trim();
//     if (imageUrl !== undefined) updateDoc.imageUrl = String(imageUrl).trim();
//     if (department !== undefined) {
//       updateDoc.department = String(department).trim();
//     }
//     if (specialization !== undefined) {
//       updateDoc.specialization = String(specialization).trim();
//     }
//     if (bmdc !== undefined) updateDoc.bmdc = String(bmdc).trim();
//     if (status !== undefined) updateDoc.status = String(status).toLowerCase();
//     if (verificationStatus !== undefined) {
//       updateDoc.verificationStatus = String(verificationStatus).toLowerCase();
//     }
//     if (Array.isArray(education)) {
//       updateDoc.education = education;
//     }

//     const objectId = new ObjectId(id);
//     const result = await usersCollection.updateOne(
//       { _id: objectId },
//       { $set: updateDoc }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "User not found" });
//     }

//     const doctorSyncFields = {};
//     if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
//     if (updateDoc.department !== undefined) {
//       doctorSyncFields.department = updateDoc.department;
//     }
//     if (updateDoc.status !== undefined) {
//       doctorSyncFields.status = updateDoc.status;
//     }
//     if (updateDoc.verificationStatus !== undefined) {
//       doctorSyncFields.verificationStatus = updateDoc.verificationStatus;
//     }
//     if (Object.keys(doctorSyncFields).length > 0) {
//       doctorSyncFields.updatedAt = new Date();
//       await doctorsCollection.updateOne(
//         { _id: objectId },
//         { $set: doctorSyncFields }
//       );
//     }

//     const updated = await usersCollection.findOne({ _id: objectId });
//     res.send(updated);
//   } catch (err) {
//     console.error("PATCH /user/:id error:", err);
//     res.status(500).send({ message: "Failed to update user" });
//   }
// });






app.patch("/user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid user id" });
    }

    const {
      name,
      role,
      phone,
      gender,
      age,
      bloodGroup,
      dateOfBirth,
      address,
      image,
      imageUrl,
      department,
      specialization,
      bmdc,
      status,
      verificationStatus,
      education,
    } = req.body;

    const updateDoc = { updatedAt: new Date() };
    if (name !== undefined) updateDoc.name = String(name).trim();
    if (role !== undefined) {
      const nextRole = String(role).toLowerCase();
      updateDoc.role = nextRole;
      if (nextRole === "doctor" && verificationStatus === undefined) {
        updateDoc.verificationStatus = "pending";
      }
    }
    if (phone !== undefined) updateDoc.phone = String(phone).trim();
    if (gender !== undefined) updateDoc.gender = String(gender).trim();
    if (age !== undefined) {
      const trimmedAge = String(age).trim();
      const parsedAge = Number(trimmedAge);
      updateDoc.age =
        trimmedAge === "" || Number.isNaN(parsedAge) ? trimmedAge : parsedAge;
    }
    if (bloodGroup !== undefined) {
      updateDoc.bloodGroup = String(bloodGroup).trim();
    }
    if (dateOfBirth !== undefined) {
      updateDoc.dateOfBirth = String(dateOfBirth).trim();
    }
    if (address !== undefined) updateDoc.address = String(address).trim();
    if (image !== undefined) updateDoc.image = String(image).trim();
    if (imageUrl !== undefined) updateDoc.imageUrl = String(imageUrl).trim();
    if (department !== undefined) {
      updateDoc.department = String(department).trim();
    }
    if (specialization !== undefined) {
      updateDoc.specialization = String(specialization).trim();
    }
    if (bmdc !== undefined) updateDoc.bmdc = String(bmdc).trim();
    if (status !== undefined) updateDoc.status = String(status).toLowerCase();
    if (verificationStatus !== undefined) {
      updateDoc.verificationStatus = String(verificationStatus).toLowerCase();
    }
    if (Array.isArray(education)) {
      updateDoc.education = education;
    }

    const objectId = new ObjectId(id);
    const result = await usersCollection.updateOne(
      { _id: objectId },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "User not found" });
    }

    const doctorSyncFields = {};
    if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
    if (updateDoc.department !== undefined) {
      doctorSyncFields.department = updateDoc.department;
    }
    if (updateDoc.image !== undefined) {
      doctorSyncFields.image = updateDoc.image;
    }
    if (updateDoc.status !== undefined) {
      doctorSyncFields.status = updateDoc.status;
    }
    if (updateDoc.verificationStatus !== undefined) {
      doctorSyncFields.verificationStatus = updateDoc.verificationStatus;
    }
    if (Object.keys(doctorSyncFields).length > 0) {
      doctorSyncFields.updatedAt = new Date();
      await doctorsCollection.updateOne(
        { _id: objectId },
        { $set: doctorSyncFields }
      );
    }

    const updated = await usersCollection.findOne({ _id: objectId });
    res.send(updated);
  } catch (err) {
    console.error("PATCH /user/:id error:", err);
    res.status(500).send({ message: "Failed to update user" });
  }
});








app.patch("/user/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid user id" });
    }

    const nextStatus = String(req.body?.status || "").toLowerCase();
    if (!["active", "inactive", "suspended"].includes(nextStatus)) {
      return res.status(400).send({ message: "Invalid status value" });
    }

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: nextStatus, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "User not found" });
    }

    const updated = await usersCollection.findOne({ _id: new ObjectId(id) });
    res.send(updated);
  } catch (err) {
    console.error("PATCH /user/:id/status error:", err);
    res.status(500).send({ message: "Failed to update user status" });
  }
});

app.delete("/user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid user id" });
    }

    const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "User not found" });
    }

    res.send({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /user/:id error:", err);
    res.status(500).send({ message: "Failed to delete user" });
  }
});

// ========================
// Doctors APIs
// ========================

async function updateDoctorVerificationStatus(id, rawStatus) {
  if (!ObjectId.isValid(id)) {
    return { errorStatus: 400, message: "Invalid doctor id" };
  }

  const status = String(rawStatus || "").toLowerCase();
  const allowed = ["pending", "approved", "verified", "rejected"];
  if (!allowed.includes(status)) {
    return { errorStatus: 400, message: "Invalid verification status" };
  }

  const normalized = status === "verified" ? "approved" : status;
  const objectId = new ObjectId(id);

  const updateFields = {
    $set: {
      verificationStatus: normalized,
      status: normalized === "approved" ? "active" : normalized,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    },
  };

  const [docRes, userRes] = await Promise.all([
    doctorsCollection.updateOne({ _id: objectId }, updateFields),
    usersCollection.updateOne({ _id: objectId }, updateFields),
  ]);

  if (docRes.matchedCount === 0 && userRes.matchedCount === 0) {
    return { errorStatus: 404, message: "Doctor not found" };
  }

  const updated =
    (await doctorsCollection.findOne({ _id: objectId })) ||
    (await usersCollection.findOne({ _id: objectId }));

  return { doctor: updated };
}

app.get("/doctors", async (req, res) => {
  try {
    const { status, department, verifiedOnly } = req.query;
    const query = {};
    if (status) query.verificationStatus = String(status).toLowerCase();
    if (department) {
      query.department = new RegExp(`^${String(department).trim()}$`, "i");
    }

    let doctors = await doctorsCollection.find(query).toArray();

    if (doctors.length === 0 && !status && !department) {
      const userDoctors = await usersCollection
        .find({ role: new RegExp("^doctor$", "i") })
        .toArray();
      doctors = userDoctors.map((doc) => ({
        ...doc,
        verificationStatus: doc.verificationStatus || "pending",
      }));
    }

    if (String(verifiedOnly) === "true") {
      doctors = doctors.filter((d) =>
        ["approved", "verified"].includes(
          String(d.verificationStatus || "").toLowerCase()
        )
      );
    }

    res.send(doctors);
  } catch (err) {
    console.error("GET /doctors error:", err);
    res.status(500).send({ message: "Failed to fetch doctors" });
  }
});

app.get("/doctors/profile", async (req, res) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const doc = await doctorsCollection.findOne({ email });
    if (!doc) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    return res.json({ data: doc });
  } catch (err) {
    console.error("GET /doctors/profile error:", err);
    return res.status(500).json({ message: "Failed to load profile" });
  }
});

app.patch("/doctors/profile", async (req, res) => {
  try {
    const email = String(req.query.email || req.body?.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const { email: _ignoredEmail, _id: _ignoredId, ...safeUpdates } =
      req.body || {};

    const normalizedImage =
      typeof safeUpdates.image === "string"
        ? safeUpdates.image.trim()
        : typeof safeUpdates.avatarUrl === "string"
          ? safeUpdates.avatarUrl.trim()
          : undefined;

    if (normalizedImage !== undefined) {
      safeUpdates.image = normalizedImage;
      safeUpdates.avatarUrl = normalizedImage;
    }

    const result = await doctorsCollection.findOneAndUpdate(
      { email },
      {
        $set: {
          ...safeUpdates,
          email,
          updatedAt: new Date(),
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    const updatedDoc = result?.value ?? result;

    const userSyncFields = { updatedAt: new Date() };
    if (normalizedImage !== undefined) {
      userSyncFields.image = normalizedImage;
    }
    if (
      typeof safeUpdates.fullName === "string" &&
      safeUpdates.fullName.trim()
    ) {
      userSyncFields.name = safeUpdates.fullName.trim();
    } else if (
      typeof safeUpdates.name === "string" &&
      safeUpdates.name.trim()
    ) {
      userSyncFields.name = safeUpdates.name.trim();
    }
    if (typeof safeUpdates.primarySpecialty === "string") {
      userSyncFields.department = safeUpdates.primarySpecialty.trim();
    }
    if (typeof safeUpdates.phone === "string") {
      userSyncFields.phone = safeUpdates.phone.trim();
    }

    if (Object.keys(userSyncFields).length > 1) {
      await usersCollection.updateOne({ email }, { $set: userSyncFields });
    }

    return res.json({ data: updatedDoc });
  } catch (err) {
    console.error("PATCH /doctors/profile error:", err);
    return res
      .status(500)
      .json({ message: err?.message || "Failed to save profile" });
  }
});

app.get("/doctors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid doctor id" });
    }

    let doctor = await doctorsCollection.findOne({ _id: new ObjectId(id) });
    if (!doctor) {
      doctor = await usersCollection.findOne({ _id: new ObjectId(id) });
    }

    if (!doctor) {
      return res.status(404).send({ message: "Doctor not found" });
    }

    res.send(doctor);
  } catch (err) {
    console.error("GET /doctors/:id error:", err);
    res.status(500).send({ message: "Failed to fetch doctor details" });
  }
});

app.patch("/doctors/:id/status", async (req, res) => {
  try {
    const outcome = await updateDoctorVerificationStatus(
      req.params.id,
      req.body?.status
    );
    if (outcome.errorStatus) {
      return res.status(outcome.errorStatus).send({ message: outcome.message });
    }
    res.send(outcome.doctor);
  } catch (err) {
    console.error("PATCH /doctors/:id/status error:", err);
    res.status(500).send({ message: "Failed to update doctor status" });
  }
});

app.patch("/doctors/:id", async (req, res) => {
  try {
    const outcome = await updateDoctorVerificationStatus(
      req.params.id,
      req.body?.status
    );
    if (outcome.errorStatus) {
      return res.status(outcome.errorStatus).send({ message: outcome.message });
    }
    res.send(outcome.doctor);
  } catch (err) {
    console.error("PATCH /doctors/:id error:", err);
    res.status(500).send({ message: "Failed to update doctor status" });
  }
});

// ========================
// Appointments APIs
// ========================

app.get("/appointments", async (req, res) => {
  try {
    const { doctorEmail, patientEmail } = req.query;
    const query = {};
    if (doctorEmail) {
      query.doctorEmail = {
        $regex: `^${String(doctorEmail).trim()}$`,
        $options: "i",
      };
    }
    if (patientEmail) {
      query.patientEmail = {
        $regex: `^${String(patientEmail).trim()}$`,
        $options: "i",
      };
    }

    const appointments = await appointmentsCollection
      .find(query)
      .sort({ date: -1, _id: -1 })
      .toArray();

    res.json(appointments);
  } catch (err) {
    console.error("GET /appointments error:", err);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

app.post("/appointments", async (req, res) => {
  try {
    const {
      doctorId,
      doctorName,
      doctorEmail,
      slotId,
      bookingType = "slot",
      patientId = "",
      patientEmail = "",
      patientName = "",
      contactPhone = "",
      symptoms = "",
      medicalHistory = "",
      mode = "Online",
      date,
      time,
      fee = 0,
      status = "pending",
    } = req.body || {};

    if (!date || !time || !String(symptoms).trim()) {
      return res
        .status(400)
        .json({ message: "date, time, and symptoms are required" });
    }

    const normalizedMode =
      String(mode).toLowerCase().includes("person") ||
      String(mode).toLowerCase().includes("clinic")
        ? "In-Person"
        : "Online";

    const appointmentDoc = {
      doctorId: String(doctorId || ""),
      doctorName: String(doctorName || "Dr. Specialist"),
      doctorEmail: String(doctorEmail || "").toLowerCase().trim(),
      slotId: slotId ? String(slotId) : null,
      bookingType: bookingType === "advance" ? "advance" : "slot",
      patientId: String(patientId),
      patientEmail: String(patientEmail).toLowerCase().trim(),
      patientName: String(patientName),
      contactPhone: String(contactPhone).trim(),
      symptoms: String(symptoms).trim(),
      medicalHistory: String(medicalHistory).trim(),
      mode: normalizedMode,
      date: String(date).slice(0, 10),
      time: String(time).trim(),
      fee: Number(fee) || 0,
      status: String(status || "pending").toLowerCase(),
      paymentStatus: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await appointmentsCollection.insertOne(appointmentDoc);

    if (slotId && ObjectId.isValid(String(slotId))) {
      await slotsCollection.updateOne(
        { _id: new ObjectId(String(slotId)) },
        { $set: { status: "booked", updatedAt: new Date() } }
      );
    }

    return res.status(201).json({
      ...appointmentDoc,
      _id: result.insertedId,
    });
  } catch (err) {
    console.error("POST /appointments error:", err);
    return res.status(500).json({ message: "Failed to book appointment" });
  }
});

app.get("/appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }
    const appointment = await appointmentsCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    return res.json({ data: appointment });
  } catch (err) {
    console.error("GET /appointments/:id error:", err);
    return res.status(500).json({ message: "Failed to fetch appointment" });
  }
});

app.patch("/appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const allowedFields = [
      "status",
      "paymentStatus",
      "paymentMethod",
      "transactionId",
      "disease",
      "symptoms",
      "date",
      "time",
      "notes",
    ];
    const updates = { updatedAt: new Date() };
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const result = await appointmentsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const nextStatus = String(updates.status || result.status || "").toLowerCase();
    const nextPayStatus = String(
      updates.paymentStatus || result.paymentStatus || ""
    ).toLowerCase();

    if (
      ["completed", "paid", "succeeded"].includes(nextStatus) ||
      ["paid", "completed", "succeeded"].includes(nextPayStatus)
    ) {
      await transactionsCollection.updateOne(
        { appointmentId: String(result._id) },
        {
          $setOnInsert: {
            appointmentId: String(result._id),
            transactionId: String(
              updates.transactionId || result.transactionId || `APT-${result._id}`
            ),
            patientName: String(result.patientName || ""),
            patientEmail: String(result.patientEmail || "").toLowerCase().trim(),
            doctorName: String(result.doctorName || "Doctor"),
            doctorEmail: String(result.doctorEmail || "").toLowerCase().trim(),
            department: String(result.department || "General"),
            date: String(result.date || new Date().toISOString().slice(0, 10)),
            time: String(result.time || ""),
            amount: Number(result.fee) || 0,
            paymentMethod: String(
              updates.paymentMethod || result.paymentMethod || "Stripe"
            ),
            status: "paid",
            paymentStatus: "paid",
            createdAt: new Date(),
          },
          $set: { updatedAt: new Date() },
        },
        { upsert: true }
      );
    }

    res.json({ data: result });
  } catch (err) {
    console.error("PATCH /appointments/:id error:", err);
    res.status(500).json({ message: "Failed to update appointment" });
  }
});





// // ========================
// // departments APIs
// // ========================


// // GET /departments (with live doctor & appointment counts)
// app.get("/departments", async (req, res) => {
//   try {
//     const [departments, doctors, appointments] = await Promise.all([
//       departmentsCollection.find({}).sort({ createdAt: -1 }).toArray(),
//       doctorsCollection.find({}).toArray(),
//       appointmentsCollection.find({}).toArray(),
//     ]);

//     const doctorCountMap = new Map();
//     for (const doc of doctors) {
//       const key = String(doc.department || doc.specialization || "")
//         .trim()
//         .toLowerCase();
//       if (key) doctorCountMap.set(key, (doctorCountMap.get(key) || 0) + 1);
//     }

//     const apptCountMap = new Map();
//     for (const apt of appointments) {
//       const key = String(apt.department || apt.specialization || "")
//         .trim()
//         .toLowerCase();
//       if (key) apptCountMap.set(key, (apptCountMap.get(key) || 0) + 1);
//     }

//     const enriched = departments.map((dept) => {
//       const key = String(dept.name || "").trim().toLowerCase();
//       return {
//         ...dept,
//         doctorsCount: doctorCountMap.get(key) ?? dept.doctorsCount ?? 0,
//         appointmentsCount: apptCountMap.get(key) ?? 0,
//       };
//     });

//     res.send({
//       data: enriched,
//       totals: {
//         departments: enriched.length,
//         doctors: doctors.length,
//         appointments: appointments.length,
//       },
//     });
//   } catch (err) {
//     console.error("GET /departments error:", err);
//     res.status(500).send({ message: "Failed to load departments" });
//   }
// });

// // POST /departments
// app.post("/departments", async (req, res) => {
//   try {
//     const name = String(req.body?.name || "").trim();
//     const description = String(req.body?.description || "").trim();
//     const status =
//       String(req.body?.status || "Active").toLowerCase() === "inactive"
//         ? "Inactive"
//         : "Active";
//     const icon = String(req.body?.icon || "HeartPulse").trim();

//     if (!name) {
//       return res.status(400).send({ message: "Department name is required" });
//     }

//     const existing = await departmentsCollection.findOne({
//       name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
//     });
//     if (existing) {
//       return res.status(409).send({ message: "Department already exists" });
//     }

//     const doc = {
//       name,
//       description: description || `${name} treatments and specialist care.`,
//       status,
//       icon,
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     };

//     const result = await departmentsCollection.insertOne(doc);
//     res.status(201).send({ ...doc, _id: result.insertedId });
//   } catch (err) {
//     console.error("POST /departments error:", err);
//     res.status(500).send({ message: "Failed to create department" });
//   }
// });

// // PATCH /departments/:id
// app.patch("/departments/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid department id" });
//     }

//     const updateDoc = { updatedAt: new Date() };
//     if (req.body?.name !== undefined) {
//       updateDoc.name = String(req.body.name).trim();
//     }
//     if (req.body?.description !== undefined) {
//       updateDoc.description = String(req.body.description).trim();
//     }
//     if (req.body?.icon !== undefined) {
//       updateDoc.icon = String(req.body.icon).trim();
//     }
//     if (req.body?.status !== undefined) {
//       updateDoc.status =
//         String(req.body.status).toLowerCase() === "inactive"
//           ? "Inactive"
//           : "Active";
//     }

//     const objectId = new ObjectId(id);
//     const result = await departmentsCollection.updateOne(
//       { _id: objectId },
//       { $set: updateDoc }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "Department not found" });
//     }

//     const updated = await departmentsCollection.findOne({ _id: objectId });
//     res.send(updated);
//   } catch (err) {
//     console.error("PATCH /departments/:id error:", err);
//     res.status(500).send({ message: "Failed to update department" });
//   }
// });

// // DELETE /departments/:id
// app.delete("/departments/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({ message: "Invalid department id" });
//     }

//     const result = await departmentsCollection.deleteOne({
//       _id: new ObjectId(id),
//     });
//     if (result.deletedCount === 0) {
//       return res.status(404).send({ message: "Department not found" });
//     }

//     res.send({ deleted: true, id });
//   } catch (err) {
//     console.error("DELETE /departments/:id error:", err);
//     res.status(500).send({ message: "Failed to delete department" });
//   }
// });









// ========================
// departments APIs
// ========================

const normalizeDeptKey = (val) =>
  String(val || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const escapeRegex = (str) =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeDeptStatus = (status) =>
  String(status || "").trim().toLowerCase() === "inactive"
    ? "Inactive"
    : "Active";

// GET /departments (with live doctor & appointment counts)
app.get("/departments", async (req, res) => {
  try {
    const [departments, doctorUsers, doctorsDocs, appointments] =
      await Promise.all([
        departmentsCollection
          .find({})
          .sort({ createdAt: -1, name: 1 })
          .toArray(),
        usersCollection
          .find({ role: { $regex: /^doctor$/i } })
          .toArray(),
        doctorsCollection.find({}).toArray(),
        appointmentsCollection.find({}).toArray(),
      ]);

    // Email বা _id দিয়ে deduplicate করে doctor list বানানো
    const uniqueDoctorsMap = new Map();
    for (const d of [...doctorsDocs, ...doctorUsers]) {
      const key = String(d?.email || d?._id || "")
        .trim()
        .toLowerCase();
      if (!key) continue;
      const prev = uniqueDoctorsMap.get(key) || {};
      uniqueDoctorsMap.set(key, {
        ...prev,
        ...d,
        department:
          d?.department ||
          d?.specialization ||
          d?.primarySpecialty ||
          prev?.department ||
          prev?.specialization ||
          prev?.primarySpecialty ||
          "",
      });
    }
    const allDoctors = Array.from(uniqueDoctorsMap.values());

    const doctorCountMap = new Map();
    for (const doc of allDoctors) {
      const key = normalizeDeptKey(
        doc?.department || doc?.specialization || doc?.primarySpecialty
      );
      if (key) {
        doctorCountMap.set(key, (doctorCountMap.get(key) || 0) + 1);
      }
    }

    const apptCountMap = new Map();
    for (const apt of appointments) {
      const key = normalizeDeptKey(
        apt?.department || apt?.specialization || apt?.primarySpecialty
      );
      if (key) {
        apptCountMap.set(key, (apptCountMap.get(key) || 0) + 1);
      }
    }

    const enriched = departments.map((dept) => {
      const key = normalizeDeptKey(dept?.name);
      return {
        ...dept,
        status: normalizeDeptStatus(dept?.status),
        doctorsCount: doctorCountMap.get(key) ?? 0,
        appointmentsCount: apptCountMap.get(key) ?? 0,
      };
    });

    const activeDepartments = enriched.filter(
      (d) => d.status === "Active"
    ).length;

    res.send({
      data: enriched,
      totals: {
        departments: enriched.length,
        activeDepartments,
        doctors: allDoctors.length,
        appointments: appointments.length,
      },
    });
  } catch (err) {
    console.error("GET /departments error:", err);
    res.status(500).send({ message: "Failed to load departments" });
  }
});

// POST /departments
app.post("/departments", async (req, res) => {
  try {
    const name = String(req.body?.name || "")
      .trim()
      .replace(/\s+/g, " ");
    const description = String(req.body?.description || "").trim();
    const status = normalizeDeptStatus(req.body?.status);
    const icon = String(req.body?.icon || "HeartPulse").trim() || "HeartPulse";

    if (!name) {
      return res.status(400).send({ message: "Department name is required" });
    }

    const existing = await departmentsCollection.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    });
    if (existing) {
      return res.status(409).send({ message: "Department already exists" });
    }

    const now = new Date();
    const doc = {
      name,
      description: description || `${name} treatments and specialist care.`,
      status,
      icon,
      createdAt: now,
      updatedAt: now,
    };

    const result = await departmentsCollection.insertOne(doc);
    res.status(201).send({
      ...doc,
      _id: result.insertedId,
      doctorsCount: 0,
      appointmentsCount: 0,
    });
  } catch (err) {
    console.error("POST /departments error:", err);
    res.status(500).send({ message: "Failed to create department" });
  }
});

// PATCH /departments/:id
app.patch("/departments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid department id" });
    }

    const objectId = new ObjectId(id);
    const updateDoc = { updatedAt: new Date() };
    let hasFieldUpdate = false;

    if (req.body?.name !== undefined) {
      const nextName = String(req.body.name || "")
        .trim()
        .replace(/\s+/g, " ");
      if (!nextName) {
        return res
          .status(400)
          .send({ message: "Department name cannot be empty" });
      }

      const duplicate = await departmentsCollection.findOne({
        _id: { $ne: objectId },
        name: { $regex: `^${escapeRegex(nextName)}$`, $options: "i" },
      });
      if (duplicate) {
        return res
          .status(409)
          .send({ message: "Another department already uses this name" });
      }

      updateDoc.name = nextName;
      hasFieldUpdate = true;
    }

    if (req.body?.description !== undefined) {
      updateDoc.description = String(req.body.description || "").trim();
      hasFieldUpdate = true;
    }

    if (req.body?.icon !== undefined) {
      updateDoc.icon = String(req.body.icon || "").trim() || "HeartPulse";
      hasFieldUpdate = true;
    }

    if (req.body?.status !== undefined) {
      updateDoc.status = normalizeDeptStatus(req.body.status);
      hasFieldUpdate = true;
    }

    if (!hasFieldUpdate) {
      return res
        .status(400)
        .send({ message: "No valid fields provided to update" });
    }

    const result = await departmentsCollection.updateOne(
      { _id: objectId },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Department not found" });
    }

    const updated = await departmentsCollection.findOne({ _id: objectId });
    const deptKey = normalizeDeptKey(updated?.name);

    const [doctorUsers, doctorsDocs, appointments] = await Promise.all([
      usersCollection.find({ role: { $regex: /^doctor$/i } }).toArray(),
      doctorsCollection.find({}).toArray(),
      appointmentsCollection.find({}).toArray(),
    ]);

    const uniqueDoctorsMap = new Map();
    for (const d of [...doctorsDocs, ...doctorUsers]) {
      const key = String(d?.email || d?._id || "")
        .trim()
        .toLowerCase();
      if (!key) continue;
      uniqueDoctorsMap.set(key, { ...uniqueDoctorsMap.get(key), ...d });
    }

    const doctorsCount = Array.from(uniqueDoctorsMap.values()).filter(
      (doc) =>
        normalizeDeptKey(
          doc?.department || doc?.specialization || doc?.primarySpecialty
        ) === deptKey
    ).length;

    const appointmentsCount = appointments.filter(
      (apt) =>
        normalizeDeptKey(
          apt?.department || apt?.specialization || apt?.primarySpecialty
        ) === deptKey
    ).length;

    res.send({
      ...updated,
      status: normalizeDeptStatus(updated?.status),
      doctorsCount,
      appointmentsCount,
    });
  } catch (err) {
    console.error("PATCH /departments/:id error:", err);
    res.status(500).send({ message: "Failed to update department" });
  }
});

// DELETE /departments/:id
app.delete("/departments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid department id" });
    }

    const result = await departmentsCollection.deleteOne({
      _id: new ObjectId(id),
    });
    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Department not found" });
    }

    res.send({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /departments/:id error:", err);
    res.status(500).send({ message: "Failed to delete department" });
  }
});


// ========================
// Transactions APIs (Single Source)
// ========================

app.get("/transactions", async (req, res) => {
  try {
    const { patientEmail, doctorEmail, email, includeAppointments } = req.query;
    const query = {};

    const targetPatientEmail = String(patientEmail || email || "")
      .trim()
      .toLowerCase();
    const targetDoctorEmail = String(doctorEmail || "")
      .trim()
      .toLowerCase();

    if (targetPatientEmail && targetDoctorEmail) {
      query.$and = [
        {
          $or: [
            { patientEmail: new RegExp(`^${targetPatientEmail}$`, "i") },
            { email: new RegExp(`^${targetPatientEmail}$`, "i") },
          ],
        },
        { doctorEmail: new RegExp(`^${targetDoctorEmail}$`, "i") },
      ];
    } else if (targetPatientEmail) {
      query.$or = [
        { patientEmail: new RegExp(`^${targetPatientEmail}$`, "i") },
        { email: new RegExp(`^${targetPatientEmail}$`, "i") },
      ];
    } else if (targetDoctorEmail) {
      query.doctorEmail = new RegExp(`^${targetDoctorEmail}$`, "i");
    }

    const tx = await transactionsCollection
      .find(query)
      .sort({ createdAt: -1, _id: -1 })
      .toArray();

    if (tx.length === 0 && String(includeAppointments) === "true") {
      const apptQuery = targetPatientEmail
        ? { patientEmail: new RegExp(`^${targetPatientEmail}$`, "i") }
        : {};
      const appts = await appointmentsCollection
        .find({
          ...apptQuery,
          $or: [
            { status: { $in: ["completed", "paid", "succeeded"] } },
            { paymentStatus: { $in: ["paid", "completed", "succeeded"] } },
          ],
        })
        .sort({ date: -1, _id: -1 })
        .toArray();

      const fallbackTx = appts.map((a) => ({
        _id: a._id,
        appointmentId: String(a._id),
        doctorName: a.doctorName || "Doctor",
        doctorEmail: a.doctorEmail || "",
        department: a.department || "General",
        patientName: a.patientName || "",
        patientEmail: a.patientEmail || "",
        date: a.date || "",
        time: a.time || "",
        amount: Number(a.fee) || 0,
        paymentMethod: a.paymentMethod || "Stripe",
        status: "paid",
        paymentStatus: "paid",
        createdAt: a.updatedAt || a.createdAt || new Date(),
      }));
      return res.json(fallbackTx);
    }

    res.json(tx);
  } catch (err) {
    console.error("GET /transactions error:", err);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

app.post("/transactions", async (req, res) => {
  try {
    const body = req.body || {};
    const patientEmail = String(body.patientEmail || body.email || "")
      .trim()
      .toLowerCase();
    const doctorEmail = String(body.doctorEmail || "")
      .trim()
      .toLowerCase();

    const txDoc = {
      appointmentId: body.appointmentId ? String(body.appointmentId) : null,
      transactionId: String(body.transactionId || body.sessionId || "").trim(),
      patientName: String(body.patientName || "").trim(),
      patientEmail,
      doctorName: String(body.doctorName || "Doctor").trim(),
      doctorEmail,
      department: String(body.department || "General").trim(),
      date: body.date ? String(body.date) : new Date().toISOString().slice(0, 10),
      time: String(body.time || "").trim(),
      amount: Number(body.amount) || 0,
      paymentMethod: String(body.paymentMethod || body.method || "Stripe").trim(),
      status: String(body.status || "paid").toLowerCase(),
      paymentStatus: String(body.paymentStatus || body.status || "paid").toLowerCase(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await transactionsCollection.insertOne(txDoc);
    res.status(201).json({ ...txDoc, _id: result.insertedId });
  } catch (err) {
    console.error("POST /transactions error:", err);
    res.status(500).json({ message: "Failed to create transaction" });
  }
});



app.patch("/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid transaction id" });
    }

    const rawStatus = req.body?.paymentStatus ?? req.body?.status;
    if (!rawStatus) {
      return res.status(400).send({ message: "Status is required" });
    }

    const normalized = String(rawStatus).trim().toLowerCase();
    const objectId = new ObjectId(id);

    const txUpdate = await transactionsCollection.updateOne(
      { _id: objectId },
      {
        $set: {
          status: normalized,
          paymentStatus: normalized,
          updatedAt: new Date(),
        },
      }
    );

    if (txUpdate.matchedCount > 0) {
      const updatedTx = await transactionsCollection.findOne({ _id: objectId });
      return res.send(updatedTx);
    }

    // Fallback: row যদি appointments collection থেকে এসে থাকে
    const apptUpdate = await appointmentsCollection.updateOne(
      { _id: objectId },
      {
        $set: {
          paymentStatus: normalized,
          status: normalized === "failed" ? "cancelled" : "scheduled",
          updatedAt: new Date(),
        },
      }
    );

    if (apptUpdate.matchedCount === 0) {
      return res.status(404).send({ message: "Transaction not found" });
    }

    const updatedAppt = await appointmentsCollection.findOne({ _id: objectId });
    return res.send(updatedAppt);
  } catch (err) {
    console.error("PATCH /transactions/:id error:", err);
    return res.status(500).send({ message: "Failed to update transaction" });
  }
});













// ========================
// Wishlist APIs
// ========================

app.get("/wishlist", async (req, res) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    const query = email ? { $or: [{ userEmail: email }, { email }] } : {};

    const items = await wishlistCollection
      .find(query)
      .sort({ createdAt: -1, _id: -1 })
      .toArray();

    res.json(items);
  } catch (err) {
    console.error("GET /wishlist error:", err);
    res.status(500).json({ message: "Failed to fetch wishlist" });
  }
});

app.post("/wishlist", async (req, res) => {
  try {
    const body = req.body || {};
    const email = String(body.userEmail || body.email || "")
      .trim()
      .toLowerCase();
    const doctorId = String(body.doctorId || "").trim();

    if (!email || !doctorId) {
      return res
        .status(400)
        .json({ message: "userEmail and doctorId are required" });
    }

    const existing = await wishlistCollection.findOne({
      doctorId,
      $or: [{ userEmail: email }, { email }],
    });

    if (existing) {
      await wishlistCollection.deleteOne({ _id: existing._id });
      return res.json({ saved: false, removedId: existing._id });
    }

    const doc = {
      userEmail: email,
      email,
      doctorId,
      doctorName: String(body.doctorName || body.name || "Doctor").trim(),
      specialization: String(
        body.specialization || body.specialty || body.department || "Specialist"
      ).trim(),
      rating: body.rating ?? 4.8,
      reviewsCount: body.reviewsCount ?? body.reviews ?? 0,
      availability: String(body.availability || "Available Today").trim(),
      location: String(body.location || body.city || "Dhaka, Bangladesh").trim(),
      doctorImage: String(body.doctorImage || body.image || "").trim(),
      createdAt: new Date(),
    };

    const result = await wishlistCollection.insertOne(doc);
    return res.status(201).json({
      saved: true,
      data: { ...doc, _id: result.insertedId },
    });
  } catch (err) {
    console.error("POST /wishlist error:", err);
    res.status(500).json({ message: "Failed to save wishlist item" });
  }
});

app.delete("/wishlist/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid wishlist id" });
    }

    const result = await wishlistCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Wishlist item not found" });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /wishlist/:id error:", err);
    res.status(500).json({ message: "Failed to delete wishlist item" });
  }
});

app.delete("/wishlist", async (req, res) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    const query = email ? { $or: [{ userEmail: email }, { email }] } : {};

    const result = await wishlistCollection.deleteMany(query);
    res.json({ cleared: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error("DELETE /wishlist error:", err);
    res.status(500).json({ message: "Failed to clear wishlist" });
  }
});

// ========================
// Doctor Schedules Verification APIs
// ========================

app.get("/doctor-schedules", async (req, res) => {
  try {
    const slots = await slotsCollection
      .find({})
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .toArray();

    const objectIds = [
      ...new Set(
        slots
          .map((s) => String(s.doctorId || ""))
          .filter((id) => ObjectId.isValid(id))
      ),
    ].map((id) => new ObjectId(id));

    const doctorMap = new Map();
    if (objectIds.length > 0) {
      const [users, doctors] = await Promise.all([
        usersCollection.find({ _id: { $in: objectIds } }).toArray(),
        doctorsCollection.find({ _id: { $in: objectIds } }).toArray(),
      ]);

      for (const u of users) {
        doctorMap.set(String(u._id), {
          name: u.name || "",
          email: u.email || "",
          department: u.department || "",
        });
      }
      for (const d of doctors) {
        const prev = doctorMap.get(String(d._id)) || {};
        doctorMap.set(String(d._id), {
          name: d.name || prev.name || "",
          email: d.email || prev.email || "",
          department: d.department || prev.department || "",
        });
      }
    }

    const schedules = slots.map((slot) => {
      const doc = doctorMap.get(String(slot.doctorId || ""));
      return {
        ...slot,
        doctorName: slot.doctorName || doc?.name || "Doctor",
        doctorEmail: slot.doctorEmail || doc?.email || "",
        department: slot.department || doc?.department || "General Medicine",
        schedule: `${slot.date || ""} (${slot.startTime || ""} - ${
          slot.endTime || ""
        })`.trim(),
      };
    });

    res.json(schedules);
  } catch (err) {
    console.error("GET /doctor-schedules error:", err);
    res.status(500).json({ message: "Failed to fetch doctor schedules" });
  }
});

app.patch("/doctor-schedules/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid schedule id" });
    }

    const rawDecision = String(
      req.body?.verificationStatus || req.body?.status || ""
    ).toLowerCase();

    const slotStatus =
      rawDecision === "verified" || rawDecision === "approved"
        ? "available"
        : rawDecision === "rejected"
          ? "rejected"
          : "pending";

    const result = await slotsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: slotStatus,
          verificationStatus: rawDecision || slotStatus,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).send({ message: "Schedule not found" });
    }

    res.json({ data: result });
  } catch (err) {
    console.error("PATCH /doctor-schedules/:id error:", err);
    res.status(500).send({ message: "Failed to update schedule" });
  }
});

// ========================
// Slots APIs
// ========================

app.get("/slots", async (req, res) => {
  try {
    const { doctorId, doctorEmail, status, department, month } = req.query;
    const query = {};

    if (doctorId && String(doctorId) !== "doctor-demo") {
      query.doctorId = String(doctorId);
    }
    if (doctorEmail) {
      query.doctorEmail = new RegExp(`^${String(doctorEmail).trim()}$`, "i");
    }
    if (status && String(status).toLowerCase() !== "all") {
      query.status = String(status).toLowerCase();
    }
    if (department && String(department).toLowerCase() !== "all") {
      query.department = new RegExp(`^${String(department).trim()}$`, "i");
    }
    if (month && /^\d{4}-\d{2}$/.test(String(month))) {
      query.date = new RegExp(`^${String(month)}`);
    }

    const slots = await slotsCollection
      .find(query)
      .sort({ date: 1, startTime: 1 })
      .toArray();

    const objectIds = [
      ...new Set(
        slots
          .map((s) => String(s.doctorId || ""))
          .filter((id) => ObjectId.isValid(id))
      ),
    ].map((id) => new ObjectId(id));

    const doctorMap = new Map();
    if (objectIds.length > 0) {
      const [users, doctors] = await Promise.all([
        usersCollection.find({ _id: { $in: objectIds } }).toArray(),
        doctorsCollection.find({ _id: { $in: objectIds } }).toArray(),
      ]);

      for (const u of users) {
        doctorMap.set(String(u._id), {
          name: u.name || "",
          email: u.email || "",
          image: u.image || "",
          department: u.department || "",
        });
      }
      for (const d of doctors) {
        const prev = doctorMap.get(String(d._id)) || {};
        doctorMap.set(String(d._id), {
          name: d.name || prev.name || "",
          email: d.email || prev.email || "",
          image: d.image || prev.image || "",
          department: d.department || prev.department || "",
        });
      }
    }

    const enrichedSlots = slots.map((slot) => {
      const doc = doctorMap.get(String(slot.doctorId || ""));
      return {
        ...slot,
        doctorName: slot.doctorName || doc?.name || "Doctor",
        doctorEmail: slot.doctorEmail || doc?.email || "",
        doctorImage: slot.doctorImage || doc?.image || "",
        department: slot.department || doc?.department || "General Medicine",
      };
    });

    res.send(enrichedSlots);
  } catch (err) {
    console.error("GET /slots error:", err);
    res.status(500).send({ message: "Failed to fetch slots" });
  }
});

app.post("/slots", async (req, res) => {
  try {
    const {
      doctorId,
      doctorName,
      doctorEmail,
      doctorPhone,
      department,
      date,
      startTime,
      endTime,
      mode,
      fee,
      status,
    } = req.body;

    if (!date || !startTime || !endTime) {
      return res
        .status(400)
        .send({ message: "date, startTime, and endTime are required" });
    }

    let name = doctorName ? String(doctorName) : "";
    let email = doctorEmail ? String(doctorEmail) : "";
    let phone = doctorPhone ? String(doctorPhone) : "";
    let dept = department ? String(department) : "";

    if (
      (!name || !email || !dept) &&
      doctorId &&
      ObjectId.isValid(String(doctorId))
    ) {
      const doctor = await usersCollection.findOne({
        _id: new ObjectId(String(doctorId)),
      });
      if (doctor) {
        name = name || doctor.name || "";
        email = email || doctor.email || "";
        phone = phone || doctor.phone || "";
        dept = dept || doctor.department || "";
      }
    }

    const slotDoc = {
      doctorId: String(doctorId || "doctor-demo"),
      doctorName: name,
      doctorEmail: email,
      doctorPhone: phone,
      department: dept || "General Medicine",
      date: String(date),
      startTime: String(startTime),
      endTime: String(endTime),
      mode: mode === "In-Person" ? "In-Person" : "Online",
      fee: Number(fee) || 1500,
      status: String(status || "pending").toLowerCase(),
      createdAt: new Date(),
    };

    const result = await slotsCollection.insertOne(slotDoc);
    res.status(201).send({ ...slotDoc, _id: result.insertedId });
  } catch (err) {
    console.error("POST /slots error:", err);
    res.status(500).send({ message: "Failed to create slot" });
  }
});

app.patch("/slots/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid slot id" });
    }

    const { date, startTime, endTime, mode, fee, status, department } =
      req.body;
    const updateDoc = { updatedAt: new Date() };

    if (date !== undefined) updateDoc.date = String(date);
    if (startTime !== undefined) updateDoc.startTime = String(startTime);
    if (endTime !== undefined) updateDoc.endTime = String(endTime);
    if (department !== undefined) updateDoc.department = String(department);
    if (mode !== undefined) {
      updateDoc.mode = mode === "In-Person" ? "In-Person" : "Online";
    }
    if (fee !== undefined) {
      const parsedFee = Number(fee);
      if (Number.isNaN(parsedFee) || parsedFee < 0) {
        return res.status(400).send({ message: "Invalid fee value" });
      }
      updateDoc.fee = parsedFee;
    }
    if (status !== undefined) {
      const normalizedStatus = String(status).toLowerCase();
      const allowedStatuses = ["pending", "available", "booked", "rejected"];
      if (!allowedStatuses.includes(normalizedStatus)) {
        return res.status(400).send({ message: "Invalid status value" });
      }
      updateDoc.status = normalizedStatus;
      updateDoc.reviewedAt = new Date();
    }

    const result = await slotsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Slot not found" });
    }

    const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
    res.send(updatedSlot);
  } catch (err) {
    console.error("PATCH /slots/:id error:", err);
    res.status(500).send({ message: "Failed to update slot" });
  }
});









// api 




const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post("/ai-assistant", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      return res.status(400).send({ message: "Message is required" });
    }

    const depts = await departmentsCollection
      .find({ status: { $ne: "Inactive" } })
      .toArray();

    const deptNames =
      depts.map((d) => d.name).join(", ") ||
      "Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine";

    const systemInstruction = `
You are CareSync AI Health Assistant & Customer Support.
- Help users understand which CareSync department fits their symptoms or questions
- Available CareSync departments: ${deptNames}.
- Answer CareSync support questions (booking slots, online video/in-clinic consultation, Stripe payment, profile setup).
- Reply clearly, warmly, and concisely in the user's language (Bangla, Banglish, or English).
- IMPORTANT: Never diagnose diseases or prescribe medicines. Always recommend consulting a qualified doctor for medical advice, and advise emergency care for severe/urgent symptoms.
`.trim();

    const conversationText = history
      .slice(-6)
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`)
      .join("\n");

    const prompt = conversationText
      ? `${conversationText}\nUser: ${message}`
      : message;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_API_MODEL || "gemini-3.5-flash-lite",
      contents: prompt,
      config: { systemInstruction },
    });

    res.send({
      reply: response.text || "Sorry, I could not generate a response right now.",
    });
  } catch (err) {
    console.error("POST /ai-assistant error:", err);
    res.status(500).send({
      message: err?.message || "AI Assistant failed to respond",
    });
  }
});






const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});