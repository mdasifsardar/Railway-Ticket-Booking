import { MongoClient } from "mongodb";
import "dotenv/config";

const client = new MongoClient(process.env.DB_USER as string);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

export const db = client.db("railway-ticket");
