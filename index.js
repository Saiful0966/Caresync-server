

// // import "dotenv/config";

// // import express from "express";
// // import cors from "cors";
// // import { MongoClient, ObjectId } from "mongodb";

// // const app = express();

// // app.use(cors());
// // app.use(express.json());

// // const client = new MongoClient(process.env.MONGODB_URL);

// // export async function connectToMongoDB() {
// //   try {
// //     await client.connect();
// //     console.log("You successfully connected to MongoDB!");
// //     return client;
// //   } catch (err) {
// //     console.dir(err);
// //   }
// // }

// // const connectedClient = await connectToMongoDB();
// // const db = connectedClient.db("caresync");

// // const usersCollection = db.collection("user");
// // const doctorsCollection = db.collection("doctors");
// // const appointmentsCollection = db.collection("appointments");
// // const departmentsCollection = db.collection("departments");
// // const transactionsCollection = db.collection("transactions");
// // const slotsCollection = db.collection("slots");

// // // Health check
// // app.get("/", (req, res) => {
// //   res.send("CareSync server is running");
// // });

// // // ========================
// // // Users APIs
// // // ========================

// // // Get all users (optional filter by role)
// // app.get("/user", async (req, res) => {
// //   try {
// //     const { role } = req.query;
// //     const query = role ? { role: String(role).toLowerCase() } : {};
// //     const users = await usersCollection.find(query).toArray();
// //     res.send(users);
// //   } catch (err) {
// //     console.error("GET /users error:", err);
// //     res.status(500).send({ message: "Failed to fetch users" });
// //   }
// // });

// // // Create or upsert user
// // app.post("/user", async (req, res) => {
// //   try {
// //     const {
// //       name,
// //       email,
// //       phone = "",
// //       role = "patient",
// //       image = "",
// //       department = "",
// //       status,
// //       verificationStatus,
// //     } = req.body;

// //     if (!email) {
// //       return res.status(400).send({ message: "Email is required" });
// //     }

// //     const normalizedEmail = String(email).toLowerCase().trim();
// //     const normalizedRole = String(role).toLowerCase().trim();
// //     const defaultStatus =
// //       status || (normalizedRole === "doctor" ? "pending" : "active");
// //     const defaultVerification =
// //       verificationStatus || (normalizedRole === "doctor" ? "pending" : undefined);

// //     const insertDoc = {
// //       name: name || "User",
// //       email: normalizedEmail,
// //       phone: String(phone || "").trim(),
// //       role: normalizedRole,
// //       image,
// //       department: String(department || "").trim(),
// //       status: String(defaultStatus).toLowerCase(),
// //       createdAt: new Date(),
// //     };

// //     if (defaultVerification) {
// //       insertDoc.verificationStatus = String(defaultVerification).toLowerCase();
// //     }

// //     const result = await usersCollection.updateOne(
// //       { email: normalizedEmail },
// //       { $setOnInsert: insertDoc },
// //       { upsert: true }
// //     );

// //     res.status(201).send(result);
// //   } catch (err) {
// //     console.error("POST /user error:", err);
// //     res.status(500).send({ message: "Failed to save user" });
// //   }
// // });

// // // Update user details (name, role, phone, department, specialty, verificationStatus, etc.)
// // app.patch("/user/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid user id" });
// //     }

// //     const {
// //       name,
// //       role,
// //       phone,
// //       image,
// //       department,
// //       specialization,
// //       bmdc,
// //       status,
// //       verificationStatus,
// //     } = req.body;

