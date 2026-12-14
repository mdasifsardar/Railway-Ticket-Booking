import { MongoClient } from "mongodb";
import "dotenv/config";

const client = new MongoClient(process.env.DB_USER);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch {
    console.error("Could not connect to MongoDB.");
  }
}

export const db = client.db("railway-ticket");
