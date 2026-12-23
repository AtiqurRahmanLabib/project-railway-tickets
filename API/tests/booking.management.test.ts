import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { ObjectId } from "mongodb";
import type { Request, Response } from "express";

import bookingController from "../src/modules/bookings/booking.controller.ts";
import { bookingCollection, type Booking } from "../src/modules/bookings/booking.model.ts";
import bookingService, {
  type CreateBookingResult,
} from "../src/modules/bookings/booking.service.ts";
import {
  validateCreateBookingInput,
  type CreateBookingInput,
} from "../src/modules/bookings/booking.validation.ts";

const PASSENGER_ID = "665f1c2a9b1e4a0012ab3001";

function validBookingInput(): CreateBookingInput {
  return {
    trainId: new ObjectId().toHexString(),
    serviceDate: "2026-12-25",
    fromStationId: "station-dhaka",
    toStationId: "station-khulna",
    classCode: "any",
    contact: { name: "Asha Perera", email: "asha@example.com", phone: "+94771234567" },
    passengers: [
      {
        fullName: "Asha Perera",
        age: 35,
        gender: "female",
        idType: "national_id",
        idLast4: "567V",
        idHash: "hash",
      },
    ],
  };
}

function validBookingRequestBody() {
  return {
    trainId: new ObjectId().toHexString(),
    serviceDate: "2026-12-25",
    fromStationId: "station-dhaka",
    toStationId: "station-khulna",
    classCode: "any",
    contact: { email: "asha@example.com", phone: "+94771234567" },
    passengers: [
      { fullName: "Asha Perera", age: 35, gender: "female", idNumber: "901234567V" },
    ],
  };
}

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  const now = new Date("2026-12-23T00:00:00.000Z");
  return {
    _id: new ObjectId(),
    accountId: PASSENGER_ID,
    trainId: new ObjectId(),
    serviceDate: "2026-12-25",
    status: "unpaid",
    contact: { name: "Asha Perera", email: "asha@example.com", phone: "+94771234567" },
    passengers: [{ fullName: "Asha Perera", age: 35, gender: "female" }],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

test("service creates a booking with server-owned status unpaid", async (t) => {
  const input = validBookingInput();
  const insertOneMock = mock.method(
    bookingCollection,
    "insertOne",
    async () => ({ acknowledged: true, insertedId: new ObjectId() })
  );
  t.after(() => insertOneMock.mock.restore());

  const result = await bookingService.createBooking(input, PASSENGER_ID);

  assert.equal(result.ok, true);
  assert.ok(result.ok);
  assert.equal(result.booking.status, "unpaid");
  assert.equal(result.booking.accountId, PASSENGER_ID);
  assert.ok(result.booking.trainId instanceof ObjectId);
  assert.equal(result.booking.trainId.toHexString(), input.trainId);
  assert.ok(result.booking.createdAt instanceof Date);
  assert.ok(result.booking.updatedAt instanceof Date);

  const insertArg = insertOneMock.mock.calls[0].arguments[0] as Booking;
  assert.equal(insertArg.status, "unpaid");
  assert.equal(insertArg.accountId, PASSENGER_ID);
  assert.equal(insertArg.trainId.toHexString(), input.trainId);
  assert.equal(insertArg.serviceDate, input.serviceDate);
  assert.deepEqual(insertArg.contact, input.contact);
  assert.deepEqual(insertArg.passengers, input.passengers);
});

type MockResponse = Response & {
  statusCode: number;
  body: unknown;
  ended: boolean;
  headers: Record<string, string>;
  locationHeader?: string;
};

function createResponse(): MockResponse {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    ended: false,
    headers: {} as Record<string, string>,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      res.body = payload;
      return res;
    },
    end() {
      res.ended = true;
      return res;
    },
    setHeader(name: string, value: string) {
      res.headers[name] = value;
    },
    location(url: string) {
      res.locationHeader = url;
      return res;
    },
    locationHeader: undefined as string | undefined,
  };
  return res as unknown as MockResponse;
}

function createRequest(overrides: { body?: unknown; id?: string } = {}): Request {
  return {
    params: {},
    body: overrides.body ?? {},
    user: {
      id: overrides.id ?? PASSENGER_ID,
      name: "Test Passenger",
      email: "passenger@example.com",
      role: "passenger",
    },
    originalUrl: "/api/v1/bookings",
    path: "/api/v1/bookings",
  } as unknown as Request;
}

