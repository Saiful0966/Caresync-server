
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







const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`CareSync server is running on port ${port}`);
});