// //     const updateDoc = { updatedAt: new Date() };
// //     if (name !== undefined) updateDoc.name = String(name).trim();
// //     if (role !== undefined) {
// //       const nextRole = String(role).toLowerCase();
// //       updateDoc.role = nextRole;
// //       if (nextRole === "doctor" && verificationStatus === undefined) {
// //         updateDoc.verificationStatus = "pending";
// //       }
// //     }
// //     if (phone !== undefined) updateDoc.phone = String(phone).trim();
// //     if (image !== undefined) updateDoc.image = String(image).trim();
// //     if (department !== undefined) updateDoc.department = String(department).trim();
// //     if (specialization !== undefined) {
// //       updateDoc.specialization = String(specialization).trim();
// //     }
// //     if (bmdc !== undefined) updateDoc.bmdc = String(bmdc).trim();
// //     if (status !== undefined) updateDoc.status = String(status).toLowerCase();
// //     if (verificationStatus !== undefined) {
// //       updateDoc.verificationStatus = String(verificationStatus).toLowerCase();
// //     }

// //     const objectId = new ObjectId(id);
// //     const result = await usersCollection.updateOne(
// //       { _id: objectId },
// //       { $set: updateDoc }
// //     );

// //     if (result.matchedCount === 0) {
// //       return res.status(404).send({ message: "User not found" });
// //     }

// //     // Keep doctors collection synced if the doctor document exists there
// //     const doctorSyncFields = {};
// //     if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
// //     if (updateDoc.department !== undefined) {
// //       doctorSyncFields.department = updateDoc.department;
// //     }
// //     if (updateDoc.status !== undefined) doctorSyncFields.status = updateDoc.status;
// //     if (updateDoc.verificationStatus !== undefined) {
// //       doctorSyncFields.verificationStatus = updateDoc.verificationStatus;
// //     }
// //     if (Object.keys(doctorSyncFields).length > 0) {
// //       doctorSyncFields.updatedAt = new Date();
// //       await doctorsCollection.updateOne(
// //         { _id: objectId },
// //         { $set: doctorSyncFields }
// //       );
// //     }

// //     const updated = await usersCollection.findOne({ _id: objectId });
// //     res.send(updated);
// //   } catch (err) {
// //     console.error("PATCH /user/:id error:", err);
// //     res.status(500).send({ message: "Failed to update user" });
// //   }
// // });

// // // Toggle Active / Suspended status
// // app.patch("/user/:id/status", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid user id" });
// //     }

// //     const nextStatus = String(req.body?.status || "").toLowerCase();
// //     if (!["active", "inactive", "suspended"].includes(nextStatus)) {
// //       return res.status(400).send({ message: "Invalid status value" });
// //     }

// //     const result = await usersCollection.updateOne(
// //       { _id: new ObjectId(id) },
// //       { $set: { status: nextStatus, updatedAt: new Date() } }
// //     );

// //     if (result.matchedCount === 0) {
// //       return res.status(404).send({ message: "User not found" });
// //     }

// //     const updated = await usersCollection.findOne({ _id: new ObjectId(id) });
// //     res.send(updated);
// //   } catch (err) {
// //     console.error("PATCH /user/:id/status error:", err);
// //     res.status(500).send({ message: "Failed to update user status" });
// //   }
// // });

// // // Delete user
// // app.delete("/user/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid user id" });
// //     }

// //     const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
// //     if (result.deletedCount === 0) {
// //       return res.status(404).send({ message: "User not found" });
// //     }

// //     res.send({ deleted: true, id });
// //   } catch (err) {
// //     console.error("DELETE /user/:id error:", err);
// //     res.status(500).send({ message: "Failed to delete user" });
// //   }
// // });

// // // ========================
// // // Doctors APIs
// // // ========================

// // // Helper to update doctor verification status across doctors & user collections
// // async function updateDoctorVerificationStatus(id, rawStatus) {
// //   if (!ObjectId.isValid(id)) {
// //     return { errorStatus: 400, message: "Invalid doctor id" };
// //   }

// //   const status = String(rawStatus || "").toLowerCase();
// //   const allowed = ["pending", "approved", "verified", "rejected"];
// //   if (!allowed.includes(status)) {
// //     return { errorStatus: 400, message: "Invalid verification status" };
// //   }

// //   const normalized = status === "verified" ? "approved" : status;
// //   const objectId = new ObjectId(id);

