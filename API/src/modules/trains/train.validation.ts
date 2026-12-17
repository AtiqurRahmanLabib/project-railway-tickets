import { TRAIN_STATUSES, type TrainStatus } from "./train.constants.ts";

export type CreateTrainInput = {
  trainNumber: string;
  name: string;
  originStationId: string;
  destinationStationId: string;
  timezone: string;
  departureTime: string;
  arrivalTime: string;
  fare: {
    amountMinor: number;
    currency: string;
  };
  capacity: number;
  status: TrainStatus;
};

export type ValidateCreateTrainResult =
  | { ok: true; value: CreateTrainInput }
  | { ok: false; detail: string };

const MAX_CAPACITY = 10_000;

function fail(detail: string): ValidateCreateTrainResult {
  return { ok: false, detail };
}

function readTrimmedString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

function isValidIsoDateTime(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    return false;
  }
  return !Number.isNaN(new Date(value).getTime());
}

function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes a train details payload for creation and
 * full-details update. Extra fields (such as createdBy, confirmedCount or
 * timestamps) are ignored so clients cannot set server-owned values.
 */
export function validateCreateTrainInput(body: unknown): ValidateCreateTrainResult {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return fail("Request body must be a JSON object.");
  }
  const input = body as Record<string, unknown>;

  const trainNumber = readTrimmedString(input.trainNumber);
  if (!trainNumber) {
    return fail("Train number is required.");
  }
  if (trainNumber.length > 32) {
    return fail("Train number must be 32 characters or fewer.");
  }

  const name = readTrimmedString(input.name);
  if (!name) {
    return fail("Train name is required.");
  }
  if (name.length > 120) {
    return fail("Train name must be 120 characters or fewer.");
  }

  const originStationId = readTrimmedString(input.originStationId);
  if (!originStationId) {
    return fail("Origin station is required.");
  }
  if (originStationId.length > 100) {
    return fail("Origin station must be 100 characters or fewer.");
  }

  const destinationStationId = readTrimmedString(input.destinationStationId);
  if (!destinationStationId) {
    return fail("Destination station is required.");
  }
  if (destinationStationId.length > 100) {
    return fail("Destination station must be 100 characters or fewer.");
  }
  if (originStationId.toLowerCase() === destinationStationId.toLowerCase()) {
    return fail("Origin and destination stations must be different.");
  }

  const timezone = readTrimmedString(input.timezone);
  if (!timezone) {
    return fail("Timezone is required.");
  }
  if (timezone.length > 64) {
    return fail("Timezone must be 64 characters or fewer.");
  }
  if (!isValidTimeZone(timezone)) {
    return fail("Timezone must be a valid IANA timezone, such as Asia/Dhaka.");
  }

  const rawDepartureTime = readTrimmedString(input.departureTime);
  if (!rawDepartureTime) {
    return fail("Departure time is required.");
  }
  if (!isValidIsoDateTime(rawDepartureTime)) {
    return fail("Departure time must be a valid ISO 8601 date-time.");
  }

  const rawArrivalTime = readTrimmedString(input.arrivalTime);
  if (!rawArrivalTime) {
    return fail("Arrival time is required.");
  }
  if (!isValidIsoDateTime(rawArrivalTime)) {
    return fail("Arrival time must be a valid ISO 8601 date-time.");
  }

  const departureDate = new Date(rawDepartureTime);
  const arrivalDate = new Date(rawArrivalTime);
  if (arrivalDate.getTime() <= departureDate.getTime()) {
    return fail("Arrival time must be after departure time.");
  }

  const rawFare = input.fare;
  if (rawFare === null || typeof rawFare !== "object" || Array.isArray(rawFare)) {
    return fail("Fare is required.");
  }
  const fare = rawFare as Record<string, unknown>;

  const amountMinor = fare.amountMinor;
  if (
    typeof amountMinor !== "number" ||
    !Number.isSafeInteger(amountMinor) ||
    amountMinor <= 0
  ) {
    return fail("Fare amount must be a positive whole number of minor units.");
  }

  const rawCurrency = readTrimmedString(fare.currency);
  if (!rawCurrency) {
    return fail("Currency is required.");
  }
  const currency = rawCurrency.toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    return fail("Currency must be a 3-letter ISO 4217 code, such as BDT.");
  }

  const capacity = input.capacity;
  if (
    typeof capacity !== "number" ||
    !Number.isSafeInteger(capacity) ||
    capacity < 1 ||
    capacity > MAX_CAPACITY
  ) {
    return fail(`Capacity must be a whole number between 1 and ${MAX_CAPACITY}.`);
  }

  let status: TrainStatus = "scheduled";
  if (input.status !== undefined) {
    if (
      typeof input.status !== "string" ||
      !(TRAIN_STATUSES as readonly string[]).includes(input.status)
    ) {
      return fail(`Status must be one of: ${TRAIN_STATUSES.join(", ")}.`);
    }
    status = input.status as TrainStatus;
  }

  return {
    ok: true,
    value: {
      trainNumber,
      name,
      originStationId,
      destinationStationId,
      timezone,
      departureTime: departureDate.toISOString(),
      arrivalTime: arrivalDate.toISOString(),
      fare: { amountMinor, currency },
      capacity,
      status,
    },
  };
}
