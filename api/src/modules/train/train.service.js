import { ObjectId } from "mongodb";
import { trainCollection } from "./train.model.js";

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function toTrainJson(train) {
  const departureTime = new Date(train.departureTime);
  const arrivalTime = new Date(train.arrivalTime);
  const capacity = Number(train.capacity ?? 100);
  const confirmedCount = Number(train.confirmedCount ?? 0);
  const seatsAvailable = Math.max(0, capacity - confirmedCount);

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
    capacity,
    confirmedCount,
    durationMinutes: Math.max(
      0,
      Math.round((arrivalTime.getTime() - departureTime.getTime()) / 60_000),
    ),
    seatsAvailable,
    isSoldOut: seatsAvailable === 0,
    createdAt: toIsoString(train.createdAt),
    updatedAt: toIsoString(train.updatedAt),
  };
}

function toPartialNamePattern(value) {
  const specialCharacters = ".*+?^$(){}|[]\\"
  const escapedValue = [...value]
    .map((character) =>
      specialCharacters.includes(character) ? `\\${character}` : character,
    )
    .join("")

  return new RegExp(escapedValue, "i")
}

export async function listTrains(ownerId) {
  const trains = await trainCollection
    .find({ operatorId: new ObjectId(ownerId) })
    .sort({ departureTime: 1 })
    .toArray();

  return trains.map(toTrainJson);
}

export async function listPublicUpcomingTrains(filters = {}) {
  const departureTime = { $gt: new Date() }
  const query = {
    departureTime,
    isActive: { $ne: false },
  }

  if (filters.origin) query.origin = toPartialNamePattern(filters.origin)
  if (filters.destination) {
    query.destination = toPartialNamePattern(filters.destination)
  }

  if (filters.dateStart && filters.dateEnd) {
    departureTime.$gte = filters.dateStart
    departureTime.$lt = filters.dateEnd
  }

  const trains = await trainCollection
    .find(query)
    .sort({ departureTime: 1 })
    .toArray();

  return trains.map(toTrainJson);
}

export async function findPublicUpcomingTrain(id) {
  const train = await trainCollection.findOne({
    _id: new ObjectId(id),
    departureTime: { $gt: new Date() },
    isActive: { $ne: false },
  });

  return train ? toTrainJson(train) : null;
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
