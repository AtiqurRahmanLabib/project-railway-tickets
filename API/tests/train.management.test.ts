import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { ObjectId, type Filter } from "mongodb";
import type { Request, Response } from "express";

import trainController from "../src/modules/trains/train.controller.ts";
import { trainCollection, type Train } from "../src/modules/trains/train.model.ts";
import trainService, {
  type DeleteTrainResult,
  type TrainActor,
  type UpdateTrainResult,
} from "../src/modules/trains/train.service.ts";
import type { CreateTrainInput } from "../src/modules/trains/train.validation.ts";

const OPERATOR_ID = "665f1c2a9b1e4a0012ab3001";
const OTHER_OPERATOR_ID = "665f1c2a9b1e4a0012ab3003";
const ADMIN_ID = "665f1c2a9b1e4a0012ab3002";

function validTrainInput(): CreateTrainInput {
  return {
    trainNumber: "214",
    name: "Suborno Express",
    originStationId: "station-dhaka",
    destinationStationId: "station-chattogram",
    timezone: "Asia/Dhaka",
    departureTime: "2026-12-20T02:00:00.000Z",
    arrivalTime: "2026-12-20T07:30:00.000Z",
    fare: { amountMinor: 125000, currency: "BDT" },
    capacity: 500,
    status: "scheduled",
  };
}

