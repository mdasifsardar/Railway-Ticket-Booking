import { ObjectId } from "mongodb";

import {
  createTrain,
  deleteTrain,
  findTrain,
  listTrains,
  toTrainJson,
  updateTrain,
} from "./train.service.js";

const EDITABLE_FIELDS = [
  "name",
  "number",
  "origin",
  "destination",
  "departureTime",
  "arrivalTime",
  "timeZone",
  "fare",
  "capacity",
];

function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

function sendValidationError(res, fields) {
  res.status(422).json({
    error: {
      code: "VALIDATION_FAILED",
      message: "Some fields are not valid.",
      details: { fields },
    },
  });
}

function isText(value, maxLength) {
  return (
    typeof value === "string" &&
    value.trim().length >= 1 &&
    value.trim().length <= maxLength
  );
}

function parseDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== "string") {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function isWholeNumber(value) {
  return Number.isInteger(value) && value >= 1;
}

function readTrainValues(body) {
  const values = {};
  const fields = {};

  if (isText(body.name, 120)) {
    values.name = body.name.trim();
  } else {
    fields.name = "Train name must be 1–120 characters.";
  }

  if (isText(body.number, 20)) {
    values.number = body.number.trim();
  } else {
    fields.number = "Train number must be 1–20 characters.";
  }

  if (isText(body.origin, 120)) {
    values.origin = body.origin.trim();
  } else {
    fields.origin = "Origin must be 1–120 characters.";
  }

  if (isText(body.destination, 120)) {
    values.destination = body.destination.trim();
  } else {
    fields.destination = "Destination must be 1–120 characters.";
  }

  if (
    values.origin &&
    values.destination &&
    values.origin.toLowerCase() === values.destination.toLowerCase()
  ) {
    fields.destination = "Destination must be different from origin.";
  }

  const departureTime = parseDate(body.departureTime);

  if (!departureTime) {
    fields.departureTime = "Departure time must be a valid date.";
  } else if (departureTime <= new Date()) {
    fields.departureTime = "Departure time must be in the future.";
  } else {
    values.departureTime = departureTime;
  }

  const arrivalTime = parseDate(body.arrivalTime);

  if (!arrivalTime) {
    fields.arrivalTime = "Arrival time must be a valid date.";
  } else {
    values.arrivalTime = arrivalTime;
  }

  if (
    values.departureTime &&
    values.arrivalTime &&
    values.arrivalTime <= values.departureTime
  ) {
    fields.arrivalTime = "Arrival time must be after departure time.";
  }

  if (isText(body.timeZone, 64)) {
    values.timeZone = body.timeZone.trim();
  } else {
    fields.timeZone = "Time zone must be 1–64 characters.";
  }

  if (isWholeNumber(body.fare)) {
    values.fare = body.fare;
  } else {
    fields.fare = "Fare must be a whole number of at least 1 BDT.";
  }

  if (isWholeNumber(body.capacity)) {
    values.capacity = body.capacity;
  } else {
    fields.capacity = "Capacity must be a whole number of at least 1.";
  }

  return { values, fields };
}

export async function getTrains(req, res) {
  try {
    const trains = await listTrains(req.user.id);
    res.json({ data: trains });
  } catch (error) {
    console.error("Could not load trains:", error);
    sendError(res, 500, "INTERNAL", "Could not load trains.");
  }
}

export async function getTrain(req, res) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    sendError(res, 400, "INVALID_ID", "Train id is not valid.");
    return;
  }

  try {
    const train = await findTrain(req.user.id, id);

    if (!train) {
      sendError(res, 404, "NOT_FOUND", "Train not found.");
      return;
    }

    res.json({ data: toTrainJson(train) });
  } catch (error) {
    console.error("Could not load the train:", error);
    sendError(res, 500, "INTERNAL", "Could not load the train.");
  }
}

export async function postTrain(req, res) {
  const { values, fields } = readTrainValues(req.body ?? {});

  if (Object.keys(fields).length > 0) {
    sendValidationError(res, fields);
    return;
  }

  try {
    const train = await createTrain(req.user.id, values);
    res.status(201).json({ data: toTrainJson(train) });
  } catch (error) {
    console.error("Could not save the train:", error);
    sendError(res, 500, "INTERNAL", "Could not save the train.");
  }
}

export async function patchTrain(req, res) {
  const { id } = req.params;
  const body = req.body ?? {};

  if (!ObjectId.isValid(id)) {
    sendError(res, 400, "INVALID_ID", "Train id is not valid.");
    return;
  }

  if (!EDITABLE_FIELDS.some((field) => field in body)) {
    sendValidationError(res, {
      body: "Send at least one field to update.",
    });
    return;
  }

  try {
    const train = await findTrain(req.user.id, id);

    if (!train) {
      sendError(res, 404, "NOT_FOUND", "Train not found.");
      return;
    }

    const { values, fields } = readTrainValues({
      name: body.name ?? train.name,
      number: body.number ?? train.number,
      origin: body.origin ?? train.origin,
      destination: body.destination ?? train.destination,
      departureTime: body.departureTime ?? train.departureTime,
      arrivalTime: body.arrivalTime ?? train.arrivalTime,
      timeZone: body.timeZone ?? train.timeZone,
      fare: body.fare ?? train.fare,
      capacity: body.capacity ?? train.capacity,
    });

    if (values.capacity < (train.confirmedCount ?? 0)) {
      fields.capacity =
        "Capacity cannot be lower than the already confirmed seats.";
    }

    if (Object.keys(fields).length > 0) {
      sendValidationError(res, fields);
      return;
    }

    const updated = await updateTrain(req.user.id, id, values);
    res.json({ data: toTrainJson(updated) });
  } catch (error) {
    console.error("Could not update the train:", error);
    sendError(res, 500, "INTERNAL", "Could not update the train.");
  }
}

export async function removeTrain(req, res) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    sendError(res, 400, "INVALID_ID", "Train id is not valid.");
    return;
  }

  try {
    const deleted = await deleteTrain(req.user.id, id);

    if (!deleted) {
      sendError(res, 404, "NOT_FOUND", "Train not found.");
      return;
    }

    res.status(204).end();
  } catch (error) {
    console.error("Could not delete the train:", error);
    sendError(res, 500, "INTERNAL", "Could not delete the train.");
  }
}
