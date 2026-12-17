import type { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";
import type { TrainStatus } from "./train.constants.ts";

export interface Train {
  _id: ObjectId;

  trainNumber: string;
  name: string;
  createdBy: ObjectId;

  // Train route
  originStationId: string;
  destinationStationId: string;

  // Schedule
  timezone: string; // IANA timezone, e.g. Asia/Dhaka
  departureTime: string; // ISO 8601 datetime
  arrivalTime: string; // ISO 8601 datetime

  // Pricing
  fare: {
    amountMinor: number;
    currency: string; // ISO 4217, e.g. BDT
  };

  // Capacity
  capacity: number;
  confirmedCount: number;

  // Status
  status: TrainStatus;

  createdAt: Date;
  updatedAt: Date;
}

export const trainCollection = db.collection<Train>("trains");