function makeTrain(overrides: Partial<Train> = {}): Train {
  const now = new Date("2026-12-01T00:00:00.000Z");
  return {
    _id: new ObjectId(),
    trainNumber: "214",
    name: "Suborno Express",
    createdBy: new ObjectId(OPERATOR_ID),
    originStationId: "station-dhaka",
    destinationStationId: "station-chattogram",
    timezone: "Asia/Dhaka",
    departureTime: "2026-12-20T02:00:00.000Z",
    arrivalTime: "2026-12-20T07:30:00.000Z",
    fare: { amountMinor: 125000, currency: "BDT" },
    capacity: 500,
    confirmedCount: 17,
    status: "scheduled",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

const operator: TrainActor = { id: OPERATOR_ID, role: "operator" };
const admin: TrainActor = { id: ADMIN_ID, role: "admin" };

test("operator can update own train and server-owned fields stay untouched", async (t) => {
  const trainId = new ObjectId();
  const existing = makeTrain({ _id: trainId });
  const input = {
    ...validTrainInput(),
    trainNumber: "314",
    name: "Updated Express",
    createdBy: new ObjectId(ADMIN_ID),
    confirmedCount: 999,
    createdAt: new Date(0),
  } as CreateTrainInput;

  let findOneCalls = 0;
  const findOneMock = mock.method(trainCollection, "findOne", async () => {
    findOneCalls += 1;
    return findOneCalls === 1 ? existing : null;
  });
  const findOneAndUpdateMock = mock.method(
    trainCollection,
    "findOneAndUpdate",
    async () => ({ ...existing, ...validTrainInput(), ...input })
  );

  t.after(() => {
    findOneMock.mock.restore();
    findOneAndUpdateMock.mock.restore();
  });

  const before = Date.now();
  const result = await trainService.updateTrain(operator, trainId, input);
  const after = Date.now();

  assert.equal(result.ok, true);
  assert.ok(result.ok && result.train.trainNumber === "314");

  const expectedOwnedFilter = {
    _id: trainId,
    createdBy: new ObjectId(OPERATOR_ID),
  };
  assert.deepEqual(
    findOneMock.mock.calls[0].arguments[0],
    expectedOwnedFilter
  );
  assert.deepEqual(findOneMock.mock.calls[1].arguments[0], {
    trainNumber: "314",
    _id: { $ne: trainId },
  });

  const updateFilter = findOneAndUpdateMock.mock.calls[0].arguments[0] as Filter<Train>;
  assert.deepEqual(updateFilter, expectedOwnedFilter);

  const update = findOneAndUpdateMock.mock.calls[0].arguments[1] as {
    $set: Record<string, unknown>;
  };
  assert.equal(update.$set.trainNumber, "314");
  assert.equal(update.$set.name, "Updated Express");
  assert.equal(update.$set.capacity, 500);
  assert.equal("createdBy" in update.$set, false);
  assert.equal("confirmedCount" in update.$set, false);
  assert.equal("createdAt" in update.$set, false);
  const updatedAt = update.$set.updatedAt;
  assert.ok(updatedAt instanceof Date);
  assert.ok(updatedAt.getTime() >= before && updatedAt.getTime() <= after);
});

test("operator cannot update another operator's train", async (t) => {
  const trainId = new ObjectId();
  const owner: TrainActor = { id: OTHER_OPERATOR_ID, role: "operator" };

  const findOneMock = mock.method(trainCollection, "findOne", async () => null);
  const findOneAndUpdateMock = mock.method(
    trainCollection,
    "findOneAndUpdate",
    async () => makeTrain({ _id: trainId })
  );

  t.after(() => {
    findOneMock.mock.restore();
    findOneAndUpdateMock.mock.restore();
  });

  const result = await trainService.updateTrain(owner, trainId, validTrainInput());

  assert.deepEqual(result, { ok: false, reason: "TRAIN_NOT_FOUND" });
  assert.equal(findOneMock.mock.calls.length, 1);
  assert.deepEqual(findOneMock.mock.calls[0].arguments[0], {
    _id: trainId,
    createdBy: new ObjectId(OTHER_OPERATOR_ID),
  });
  assert.equal(findOneAndUpdateMock.mock.calls.length, 0);
});

test("update returns TRAIN_NUMBER_EXISTS only when another train owns the number", async (t) => {
  const trainId = new ObjectId();
  const existing = makeTrain({ _id: trainId, trainNumber: "214" });
  const otherTrain = makeTrain({ _id: new ObjectId(), trainNumber: "314" });

  let findOneCalls = 0;
  const findOneMock = mock.method(trainCollection, "findOne", async () => {
    findOneCalls += 1;
    return findOneCalls === 1 ? existing : otherTrain;
  });
  const findOneAndUpdateMock = mock.method(
    trainCollection,
    "findOneAndUpdate",
    async () => existing
  );

  t.after(() => {
    findOneMock.mock.restore();
    findOneAndUpdateMock.mock.restore();
  });

  const duplicateResult = await trainService.updateTrain(
    operator,
    trainId,
    { ...validTrainInput(), trainNumber: "314" }
  );
  assert.deepEqual(duplicateResult, {
    ok: false,
    reason: "TRAIN_NUMBER_EXISTS",
  });
  assert.equal(findOneAndUpdateMock.mock.calls.length, 0);
  assert.deepEqual(findOneMock.mock.calls[1].arguments[0], {
    trainNumber: "314",
    _id: { $ne: trainId },
  });
});

test("update succeeds when keeping the train's own train number", async (t) => {
  const trainId = new ObjectId();
  const existing = makeTrain({ _id: trainId, trainNumber: "214" });

  let findOneCalls = 0;
  const findOneMock = mock.method(trainCollection, "findOne", async () => {
    findOneCalls += 1;
    return findOneCalls === 1 ? existing : null;
  });
  const findOneAndUpdateMock = mock.method(
    trainCollection,
    "findOneAndUpdate",
    async () => ({ ...existing, name: "Renamed Express" })
  );

  t.after(() => {
    findOneMock.mock.restore();
    findOneAndUpdateMock.mock.restore();
  });

  const result = await trainService.updateTrain(operator, trainId, {
    ...validTrainInput(),
    name: "Renamed Express",
  });

  assert.equal(result.ok, true);
  assert.equal(findOneAndUpdateMock.mock.calls.length, 1);
  assert.deepEqual(findOneMock.mock.calls[1].arguments[0], {
    trainNumber: "214",
    _id: { $ne: trainId },
  });
});

test("admin can update any train without a creator filter", async (t) => {
  const trainId = new ObjectId();
  const existing = makeTrain({
    _id: trainId,
    createdBy: new ObjectId(OTHER_OPERATOR_ID),
  });

  let findOneCalls = 0;
  const findOneMock = mock.method(trainCollection, "findOne", async () => {
    findOneCalls += 1;
    return findOneCalls === 1 ? existing : null;
  });
  const findOneAndUpdateMock = mock.method(
    trainCollection,
    "findOneAndUpdate",
    async () => ({ ...existing, ...validTrainInput() })
  );

  t.after(() => {
    findOneMock.mock.restore();
    findOneAndUpdateMock.mock.restore();
  });

  const result = await trainService.updateTrain(admin, trainId, validTrainInput());
  const expectedFilter = { _id: trainId };

  assert.equal(result.ok, true);
  assert.deepEqual(findOneMock.mock.calls[0].arguments[0], expectedFilter);
  assert.deepEqual(
    findOneAndUpdateMock.mock.calls[0].arguments[0],
    expectedFilter
  );
  assert.equal("createdBy" in (expectedFilter as Record<string, unknown>), false);
});

test("operator can delete own train using the creator-scoped filter", async (t) => {
  const trainId = new ObjectId();
  const deleteOneMock = mock.method(trainCollection, "deleteOne", async () => ({
    acknowledged: true,
    deletedCount: 1,
  }));
  t.after(() => deleteOneMock.mock.restore());

  const result = await trainService.deleteTrain(operator, trainId);

  assert.deepEqual(result, { ok: true });
  assert.deepEqual(deleteOneMock.mock.calls[0].arguments[0], {
    _id: trainId,
    createdBy: new ObjectId(OPERATOR_ID),
  });
});

test("delete returns TRAIN_NOT_FOUND for non-owner or unknown train", async (t) => {
  const trainId = new ObjectId();
  const owner: TrainActor = { id: OTHER_OPERATOR_ID, role: "operator" };
  const deleteOneMock = mock.method(trainCollection, "deleteOne", async () => ({
    acknowledged: true,
    deletedCount: 0,
  }));
  t.after(() => deleteOneMock.mock.restore());

  const result = await trainService.deleteTrain(owner, trainId);

  assert.deepEqual(result, { ok: false, reason: "TRAIN_NOT_FOUND" });
  assert.deepEqual(deleteOneMock.mock.calls[0].arguments[0], {
    _id: trainId,
    createdBy: new ObjectId(OTHER_OPERATOR_ID),
  });
});

test("admin can delete any train without a creator filter", async (t) => {
  const trainId = new ObjectId();
  const deleteOneMock = mock.method(trainCollection, "deleteOne", async () => ({
    acknowledged: true,
    deletedCount: 1,
  }));
  t.after(() => deleteOneMock.mock.restore());

  const result = await trainService.deleteTrain(admin, trainId);

  assert.deepEqual(result, { ok: true });
  assert.deepEqual(deleteOneMock.mock.calls[0].arguments[0], { _id: trainId });
});

type MockResponse = Response & {
  statusCode: number;
  body: unknown;
  ended: boolean;
  headers: Record<string, string>;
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
  };
  return res as unknown as MockResponse;
}

function createRequest(
  overrides: {
    params?: Record<string, string>;
    body?: unknown;
    role?: "operator" | "admin";
    id?: string;
  } = {}
): Request {
  return {
    params: overrides.params ?? {},
    body: overrides.body ?? {},
    user: {
      id: overrides.id ?? OPERATOR_ID,
      name: "Test Operator",
      email: "operator@example.com",
      role: overrides.role ?? "operator",
    },
    originalUrl: "/api/v1/operator/trains",
    path: "/api/v1/operator/trains",
  } as unknown as Request;
}

test("updateTrain controller returns 404 TRAIN_NOT_FOUND for malformed train ids", async (t) => {
  const updateMock = mock.method(
    trainService,
    "updateTrain",
    async (): Promise<UpdateTrainResult> => ({
      ok: true,
      train: makeTrain(),
    })
  );
  t.after(() => updateMock.mock.restore());

  const res = createResponse();
  await trainController.updateTrain(
    createRequest({ params: { trainId: "not-an-object-id" }, body: validTrainInput() }),
    res
  );

  assert.equal(res.statusCode, 404);
  assert.equal((res.body as { code?: string }).code, "TRAIN_NOT_FOUND");
  assert.equal(updateMock.mock.calls.length, 0);
});

test("updateTrain controller maps duplicate number to 409 and not-found to 404", async (t) => {
  const trainId = new ObjectId().toHexString();
  let reason: "TRAIN_NUMBER_EXISTS" | "TRAIN_NOT_FOUND" = "TRAIN_NUMBER_EXISTS";
  const updateMock = mock.method(
    trainService,
    "updateTrain",
    async (): Promise<UpdateTrainResult> => ({
      ok: false,
      reason,
    })
  );
  t.after(() => updateMock.mock.restore());

  const duplicateRes = createResponse();
  await trainController.updateTrain(
    createRequest({ params: { trainId }, body: validTrainInput() }),
    duplicateRes
  );
  assert.equal(duplicateRes.statusCode, 409);
  assert.equal((duplicateRes.body as { code?: string }).code, "TRAIN_NUMBER_EXISTS");

  reason = "TRAIN_NOT_FOUND";
  const missingRes = createResponse();
  await trainController.updateTrain(
    createRequest({ params: { trainId }, body: validTrainInput() }),
    missingRes
  );
  assert.equal(missingRes.statusCode, 404);
  assert.equal((missingRes.body as { code?: string }).code, "TRAIN_NOT_FOUND");
});

test("updateTrain controller passes session actor and returns updated train", async (t) => {
  const trainId = new ObjectId();
  const updated = makeTrain({ _id: trainId, name: "Updated Express" });
  const updateMock = mock.method(
    trainService,
    "updateTrain",
    async (): Promise<UpdateTrainResult> => ({
      ok: true,
      train: updated,
    })
  );
  t.after(() => updateMock.mock.restore());

  const res = createResponse();
  await trainController.updateTrain(
    createRequest({
      params: { trainId: trainId.toHexString() },
      body: validTrainInput(),
      role: "operator",
      id: OPERATOR_ID,
    }),
    res
  );

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { data: updated });
  const [actorArg, idArg, inputArg] = updateMock.mock.calls[0].arguments;
  assert.deepEqual(actorArg, { id: OPERATOR_ID, role: "operator" });
  assert.ok(idArg instanceof ObjectId && idArg.equals(trainId));
  assert.equal((inputArg as CreateTrainInput).name, "Suborno Express");
});