// //   const updateFields = {
// //     $set: {
// //       verificationStatus: normalized,
// //       status: normalized === "approved" ? "active" : normalized,
// //       reviewedAt: new Date(),
// //       updatedAt: new Date(),
// //     },
// //   };

// //   const [docRes, userRes] = await Promise.all([
// //     doctorsCollection.updateOne({ _id: objectId }, updateFields),
// //     usersCollection.updateOne({ _id: objectId }, updateFields),
// //   ]);

// //   if (docRes.matchedCount === 0 && userRes.matchedCount === 0) {
// //     return { errorStatus: 404, message: "Doctor not found" };
// //   }

// //   const updated =
// //     (await doctorsCollection.findOne({ _id: objectId })) ||
// //     (await usersCollection.findOne({ _id: objectId }));

// //   return { doctor: updated };
// // }

// // // Get all doctors (optional filter by verificationStatus, department, or verifiedOnly)
// // app.get("/doctors", async (req, res) => {
// //   try {
// //     const { status, department, verifiedOnly } = req.query;
// //     const query = {};
// //     if (status) query.verificationStatus = String(status).toLowerCase();
// //     if (department) {
// //       query.department = new RegExp(`^${String(department).trim()}$`, "i");
// //     }

// //     let doctors = await doctorsCollection.find(query).toArray();

// //     if (doctors.length === 0 && !status && !department) {
// //       const userDoctors = await usersCollection
// //         .find({ role: new RegExp("^doctor$", "i") })
// //         .toArray();
// //       doctors = userDoctors.map((doc) => ({
// //         ...doc,
// //         verificationStatus: doc.verificationStatus || "pending",
// //       }));
// //     }

// //     if (String(verifiedOnly) === "true") {
// //       doctors = doctors.filter((d) =>
// //         ["approved", "verified"].includes(
// //           String(d.verificationStatus || "").toLowerCase()
// //         )
// //       );
// //     }

// //     res.send(doctors);
// //   } catch (err) {
// //     console.error("GET /doctors error:", err);
// //     res.status(500).send({ message: "Failed to fetch doctors" });
// //   }
// // });

// // // Admin: get single doctor profile for verification modal
// // app.get("/doctors/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid doctor id" });
// //     }

// //     let doctor = await doctorsCollection.findOne({ _id: new ObjectId(id) });
// //     if (!doctor) {
// //       doctor = await usersCollection.findOne({ _id: new ObjectId(id) });
// //     }

// //     if (!doctor) {
// //       return res.status(404).send({ message: "Doctor not found" });
// //     }

// //     res.send(doctor);
// //   } catch (err) {
// //     console.error("GET /doctors/:id error:", err);
// //     res.status(500).send({ message: "Failed to fetch doctor details" });
// //   }
// // });

// // // Admin: approve or reject a doctor's verification status (/status route)
// // app.patch("/doctors/:id/status", async (req, res) => {
// //   try {
// //     const outcome = await updateDoctorVerificationStatus(
// //       req.params.id,
// //       req.body?.status
// //     );
// //     if (outcome.errorStatus) {
// //       return res.status(outcome.errorStatus).send({ message: outcome.message });
// //     }
// //     res.send(outcome.doctor);
// //   } catch (err) {
// //     console.error("PATCH /doctors/:id/status error:", err);
// //     res.status(500).send({ message: "Failed to update doctor status" });
// //   }
// // });

// // // Backward-compatible route
// // app.patch("/doctors/:id", async (req, res) => {
// //   try {
// //     const outcome = await updateDoctorVerificationStatus(
// //       req.params.id,
// //       req.body?.status
// //     );
// //     if (outcome.errorStatus) {
// //       return res.status(outcome.errorStatus).send({ message: outcome.message });
// //     }
// //     res.send(outcome.doctor);
// //   } catch (err) {
// //     console.error("PATCH /doctors/:id error:", err);
// //     res.status(500).send({ message: "Failed to update doctor status" });
// //   }
// // });



// // // ========================
// // // appointments
// // // ========================


