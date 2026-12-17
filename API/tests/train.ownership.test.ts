import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { ObjectId } from "mongodb";

import { trainCollection, type Train } from "../src/modules/trains/train.model.ts";
import trainService, {
  ownedTrainFilter,
  trainOwnershipFilter,
} from "../src/modules/trains/train.service.ts";
import type { CreateTrainInput } from "../src/modules/trains/train.validation.ts";

const OPERATOR_ID = "665f1c2a9b1e4a0012ab3001";
const ADMIN_ID = "665f1c2a9b1e4a0012ab3002";

function validCreateInput(): CreateTrainInput {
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

test("operator ownership filter scopes trains to the creator", () => {
  const filter = trainOwnershipFilter({ id: OPERATOR_ID, role: "operator" });
  const createdBy = filter.createdBy;

  assert.ok(createdBy instanceof ObjectId);
  assert.equal(createdBy.toHexString(), OPERATOR_ID);
});

test("admin ownership filter does not restrict visibility", () => {
  const filter = trainOwnershipFilter({ id: ADMIN_ID, role: "admin" });

  assert.deepEqual(filter, {});
});

test("ownedTrainFilter includes both train id and creator for operators", () => {
  const trainId = new ObjectId();
  const filter = ownedTrainFilter(
    { id: OPERATOR_ID, role: "operator" },
    trainId
  );

  assert.ok(filter._id instanceof ObjectId);
  assert.equal(filter._id.equals(trainId), true);
  assert.ok(filter.createdBy instanceof ObjectId);
  assert.equal(filter.createdBy.toHexString(), OPERATOR_ID);
});

test("ownedTrainFilter leaves admins unrestricted by creator", () => {
  const trainId = new ObjectId();
  const filter = ownedTrainFilter({ id: ADMIN_ID, role: "admin" }, trainId);

  assert.ok(filter._id instanceof ObjectId);
  assert.equal(filter._id.equals(trainId), true);
  assert.equal("createdBy" in filter, false);
});

test("createTrain stores the authenticated creator and ignores forged ownership", async (t) => {
  let inserted: Train | undefined;
  const findOneMock = mock.method(trainCollection, "findOne", async () => null);
  const insertOneMock = mock.method(
    trainCollection,
    "insertOne",
    async (document: Train) => {
      inserted = document;
      return { acknowledged: true, insertedId: document._id };
    }
  );

  t.after(() => {
    findOneMock.mock.restore();
    insertOneMock.mock.restore();
  });

  const forgedInput = {
    ...validCreateInput(),
    createdBy: new ObjectId(ADMIN_ID),
  } as CreateTrainInput;

  const result = await trainService.createTrain(forgedInput, OPERATOR_ID);

  assert.equal(result.ok, true);
  assert.ok(inserted);
  assert.ok(inserted.createdBy instanceof ObjectId);
  assert.equal(inserted.createdBy.toHexString(), OPERATOR_ID);
  assert.equal(inserted.confirmedCount, 0);
});