test("deleteTrain controller returns 204 and maps missing/not-owned to 404", async (t) => {
  const trainId = new ObjectId();
  let deleteResult: DeleteTrainResult = { ok: true };
  const deleteMock = mock.method(
    trainService,
    "deleteTrain",
    async (): Promise<DeleteTrainResult> => deleteResult
  );
  t.after(() => deleteMock.mock.restore());

  const successRes = createResponse();
  await trainController.deleteTrain(
    createRequest({ params: { trainId: trainId.toHexString() } }),
    successRes
  );
  assert.equal(successRes.statusCode, 204);
  assert.equal(successRes.ended, true);
  const [actorArg, idArg] = deleteMock.mock.calls[0].arguments;
  assert.deepEqual(actorArg, { id: OPERATOR_ID, role: "operator" });
  assert.ok(idArg instanceof ObjectId && idArg.equals(trainId));

  deleteResult = { ok: false, reason: "TRAIN_NOT_FOUND" };
  const missingRes = createResponse();
  await trainController.deleteTrain(
    createRequest({ params: { trainId: trainId.toHexString() } }),
    missingRes
  );
  assert.equal(missingRes.statusCode, 404);
  assert.equal((missingRes.body as { code?: string }).code, "TRAIN_NOT_FOUND");

  const malformedRes = createResponse();
  await trainController.deleteTrain(
    createRequest({ params: { trainId: "invalid" } }),
    malformedRes
  );
  assert.equal(malformedRes.statusCode, 404);
  assert.equal((malformedRes.body as { code?: string }).code, "TRAIN_NOT_FOUND");
});