// // const { ObjectId } = require("mongodb");

// // // GET /appointments?doctorEmail=...
// // app.get("/appointments", async (req, res) => {
// //   try {
// //     const { doctorEmail } = req.query;
// //     const query = doctorEmail
// //       ? { doctorEmail: { $regex: `^${String(doctorEmail).trim()}$`, $options: "i" } }
// //       : {};

// //     const appointments = await appointmentsCollection
// //       .find(query)
// //       .sort({ date: -1, _id: -1 })
// //       .toArray();

// //     res.json(appointments);
// //   } catch (err) {
// //     console.error("GET /appointments error:", err);
// //     res.status(500).json({ message: "Failed to fetch appointments" });
// //   }
// // });

// // // PATCH /appointments/:id
// // app.patch("/appointments/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).json({ message: "Invalid appointment id" });
// //     }

// //     const allowedFields = ["status", "disease", "date", "time", "notes"];
// //     const updates = {};
// //     for (const key of allowedFields) {
// //       if (req.body[key] !== undefined) {
// //         updates[key] = req.body[key];
// //       }
// //     }

// //     const result = await appointmentsCollection.findOneAndUpdate(
// //       { _id: new ObjectId(id) },
// //       { $set: updates },
// //       { returnDocument: "after" }
// //     );

// //     if (!result) {
// //       return res.status(404).json({ message: "Appointment not found" });
// //     }

// //     res.json({ data: result });
// //   } catch (err) {
// //     console.error("PATCH /appointments/:id error:", err);
// //     res.status(500).json({ message: "Failed to update appointment" });
// //   }
// // });

// // // GET /slots?doctorEmail=... (fallback / queue source)
// // app.get("/slots", async (req, res) => {
// //   try {
// //     const { doctorEmail } = req.query;
// //     const query = doctorEmail
// //       ? { doctorEmail: { $regex: `^${String(doctorEmail).trim()}$`, $options: "i" } }
// //       : {};

// //     const slots = await slotsCollection
// //       .find(query)
// //       .sort({ date: -1, _id: -1 })
// //       .toArray();

// //     res.json(slots);
// //   } catch (err) {
// //     console.error("GET /slots error:", err);
// //     res.status(500).json({ message: "Failed to fetch slots" });
// //   }
// // });




// // // ========================
// // // Slots APIs
// // // ========================

// // // Get slots (optional filter by doctorId, status, department, or month YYYY-MM)
// // app.get("/slots", async (req, res) => {
// //   try {
// //     const { doctorId, status, department, month } = req.query;
// //     const query = {};

// //     if (doctorId && String(doctorId) !== "doctor-demo") {
// //       query.doctorId = String(doctorId);
// //     }
// //     if (status && String(status).toLowerCase() !== "all") {
// //       query.status = String(status).toLowerCase();
// //     }
// //     if (department && String(department).toLowerCase() !== "all") {
// //       query.department = new RegExp(`^${String(department).trim()}$`, "i");
// //     }
// //     if (month && /^\d{4}-\d{2}$/.test(String(month))) {
// //       query.date = new RegExp(`^${String(month)}`);
// //     }

// //     const slots = await slotsCollection
// //       .find(query)
// //       .sort({ date: 1, startTime: 1 })
// //       .toArray();

// //     const objectIds = [
// //       ...new Set(
// //         slots
// //           .map((s) => String(s.doctorId || ""))
// //           .filter((id) => ObjectId.isValid(id))
// //       ),
// //     ].map((id) => new ObjectId(id));

// //     const doctorMap = new Map();
// //     if (objectIds.length > 0) {
// //       const [users, doctors] = await Promise.all([
// //         usersCollection.find({ _id: { $in: objectIds } }).toArray(),
// //         doctorsCollection.find({ _id: { $in: objectIds } }).toArray(),
// //       ]);

