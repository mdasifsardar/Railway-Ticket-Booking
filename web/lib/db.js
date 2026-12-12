import { MongoClient } from "mongodb"

// Keep one client across hot reloads in development.
const globalForMongo = globalThis

export const mongoClient =
  globalForMongo.mongoClient ?? new MongoClient(process.env.DB_USER)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = mongoClient
}

export const db = mongoClient.db("railway-ticket")
