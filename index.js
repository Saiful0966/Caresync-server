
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
    console.error("GET /users error:", err);
    res.status(500).send({ message: "Failed to fetch users" });
  }
});


// Create or upsert user 
app.post("/user", async (req, res) => {
  try {
    const { name, email, role = "patient", image = "" } = req.body;
    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const result = await usersCollection.updateOne(
      { email: String(email).toLowerCase() },
      {
        $setOnInsert: {
          name: name || "User",
          email: String(email).toLowerCase(),
          role: String(role).toLowerCase(),
          image,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    res.status(201).send(result);
  } catch (err) {
    console.error("POST /user error:", err);
    res.status(500).send({ message: "Failed to save user" });
  }
});




// ========================
// Doctors APIs
// ========================

// Get all doctors (optional filter by verificationStatus or department)
app.get("/doctors", async (req, res) => {
  try {
    const { status, department } = req.query;
    const query = {};
    if (status) query.verificationStatus = String(status).toLowerCase();
    if (department) {
      query.department = new RegExp(`^${String(department).trim()}$`, "i");
    }

    let doctors = await doctorsCollection.find(query).toArray();

    // Fallback: doctors collection خالی থাকলে user কালেকশন থেকে Doctor রোল দেখানো
    if (doctors.length === 0 && !status && !department) {
      doctors = await usersCollection
        .find({ role: new RegExp("^doctor$", "i") })
        .toArray();
    }

    res.send(doctors);
  } catch (err) {
    console.error("GET /doctors error:", err);
    res.status(500).send({ message: "Failed to fetch doctors" });
  }
});


// ========================
// slots APIs
// ========================

app.get("/slots", async (req, res) => {
  try {
    const { doctorId } = req.query;
    const query =
      doctorId && String(doctorId) !== "doctor-demo"
        ? { doctorId: String(doctorId) }
        : {};
    const slots = await slotsCollection
      .find(query)
      .sort({ date: 1, startTime: 1 })
      .toArray();
    res.send(slots);
  } catch (err) {
    console.error("GET /slots error:", err);
    res.status(500).send({ message: "Failed to fetch slots" });
  }
});






// Create a new consultation slot
app.post("/slots", async (req, res) => {
  try {
    const { doctorId, date, startTime, endTime, mode, fee, status } = req.body;

    if (!date || !startTime || !endTime) {
      return res
        .status(400)
        .send({ message: "date, startTime, and endTime are required" });
    }

    const slotDoc = {
      doctorId: String(doctorId || "doctor-demo"),
      date: String(date),
      startTime: String(startTime),
      endTime: String(endTime),
      mode: mode === "In-Person" ? "In-Person" : "Online",
      fee: Number(fee) || 1500,
      status: String(status || "available").toLowerCase(),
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

    const { date, startTime, endTime, mode, fee, status } = req.body;
    const updateDoc = {};

    if (date !== undefined) updateDoc.date = String(date);
    if (startTime !== undefined) updateDoc.startTime = String(startTime);
    if (endTime !== undefined) updateDoc.endTime = String(endTime);
    if (mode !== undefined) {
      updateDoc.mode = mode === "In-Person" ? "In-Person" : "Online";
    }
    if (fee !== undefined) updateDoc.fee = Number(fee) || 1500;
    if (status !== undefined) updateDoc.status = String(status).toLowerCase();

    const result = await slotsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Slot not found" });
    }

    res.send(result);
  } catch (err) {
    console.error("PATCH /slots/:id error:", err);
    res.status(500).send({ message: "Failed to update slot" });
  }
});



















const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`CareSync server is running on port ${port}`);
});