// //       for (const u of users) {
// //         doctorMap.set(String(u._id), {
// //           name: u.name || "",
// //           email: u.email || "",
// //           image: u.image || "",
// //           department: u.department || "",
// //         });
// //       }
// //       for (const d of doctors) {
// //         const prev = doctorMap.get(String(d._id)) || {};
// //         doctorMap.set(String(d._id), {
// //           name: d.name || prev.name || "",
// //           email: d.email || prev.email || "",
// //           image: d.image || prev.image || "",
// //           department: d.department || prev.department || "",
// //         });
// //       }
// //     }

// //     const enrichedSlots = slots.map((slot) => {
// //       const doc = doctorMap.get(String(slot.doctorId || ""));
// //       return {
// //         ...slot,
// //         doctorName: slot.doctorName || doc?.name || "Doctor",
// //         doctorEmail: slot.doctorEmail || doc?.email || "",
// //         doctorImage: slot.doctorImage || doc?.image || "",
// //         department: slot.department || doc?.department || "General Medicine",
// //       };
// //     });

// //     res.send(enrichedSlots);
// //   } catch (err) {
// //     console.error("GET /slots error:", err);
// //     res.status(500).send({ message: "Failed to fetch slots" });
// //   }
// // });

// // // Create a new consultation slot (defaults to pending for admin approval)
// // app.post("/slots", async (req, res) => {
// //   try {
// //     const {
// //       doctorId,
// //       doctorName,
// //       doctorEmail,
// //       doctorPhone,
// //       department,
// //       date,
// //       startTime,
// //       endTime,
// //       mode,
// //       fee,
// //       status,
// //     } = req.body;

// //     if (!date || !startTime || !endTime) {
// //       return res
// //         .status(400)
// //         .send({ message: "date, startTime, and endTime are required" });
// //     }

// //     let name = doctorName ? String(doctorName) : "";
// //     let email = doctorEmail ? String(doctorEmail) : "";
// //     let phone = doctorPhone ? String(doctorPhone) : "";
// //     let dept = department ? String(department) : "";

// //     if (
// //       (!name || !email || !dept) &&
// //       doctorId &&
// //       ObjectId.isValid(String(doctorId))
// //     ) {
// //       const doctor = await usersCollection.findOne({
// //         _id: new ObjectId(String(doctorId)),
// //       });
// //       if (doctor) {
// //         name = name || doctor.name || "";
// //         email = email || doctor.email || "";
// //         phone = phone || doctor.phone || "";
// //         dept = dept || doctor.department || "";
// //       }
// //     }

// //     const slotDoc = {
// //       doctorId: String(doctorId || "doctor-demo"),
// //       doctorName: name,
// //       doctorEmail: email,
// //       doctorPhone: phone,
// //       department: dept || "General Medicine",
// //       date: String(date),
// //       startTime: String(startTime),
// //       endTime: String(endTime),
// //       mode: mode === "In-Person" ? "In-Person" : "Online",
// //       fee: Number(fee) || 1500,
// //       status: String(status || "pending").toLowerCase(),
// //       createdAt: new Date(),
// //     };

// //     const result = await slotsCollection.insertOne(slotDoc);
// //     res.status(201).send({ ...slotDoc, _id: result.insertedId });
// //   } catch (err) {
// //     console.error("POST /slots error:", err);
// //     res.status(500).send({ message: "Failed to create slot" });
// //   }
// // });

// // // Update an existing consultation slot
// // app.patch("/slots/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid slot id" });
// //     }

// //     const { date, startTime, endTime, mode, fee, status, department } =
// //       req.body;
// //     const updateDoc = { updatedAt: new Date() };