test("controller returns 201 with a booking id for valid input", async (t) => {
  const created = makeBooking({ _id: new ObjectId() });
  const createMock = mock.method(
    bookingService,
    "createBooking",
    async (): Promise<CreateBookingResult> => ({ ok: true, booking: created })
  );
  t.after(() => createMock.mock.restore());

  const res = createResponse();
  await bookingController.createBooking(createRequest({ body: validBookingRequestBody() }), res);

  assert.equal(res.statusCode, 201);
  const data = (res.body as { data: { bookingId: string } }).data;
  assert.equal(data.bookingId, String(created._id));
  assert.equal(res.locationHeader, `/api/v1/bookings/${created._id}`);
  const [, accountIdArg] = createMock.mock.calls[0].arguments;
  assert.equal(accountIdArg, PASSENGER_ID);
});

test("controller returns 400 for invalid input", async (t) => {
  const createMock = mock.method(
    bookingService,
    "createBooking",
    async (): Promise<CreateBookingResult> => ({ ok: true, booking: makeBooking() })
  );
  t.after(() => createMock.mock.restore());

  const res = createResponse();
  await bookingController.createBooking(createRequest({ body: { not: "a booking" } }), res);

  assert.equal(res.statusCode, 400);
  assert.equal((res.body as { code?: string }).code, "VALIDATION_FAILED");
  assert.equal(createMock.mock.calls.length, 0);
});

test("controller returns 500 when service fails", async (t) => {
  const createMock = mock.method(
    bookingService,
    "createBooking",
    async (): Promise<CreateBookingResult> => ({ ok: false, reason: "BOOKING_CREATE_FAILED" })
  );
  t.after(() => createMock.mock.restore());

  const res = createResponse();
  await bookingController.createBooking(createRequest({ body: validBookingRequestBody() }), res);

  assert.equal(res.statusCode, 500);
  assert.equal((res.body as { code?: string }).code, "BOOKING_CREATE_FAILED");
});

test("validation strips raw idNumber, hashes it, and derives contact name", () => {
  const body = {
    ...validBookingRequestBody(),
    status: "confirmed",
    accountId: "forged-account",
  };
  const parsed = validateCreateBookingInput(body);

  assert.equal(parsed.ok, true);
  assert.ok(parsed.ok);
  const passenger = parsed.value.passengers[0];
  assert.equal("idNumber" in passenger, false);
  assert.equal(passenger.idLast4, "567V");
  assert.equal(passenger.idType, "national_id");
  assert.equal(typeof passenger.idHash, "string");
  assert.ok(passenger.idHash && passenger.idHash.length > 0);
  assert.equal(parsed.value.contact.name, "Asha Perera");
  assert.equal("status" in parsed.value, false);
  assert.equal("accountId" in parsed.value, false);
});

test("validation keeps an explicit contact name and optional fields", () => {
  const parsed = validateCreateBookingInput({
    ...validBookingRequestBody(),
    contact: { name: "Contact Person", email: "asha@example.com", phone: "+94771234567" },
    serviceDate: "",
    classCode: "",
  });

  assert.equal(parsed.ok, true);
  assert.ok(parsed.ok);
  assert.equal(parsed.value.contact.name, "Contact Person");
  assert.equal("serviceDate" in parsed.value, false);
  assert.equal("classCode" in parsed.value, false);
});

test("validation rejects missing required booking fields", () => {
  const base = validBookingRequestBody();

  assert.equal(validateCreateBookingInput(validBookingRequestBody()).ok, true);

  const cases: Array<{ label: string; mutate: (body: Record<string, unknown>) => void }> = [
    { label: "trainId", mutate: (b) => (b.trainId = "not-an-id") },
    { label: "serviceDate", mutate: (b) => (b.serviceDate = "25-12-2026") },
    { label: "contact", mutate: (b) => delete b.contact },
    { label: "contact.email", mutate: (b) => (b.contact = { email: "bad", phone: "123" }) },
    { label: "contact.phone", mutate: (b) => (b.contact = { email: "a@b.com", phone: "" }) },
    { label: "passengers", mutate: (b) => (b.passengers = []) },
    { label: "passenger.age", mutate: (b) => (b.passengers = [{ fullName: "A", age: -1 }]) },
    { label: "passenger.gender", mutate: (b) => (b.passengers = [{ fullName: "A", age: 20, gender: "x" }]) },
  ];

  for (const { label, mutate } of cases) {
    const body = structuredClone(base) as Record<string, unknown>;
    mutate(body);
    const result = validateCreateBookingInput(body);
    assert.equal(result.ok, false, `expected ${label} to fail validation`);
  }
});
