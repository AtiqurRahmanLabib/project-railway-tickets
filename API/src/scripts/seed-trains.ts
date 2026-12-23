import { ObjectId } from "mongodb";

import { db } from "../config/db.ts";
import { trainCollection } from "../modules/trains/train.model.ts";
import { userCollection } from "../modules/users/user.model.ts";

const SEED_TRAINS = [
  {
    trainNumber: "IC701",
    name: "Intercity Express",
    originStationId: "Dhaka",
    destinationStationId: "Chittagong",
    timezone: "Asia/Dhaka",
    departureTime: "2027-01-10T07:00:00+06:00",
    arrivalTime: "2027-01-10T13:30:00+06:00",
    fare: { amountMinor: 85000, currency: "BDT" },
    capacity: 400,
    status: "scheduled" as const,
  },
  {
    trainNumber: "IC702",
    name: "Intercity Express",
    originStationId: "Chittagong",
    destinationStationId: "Dhaka",
    timezone: "Asia/Dhaka",
    departureTime: "2027-01-10T15:00:00+06:00",
    arrivalTime: "2027-01-10T21:30:00+06:00",
    fare: { amountMinor: 85000, currency: "BDT" },
    capacity: 400,
    status: "scheduled" as const,
  },
  {
    trainNumber: "S711",
    name: "Suborna Express",
    originStationId: "Dhaka",
    destinationStationId: "Chittagong",
    timezone: "Asia/Dhaka",
    departureTime: "2027-01-11T06:30:00+06:00",
    arrivalTime: "2027-01-11T12:45:00+06:00",
    fare: { amountMinor: 72000, currency: "BDT" },
    capacity: 360,
    status: "scheduled" as const,
  },
  {
    trainNumber: "M724",
    name: "Mohanagar Express",
    originStationId: "Dhaka",
    destinationStationId: "Chittagong",
    timezone: "Asia/Dhaka",
    departureTime: "2027-01-12T21:00:00+06:00",
    arrivalTime: "2027-01-13T04:15:00+06:00",
    fare: { amountMinor: 92000, currency: "BDT" },
    capacity: 420,
    status: "scheduled" as const,
  },
];

async function getOperatorUserId(): Promise<ObjectId> {
  const operator = await userCollection.findOne({ role: "operator" });
  if (operator) {
    return operator._id;
  }

  const firstUser = await userCollection.findOne({});
  if (firstUser) {
    return firstUser._id;
  }

  const created = await userCollection.insertOne({
    name: "Seed Operator",
    email: "seed-operator@example.com",
    role: "operator",
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return created.insertedId;
}

async function main() {
  const createdBy = await getOperatorUserId();
  console.log("Using createdBy:", createdBy.toHexString());

  let inserted = 0;
  let skipped = 0;

  for (const seed of SEED_TRAINS) {
    const exists = await trainCollection.findOne({ trainNumber: seed.trainNumber });
    if (exists) {
      console.log(`Skip ${seed.trainNumber} (already exists)`);
      skipped++;
      continue;
    }

    const now = new Date();
    await trainCollection.insertOne({
      _id: new ObjectId(),
      ...seed,
      createdBy,
      confirmedCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Insert ${seed.trainNumber}`);
    inserted++;
  }

  const total = await trainCollection.countDocuments({});
  console.log(`Done: inserted=${inserted}, skipped=${skipped}, total trains=${total}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