// //     if (date !== undefined) updateDoc.date = String(date);
// //     if (startTime !== undefined) updateDoc.startTime = String(startTime);
// //     if (endTime !== undefined) updateDoc.endTime = String(endTime);
// //     if (department !== undefined) updateDoc.department = String(department);
// //     if (mode !== undefined) {
// //       updateDoc.mode = mode === "In-Person" ? "In-Person" : "Online";
// //     }
// //     if (fee !== undefined) {
// //       const parsedFee = Number(fee);
// //       if (Number.isNaN(parsedFee) || parsedFee < 0) {
// //         return res.status(400).send({ message: "Invalid fee value" });
// //       }
// //       updateDoc.fee = parsedFee;
// //     }
// //     if (status !== undefined) {
// //       const normalizedStatus = String(status).toLowerCase();
// //       const allowedStatuses = ["pending", "available", "booked", "rejected"];
// //       if (!allowedStatuses.includes(normalizedStatus)) {
// //         return res.status(400).send({ message: "Invalid status value" });
// //       }
// //       updateDoc.status = normalizedStatus;
// //       updateDoc.reviewedAt = new Date();
// //     }

// //     const result = await slotsCollection.updateOne(
// //       { _id: new ObjectId(id) },
// //       { $set: updateDoc }
// //     );

// //     if (result.matchedCount === 0) {
// //       return res.status(404).send({ message: "Slot not found" });
// //     }

// //     const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
// //     res.send({ ...result, slot: updatedSlot });
// //   } catch (err) {
// //     console.error("PATCH /slots/:id error:", err);
// //     res.status(500).send({ message: "Failed to update slot" });
// //   }
// // });

// // // Admin approve or reject a slot
// // app.patch("/slots/:id/status", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid slot id" });
// //     }

// //     const normalizedStatus = String(req.body?.status || "").toLowerCase();
// //     const allowedStatuses = ["pending", "available", "booked", "rejected"];
// //     if (!allowedStatuses.includes(normalizedStatus)) {
// //       return res.status(400).send({ message: "Invalid status value" });
// //     }

// //     const result = await slotsCollection.updateOne(
// //       { _id: new ObjectId(id) },
// //       {
// //         $set: {
// //           status: normalizedStatus,
// //           reviewedAt: new Date(),
// //           updatedAt: new Date(),
// //         },
// //       }
// //     );

// //     if (result.matchedCount === 0) {
// //       return res.status(404).send({ message: "Slot not found" });
// //     }

// //     const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
// //     res.send(updatedSlot);
// //   } catch (err) {
// //     console.error("PATCH /slots/:id/status error:", err);
// //     res.status(500).send({ message: "Failed to update slot status" });
// //   }
// // });

// // // Delete a consultation slot (protect booked slots)
// // app.delete("/slots/:id", async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     if (!ObjectId.isValid(id)) {
// //       return res.status(400).send({ message: "Invalid slot id" });
// //     }

// //     const result = await slotsCollection.deleteOne({
// //       _id: new ObjectId(id),
// //       status: { $ne: "booked" },
// //     });

// //     if (result.deletedCount === 0) {
// //       return res
// //         .status(404)
// //         .send({ message: "Slot not found or already booked" });
// //     }

// //     res.send(result);
// //   } catch (err) {
// //     console.error("DELETE /slots/:id error:", err);
// //     res.status(500).send({ message: "Failed to delete slot" });
// //   }
// // });

// // const port = process.env.PORT || 5000;
// // app.listen(port, () => {
// //   console.log(`CareSync server is running on port ${port}`);
// // });




























// import "dotenv/config";
// import express from "express";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";

// const app = express();

// app.use(cors());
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

// // Health check
// app.get("/", (req, res) => {
//   res.send("CareSync server is running");
// });

// // ========================
// // Users APIs
// // ========================

// // Get all users (optional filter by role)
// app.get("/user", async (req, res) => {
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

// // Create or upsert user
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
//       verificationStatus || (normalizedRole === "doctor" ? "pending" : undefined);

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

// // Update user details (name, role, phone, department, specialty, verificationStatus, etc.)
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
//       image,
//       department,
//       specialization,
//       bmdc,
//       status,
//       verificationStatus,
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
//     if (image !== undefined) updateDoc.image = String(image).trim();
//     if (department !== undefined) updateDoc.department = String(department).trim();
//     if (specialization !== undefined) {
//       updateDoc.specialization = String(specialization).trim();
//     }
//     if (bmdc !== undefined) updateDoc.bmdc = String(bmdc).trim();
//     if (status !== undefined) updateDoc.status = String(status).toLowerCase();
//     if (verificationStatus !== undefined) {
//       updateDoc.verificationStatus = String(verificationStatus).toLowerCase();
//     }

