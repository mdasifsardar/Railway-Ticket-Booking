import { ObjectId } from "mongodb";

import {
  createTrain,
  deleteTrain,
  findPublicUpcomingTrain,
  findTrain,
  listPublicUpcomingTrains,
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
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}

function parseDate(value) {
  if (!(value instanceof Date) && typeof value !== "string") {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value >= 1;
}

function formatDhakaDate(date) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const dateParts = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
}

function getDhakaDateRange(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const calendarDate = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(calendarDate.getTime()) ||
    calendarDate.toISOString().slice(0, 10) !== value ||
    value < formatDhakaDate(new Date())
  ) {
    return null;
  }

  const start = new Date(`${value}T00:00:00.000+06:00`);

  return {
    start,
    end: new Date(start.getTime() + 24 * 60 * 60 * 1000),
  };
}

function readTrainValues(body) {
  const values = {};
  const errors = {};

  const textFields = [
    ["name", 120, "Train name must be 1–120 characters."],
    ["number", 20, "Train number must be 1–20 characters."],
    ["origin", 120, "Origin must be 1–120 characters."],
    ["destination", 120, "Destination must be 1–120 characters."],
    ["timeZone", 64, "Time zone must be 1–64 characters."],
  ];

  for (const [field, maxLength, message] of textFields) {
    if (isText(body[field], maxLength)) {
      values[field] = body[field].trim();
    } else {
      errors[field] = message;
    }
  }

  if (
    values.origin &&
    values.destination &&
    values.origin.toLowerCase() === values.destination.toLowerCase()
  ) {
    errors.destination = "Destination must be different from origin.";
  }

  const departureTime = parseDate(body.departureTime);
  const arrivalTime = parseDate(body.arrivalTime);

  if (!departureTime || departureTime <= new Date()) {
    errors.departureTime = !departureTime
      ? "Departure time must be a valid date."
      : "Departure time must be in the future.";
  } else {
    values.departureTime = departureTime;
  }

  if (!arrivalTime) {
    errors.arrivalTime = "Arrival time must be a valid date.";
  } else {
    values.arrivalTime = arrivalTime;
  }

  if (
    values.departureTime &&
    values.arrivalTime &&
    values.arrivalTime <= values.departureTime
  ) {
    errors.arrivalTime = "Arrival time must be after departure time.";
  }

  for (const field of ["fare", "capacity"]) {
    if (isPositiveInteger(body[field])) {
      values[field] = body[field];
    } else {
      errors[field] =
        field === "fare"
          ? "Fare must be a whole number of at least 1 BDT."
          : "Capacity must be a whole number of at least 1.";
    }
  }

  return { values, errors };
}

function readUpcomingTrainFilters(query) {
  const values = {};
  const errors = {};

  for (const field of ["origin", "destination"]) {
    if (query[field] === undefined) continue;

    if (isText(query[field], 120)) {
      values[field] = query[field].trim();
    } else {
      errors[field] = `${field} must be 1–120 characters.`;
    }
  }

  if (
    values.origin &&
    values.destination &&
    values.origin.toLowerCase() === values.destination.toLowerCase()
  ) {
    errors.destination = "Destination must be different from origin.";
  }

  if (query.date !== undefined) {
    const dateRange = getDhakaDateRange(query.date);

    if (!dateRange) {
      errors.date =
        "Journey date must be a valid date today or later in Asia/Dhaka.";
    } else {
      values.dateStart = dateRange.start;
      values.dateEnd = dateRange.end;
    }
  }

  return { values, errors };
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

export async function getPublicUpcomingTrains(req, res) {
  const { values: filters, errors } = readUpcomingTrainFilters(req.query);

  if (Object.keys(errors).length > 0) {
    sendValidationError(res, errors);
    return;
  }

  try {
    const trains = await listPublicUpcomingTrains(filters);
    res.json({ data: trains, meta: { total: trains.length } });
  } catch (error) {
    console.error("Could not load upcoming trains:", error);
    sendError(res, 500, "INTERNAL", "Could not load upcoming trains.");
  }
}

export async function getPublicUpcomingTrain(req, res) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    sendError(res, 400, "INVALID_ID", "Train id is not valid.");
    return;
  }

  try {
    const train = await findPublicUpcomingTrain(id);

    if (!train) {
      sendError(res, 404, "NOT_FOUND", "Train not found.");
      return;
    }

    res.json({ data: train });
  } catch (error) {
    console.error("Could not load the upcoming train:", error);
    sendError(res, 500, "INTERNAL", "Could not load the train.");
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
  const { values, errors } = readTrainValues(req.body ?? {});

  if (Object.keys(errors).length > 0) {
    sendValidationError(res, errors);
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

    const { values, errors } = readTrainValues({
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
      errors.capacity =
        "Capacity cannot be lower than the already confirmed seats.";
    }

    if (Object.keys(errors).length > 0) {
      sendValidationError(res, errors);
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
