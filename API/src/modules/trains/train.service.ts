import { ObjectId, type Filter } from "mongodb";

import type { Role } from "../../lib/roles.ts";
import { trainCollection, type Train } from "./train.model.ts";
import type { CreateTrainInput } from "./train.validation.ts";

export type CreateTrainResult =
  | { ok: true; train: Train }
  | { ok: false; reason: "TRAIN_NUMBER_EXISTS" };

export type UpdateTrainResult =
  | { ok: true; train: Train }
  | { ok: false; reason: "TRAIN_NOT_FOUND" | "TRAIN_NUMBER_EXISTS" };

export type DeleteTrainResult =
  | { ok: true }
  | { ok: false; reason: "TRAIN_NOT_FOUND" };

export type PublicTrain = Omit<Train, "createdBy">;

export type TrainActor = {
  id: string;
  role: Role;
};

/**
 * Operators may only see trains they created. Administrators retain full
 * visibility of the network train registry.
 */
export function trainOwnershipFilter(actor: TrainActor): Filter<Train> {
  if (actor.role === "admin") {
    return {};
  }
  return { createdBy: new ObjectId(actor.id) };
}

/**
 * Builds the filter for an owner-scoped single-train read, update or delete.
 * Non-owner operators get no match rather than a separate ownership error,
 * avoiding resource enumeration.
 */
export function ownedTrainFilter(
  actor: TrainActor,
  trainId: ObjectId
): Filter<Train> {
  return { _id: trainId, ...trainOwnershipFilter(actor) };
}

const loadAllTrains = async (): Promise<PublicTrain[]> => {
  // Public train listings must not expose internal creator user ids.
  const cursor = trainCollection.find({}, { projection: { createdBy: 0 } });
  return (await cursor.toArray()) as PublicTrain[];
};

const loadTrainsForActor = async (actor: TrainActor): Promise<Train[]> => {
  return trainCollection
    .find(trainOwnershipFilter(actor))
    .sort({ departureTime: 1 })
    .toArray();
};

const createTrain = async (
  input: CreateTrainInput,
  actorId: string
): Promise<CreateTrainResult> => {
  const existing = await trainCollection.findOne(
    { trainNumber: input.trainNumber },
    { projection: { _id: 1 } }
  );
  if (existing) {
    return { ok: false, reason: "TRAIN_NUMBER_EXISTS" };
  }

  const now = new Date();
  const train: Train = {
    _id: new ObjectId(),
    ...input,
    createdBy: new ObjectId(actorId),
    confirmedCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  await trainCollection.insertOne(train);
  return { ok: true, train };
};

const updateTrain = async (
  actor: TrainActor,
  trainId: ObjectId,
  input: CreateTrainInput
): Promise<UpdateTrainResult> => {
  const ownershipFilter = ownedTrainFilter(actor, trainId);

  // Resolve ownership before the duplicate check so non-owners cannot probe
  // whether another operator's train number exists.
  const existing = await trainCollection.findOne(ownershipFilter, {
    projection: { _id: 1 },
  });
  if (!existing) {
    return { ok: false, reason: "TRAIN_NOT_FOUND" };
  }

  const duplicate = await trainCollection.findOne(
    { trainNumber: input.trainNumber, _id: { $ne: trainId } },
    { projection: { _id: 1 } }
  );
  if (duplicate) {
    return { ok: false, reason: "TRAIN_NUMBER_EXISTS" };
  }

  const updated = await trainCollection.findOneAndUpdate(
    ownershipFilter,
    {
      // Only validated train details and updatedAt are writable. createdBy,
      // confirmedCount and createdAt stay server-owned.
      $set: {
        trainNumber: input.trainNumber,
        name: input.name,
        originStationId: input.originStationId,
        destinationStationId: input.destinationStationId,
        timezone: input.timezone,
        departureTime: input.departureTime,
        arrivalTime: input.arrivalTime,
        fare: input.fare,
        capacity: input.capacity,
        status: input.status,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    return { ok: false, reason: "TRAIN_NOT_FOUND" };
  }

  return { ok: true, train: updated };
};

const deleteTrain = async (
  actor: TrainActor,
  trainId: ObjectId
): Promise<DeleteTrainResult> => {
  const result = await trainCollection.deleteOne(
    ownedTrainFilter(actor, trainId)
  );
  if (result.deletedCount === 0) {
    return { ok: false, reason: "TRAIN_NOT_FOUND" };
  }
  return { ok: true };
};

export default {
  loadAllTrains,
  loadTrainsForActor,
  createTrain,
  updateTrain,
  deleteTrain,
};