//     const objectId = new ObjectId(id);
//     const result = await usersCollection.updateOne(
//       { _id: objectId },
//       { $set: updateDoc }
//     );

//     if (result.matchedCount === 0) {
//       return res.status(404).send({ message: "User not found" });
//     }

//     // Keep doctors collection synced if the doctor document exists there
//     const doctorSyncFields = {};
//     if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
//     if (updateDoc.department !== undefined) {
//       doctorSyncFields.department = updateDoc.department;
//     }
//     if (updateDoc.status !== undefined) doctorSyncFields.status = updateDoc.status;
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

// // Toggle Active / Suspended status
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

// // Delete user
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

// // Helper to update doctor verification status across doctors & user collections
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

// // Get all doctors (optional filter by verificationStatus, department, or verifiedOnly)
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







// // Doctor Own Profile APIs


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


// // app.patch("/doctors/profile", async (req, res) => {
// //   console.log("HIT PATCH /doctors/profile", {
// //     query: req.query,
// //     bodyKeys: Object.keys(req.body || {}),
// //   });
// //   try {
// //     const email = String(req.query.email || req.body?.email || "")
// //       .trim()
// //       .toLowerCase();

// //     if (!email) {
// //       return res.status(400).json({ message: "Email is required" });
// //     }

// //     const { email: _ignoredEmail, _id: _ignoredId, ...safeUpdates } =
// //       req.body || {};

// //     const result = await doctorsCollection.findOneAndUpdate(
// //       { email },
// //       {
// //         $set: {
// //           ...safeUpdates,
// //           email,
// //           updatedAt: new Date(),
// //         },
// //       },
// //       { upsert: true, returnDocument: "after" }
// //     );

// //     const updatedDoc = result?.value ?? result;
// //     return res.json({ data: updatedDoc });
// //   } catch (err) {
// //     console.error("PATCH /doctors/profile error:", err);
// //     return res
// //       .status(500)
// //       .json({ message: err?.message || "Failed to save profile" });
// //   }
// // });







// // Admin: get single doctor profile for verification modal




// app.patch("/doctors/profile", async (req, res) => {
//   console.log("HIT PATCH /doctors/profile", {
//     query: req.query,
//     bodyKeys: Object.keys(req.body || {}),
//   });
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

//     // Keep user collection synced for Navbar & session reads
//     const userSyncFields = { updatedAt: new Date() };
//     if (normalizedImage !== undefined) {
//       userSyncFields.image = normalizedImage;
//     }
//     if (typeof safeUpdates.fullName === "string" && safeUpdates.fullName.trim()) {
//       userSyncFields.name = safeUpdates.fullName.trim();
//     } else if (typeof safeUpdates.name === "string" && safeUpdates.name.trim()) {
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

// // Admin: approve or reject a doctor's verification status (/status route)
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

// // Backward-compatible route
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
// // appointments
// // ========================

// // GET /appointments?doctorEmail=...
// app.get("/appointments", async (req, res) => {
//   try {
//     const { doctorEmail } = req.query;
//     const query = doctorEmail
//       ? {
//           doctorEmail: {
//             $regex: `^${String(doctorEmail).trim()}$`,
//             $options: "i",
//           },
//         }
//       : {};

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

// // PATCH /appointments/:id
// app.patch("/appointments/:id", async (req, res) => {
//   try {
//     const { id } = req.params;
//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid appointment id" });
//     }

//     const allowedFields = ["status", "disease", "date", "time", "notes"];
//     const updates = {};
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
// // Slots APIs
// // ========================

// // Get slots (optional filter by doctorId, doctorEmail, status, department, or month YYYY-MM)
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

