import { hashIdNumber } from "../../lib/pii.ts";

export type ValidatedBookingPassenger = {
  fullName: string;
  age: number;
  gender?: string;
  idType?: string;
  idLast4?: string;
  idHash?: string;
};

export type CreateBookingInput = {
  trainId: string;
  serviceDate?: string;
  fromStationId?: string;
  toStationId?: string;
  classCode?: string;
  contact: {
    name: string;
    email: string;
    phone: string;
  };
  passengers: ValidatedBookingPassenger[];
};

export type ValidateCreateBookingResult =
  | { ok: true; value: CreateBookingInput }
  | { ok: false; detail: string };

const MAX_PASSENGERS = 6;
const GENDERS = ["female", "male", "other"] as const;

function fail(detail: string): ValidateCreateBookingResult {
  return { ok: false, detail };
}

function readTrimmedString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

function readOptionalString(value: unknown): string | undefined {
  const trimmed = readTrimmedString(value);
  return trimmed ? trimmed : undefined;
}

function isValidObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

function isValidServiceDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  return !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validatePassenger(
  passenger: unknown,
  index: number
): { ok: true; passenger: ValidatedBookingPassenger } | { ok: false; detail: string } {
  if (passenger === null || typeof passenger !== "object" || Array.isArray(passenger)) {
    return { ok: false, detail: `Passenger ${index + 1} must be an object.` };
  }
  const src = passenger as Record<string, unknown>;

  const fullName = readTrimmedString(src.fullName);
  if (!fullName) {
    return { ok: false, detail: `Passenger ${index + 1}: full name is required.` };
  }
  if (fullName.length > 120) {
    return { ok: false, detail: `Passenger ${index + 1}: full name must be 120 characters or fewer.` };
  }

  const age = src.age;
  if (typeof age !== "number" || !Number.isInteger(age) || age < 0 || age > 120) {
    return { ok: false, detail: `Passenger ${index + 1}: age must be a whole number between 0 and 120.` };
  }

  const gender = readOptionalString(src.gender);
  if (gender !== undefined && !(GENDERS as readonly string[]).includes(gender)) {
    return { ok: false, detail: `Passenger ${index + 1}: gender must be one of: ${GENDERS.join(", ")}.` };
  }

  const idNumber = readOptionalString(src.idNumber);
  if (idNumber !== undefined && idNumber.length > 64) {
    return { ok: false, detail: `Passenger ${index + 1}: id number must be 64 characters or fewer.` };
  }

  const validated: ValidatedBookingPassenger = { fullName, age };
  if (gender !== undefined) {
    validated.gender = gender;
  }
  if (idNumber !== undefined) {
    // Write-only identifier: store only the last four characters and a keyed
    // hash; the raw document number is never persisted.
    validated.idType = "national_id";
    validated.idLast4 = idNumber.slice(-4);
    validated.idHash = hashIdNumber(idNumber);
  }

  return { ok: true, passenger: validated };
}

/**
 * Validates and normalizes a booking creation payload from the client. Extra
 * fields (such as status or accountId) are ignored so clients cannot set
 * server-owned values.
 */
export function validateCreateBookingInput(body: unknown): ValidateCreateBookingResult {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return fail("Request body must be a JSON object.");
  }
  const input = body as Record<string, unknown>;

  const trainId = readTrimmedString(input.trainId);
  if (!isValidObjectId(trainId)) {
    return fail("Train id must be a valid 24-character hex id.");
  }

  const serviceDate = readOptionalString(input.serviceDate);
  if (serviceDate !== undefined && !isValidServiceDate(serviceDate)) {
    return fail("Service date must be YYYY-MM-DD.");
  }

  const fromStationId = readOptionalString(input.fromStationId);
  if (fromStationId !== undefined && fromStationId.length > 100) {
    return fail("From station must be 100 characters or fewer.");
  }

  const toStationId = readOptionalString(input.toStationId);
  if (toStationId !== undefined && toStationId.length > 100) {
    return fail("To station must be 100 characters or fewer.");
  }

  const classCode = readOptionalString(input.classCode);
  if (classCode !== undefined && classCode.length > 50) {
    return fail("Class code must be 50 characters or fewer.");
  }

  const contact = input.contact;
  if (contact === null || typeof contact !== "object" || Array.isArray(contact)) {
    return fail("Contact is required.");
  }
  const c = contact as Record<string, unknown>;
  const contactName = readOptionalString(c.name);
  if (contactName !== undefined && contactName.length > 120) {
    return fail("Contact name must be 120 characters or fewer.");
  }
  const email = readTrimmedString(c.email);
  if (!email || !isValidEmail(email)) {
    return fail("A valid contact email is required.");
  }
  const phone = readTrimmedString(c.phone);
  if (!phone) {
    return fail("Contact phone is required.");
  }
  if (phone.length > 32) {
    return fail("Contact phone must be 32 characters or fewer.");
  }

  const rawPassengers = input.passengers;
  if (
    !Array.isArray(rawPassengers) ||
    rawPassengers.length < 1 ||
    rawPassengers.length > MAX_PASSENGERS
  ) {
    return fail(`Passengers must be an array with 1 to ${MAX_PASSENGERS} entries.`);
  }

  const passengers: ValidatedBookingPassenger[] = [];
  for (let index = 0; index < rawPassengers.length; index += 1) {
    const validated = validatePassenger(rawPassengers[index], index);
    if (!validated.ok) {
      return fail(validated.detail);
    }
    passengers.push(validated.passenger);
  }

  const value: CreateBookingInput = {
    trainId,
    contact: {
      // Fall back to the lead passenger's name when the client does not send a
      // separate contact name.
      name: contactName ?? passengers[0].fullName,
      email,
      phone,
    },
    passengers,
  };
  if (serviceDate !== undefined) {
    value.serviceDate = serviceDate;
  }
  if (fromStationId !== undefined) {
    value.fromStationId = fromStationId;
  }
  if (toStationId !== undefined) {
    value.toStationId = toStationId;
  }
  if (classCode !== undefined) {
    value.classCode = classCode;
  }

  return { ok: true, value };
}
