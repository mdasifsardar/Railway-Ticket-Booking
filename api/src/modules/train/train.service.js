import { ObjectId } from "mongodb";
import { trainCollection } from "./train.model.js";

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function toTrainJson(train) {
  return {
    id: train._id.toString(),
    name: train.name,
    number: train.number,
    origin: train.origin,
    destination: train.destination,
    departureTime: toIsoString(train.departureTime),
    arrivalTime: toIsoString(train.arrivalTime),
    timeZone: train.timeZone,
    fare: train.fare,
    capacity: train.capacity,
    confirmedCount: train.confirmedCount ?? 0,
    createdAt: toIsoString(train.createdAt),
    updatedAt: toIsoString(train.updatedAt),
  };
}

export async function listTrains(ownerId) {
  const trains = await trainCollection
    .find({ operatorId: new ObjectId(ownerId) })
    .sort({ departureTime: 1 })
    .toArray();

  return trains.map(toTrainJson);
}

export async function findTrain(ownerId, id) {
  return trainCollection.findOne({
    _id: new ObjectId(id),
    operatorId: new ObjectId(ownerId),
  });
}

export async function createTrain(ownerId, values) {
  const now = new Date();

  const document = {
    operatorId: new ObjectId(ownerId),
    ...values,
    confirmedCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const result = await trainCollection.insertOne(document);

  return { ...document, _id: result.insertedId };
}

export async function updateTrain(ownerId, id, values) {
  return trainCollection.findOneAndUpdate(
    { _id: new ObjectId(id), operatorId: new ObjectId(ownerId) },
    { $set: { ...values, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function deleteTrain(ownerId, id) {
  const result = await trainCollection.deleteOne({
    _id: new ObjectId(id),
    operatorId: new ObjectId(ownerId),
  });

  return result.deletedCount === 1;
}