// // Create a new consultation slot (defaults to pending for admin approval)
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

// // Update an existing consultation slot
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

// // Admin approve or reject a slot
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

// // Delete a consultation slot (protect booked slots)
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

const app = express();

app.use(cors());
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

// Health check
app.get("/", (req, res) => {
  res.send("CareSync server is running");
});

// ========================
// Users APIs
// ========================

// Get all users (optional filter by role)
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

// Backward-compatible plural alias for users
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

// Create or upsert user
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

// Update user details )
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

    // Keep doctors collection synced if the doctor document exists there
    const doctorSyncFields = {};
    if (updateDoc.name !== undefined) doctorSyncFields.name = updateDoc.name;
    if (updateDoc.department !== undefined) {
      doctorSyncFields.department = updateDoc.department;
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









// Toggle Active / Suspended status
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

// Delete user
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

// Helper to update doctor verification status across doctors & user collections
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

// Get all doctors (optional filter by verificationStatus, department, or verifiedOnly)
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

// Doctor Own Profile APIs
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
  console.log("HIT PATCH /doctors/profile", {
    query: req.query,
    bodyKeys: Object.keys(req.body || {}),
  });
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

    // Keep user collection synced for Navbar & session reads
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

// Admin: approve or reject a doctor's verification status (/status route)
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

// Backward-compatible route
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

// GET /appointments?doctorEmail=...
app.get("/appointments", async (req, res) => {
  try {
    const { doctorEmail } = req.query;
    const query = doctorEmail
      ? {
          doctorEmail: {
            $regex: `^${String(doctorEmail).trim()}$`,
            $options: "i",
          },
        }
      : {};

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

// PATCH /appointments/:id
app.patch("/appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const allowedFields = ["status", "disease", "date", "time", "notes"];
    const updates = {};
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

    res.json({ data: result });
  } catch (err) {
    console.error("PATCH /appointments/:id error:", err);
    res.status(500).json({ message: "Failed to update appointment" });
  }
});

// ========================
// Transactions APIs
// ========================

app.get("/transactions", async (req, res) => {
  try {
    const tx = await transactionsCollection
      .find({})
      .sort({ createdAt: -1, _id: -1 })
      .toArray();
    res.json(tx);
  } catch (err) {
    console.error("GET /transactions error:", err);
    res.status(500).json({ message: "Failed to fetch transactions" });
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

// Get slots (optional filter by doctorId, doctorEmail, status, department, or month YYYY-MM)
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

// Create a new consultation slot (defaults to pending for admin approval)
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

// Update an existing consultation slot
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
    res.send({ ...result, slot: updatedSlot });
  } catch (err) {
    console.error("PATCH /slots/:id error:", err);
    res.status(500).send({ message: "Failed to update slot" });
  }
});

// Admin approve or reject a slot
app.patch("/slots/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid slot id" });
    }

    const normalizedStatus = String(req.body?.status || "").toLowerCase();
    const allowedStatuses = ["pending", "available", "booked", "rejected"];
    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).send({ message: "Invalid status value" });
    }

    const result = await slotsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: normalizedStatus,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Slot not found" });
    }

    const updatedSlot = await slotsCollection.findOne({ _id: new ObjectId(id) });
    res.send(updatedSlot);
  } catch (err) {
    console.error("PATCH /slots/:id/status error:", err);
    res.status(500).send({ message: "Failed to update slot status" });
  }
});

// Delete a consultation slot (protect booked slots)
app.delete("/slots/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid slot id" });
    }

    const result = await slotsCollection.deleteOne({
      _id: new ObjectId(id),
      status: { $ne: "booked" },
    });

    if (result.deletedCount === 0) {
      return res
        .status(404)
        .send({ message: "Slot not found or already booked" });
    }

    res.send(result);
  } catch (err) {
    console.error("DELETE /slots/:id error:", err);
    res.status(500).send({ message: "Failed to delete slot" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`CareSync server is running on port ${port}`);
});