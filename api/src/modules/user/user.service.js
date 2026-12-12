import { ObjectId } from "mongodb";

import { userCollection } from "./user.model.js";

// Only the fields the dashboard needs are sent to the frontend.
export async function listUsers() {
  const users = await userCollection
    .find({}, { projection: { name: 1, email: 1, role: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray();

  return users.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role ?? "passenger",
    createdAt: user.createdAt ? user.createdAt.toISOString() : null,
  }));
}

export async function changeUserRole(id, role) {
  return userCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { role, updatedAt: new Date() } },
    {
      returnDocument: "after",
      projection: { name: 1, email: 1, role: 1 },
    }
  );
}
