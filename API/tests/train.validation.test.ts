import assert from "node:assert/strict";
import { test } from "node:test";

import { validateCreateTrainInput } from "../src/modules/trains/train.validation.ts";

function validPayload() {
  return {
    trainNumber: " 214 ",
    name: "  Suborno Express  ",
    originStationId: " station-dhaka ",
    destinationStationId: "station-chattogram",
    timezone: "Asia/Dhaka",
    departureTime: "2026-12-20T08:00:00+06:00",
    arrivalTime: "2026-12-20T13:30:00+06:00",
    fare: { amountMinor: 125000, currency: "bdt" },
    capacity: 500,
    status: "scheduled",
  };
}

test("accepts a valid train and normalizes client input", () => {
  const result = validateCreateTrainInput({
    ...validPayload(),
    createdBy: "client-supplied-user-id",
    confirmedCount: 999,
    createdAt: "2000-01-01T00:00:00.000Z",
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.value.trainNumber, "214");
  assert.equal(result.value.name, "Suborno Express");
  assert.equal(result.value.originStationId, "station-dhaka");
  assert.equal(result.value.fare.currency, "BDT");
  assert.equal(result.value.departureTime, "2026-12-20T02:00:00.000Z");
  assert.equal(result.value.arrivalTime, "2026-12-20T07:30:00.000Z");
  assert.equal(result.value.status, "scheduled");
  assert.equal("createdBy" in result.value, false);
  assert.equal("confirmedCount" in result.value, false);
  assert.equal("createdAt" in result.value, false);
});

test("defaults status to scheduled when omitted", () => {
  const payload = validPayload();
  delete (payload as { status?: string }).status;

  const result = validateCreateTrainInput(payload);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.status, "scheduled");
  }
});

test("rejects non-object bodies", () => {
  for (const body of [null, undefined, "train", 42, []]) {
    const result = validateCreateTrainInput(body);
    assert.equal(result.ok, false);
  }
});

test("rejects missing or blank required fields", () => {
  for (const field of ["trainNumber", "name", "originStationId", "destinationStationId"]) {
    const payload = validPayload();
    (payload as Record<string, unknown>)[field] = "   ";
    const result = validateCreateTrainInput(payload);
    assert.equal(result.ok, false, `expected ${field} to be rejected`);
  }
});

test("rejects identical origin and destination stations", () => {
  const payload = validPayload();
  payload.destinationStationId = "STATION-DHAKA";

  const result = validateCreateTrainInput(payload);
  assert.equal(result.ok, false);
});

test("rejects invalid timezone", () => {
  const payload = validPayload();
  payload.timezone = "Mars/Olympus_Mons";

  const result = validateCreateTrainInput(payload);
  assert.equal(result.ok, false);
});

test("rejects invalid or non-increasing times", () => {
  const invalidTime = { ...validPayload(), departureTime: "not-a-date" };
  assert.equal(validateCreateTrainInput(invalidTime).ok, false);

  const dateOnly = { ...validPayload(), departureTime: "2026-12-20" };
  assert.equal(validateCreateTrainInput(dateOnly).ok, false);

  const arrivalBeforeDeparture = {
    ...validPayload(),
    arrivalTime: "2026-12-20T07:00:00+06:00",
  };
  assert.equal(validateCreateTrainInput(arrivalBeforeDeparture).ok, false);

  const sameTime = { ...validPayload(), arrivalTime: validPayload().departureTime };
  assert.equal(validateCreateTrainInput(sameTime).ok, false);
});

test("rejects invalid fare", () => {
  const fractional = {
    ...validPayload(),
    fare: { amountMinor: 12.5, currency: "BDT" },
  };
  assert.equal(validateCreateTrainInput(fractional).ok, false);

  const zero = { ...validPayload(), fare: { amountMinor: 0, currency: "BDT" } };
  assert.equal(validateCreateTrainInput(zero).ok, false);

  const badCurrency = { ...validPayload(), fare: { amountMinor: 100, currency: "BD" } };
  assert.equal(validateCreateTrainInput(badCurrency).ok, false);

  const missingFare = validPayload() as unknown as Record<string, unknown>;
  delete missingFare.fare;
  assert.equal(validateCreateTrainInput(missingFare).ok, false);
});

test("rejects invalid capacity and status", () => {
  for (const capacity of [0, -1, 1.5, "500", 10_001]) {
    const result = validateCreateTrainInput({ ...validPayload(), capacity });
    assert.equal(result.ok, false, `expected capacity ${String(capacity)} to be rejected`);
  }

  const badStatus = { ...validPayload(), status: "delayed" };
  assert.equal(validateCreateTrainInput(badStatus).ok, false);
});
