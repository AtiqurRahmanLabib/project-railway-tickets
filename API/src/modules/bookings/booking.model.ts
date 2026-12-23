import type { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";

export type BookingStatus = "unpaid";

export interface BookingPassenger {
  fullName: string;
  age: number;
  gender?: string;
  idType?: string;
  idLast4?: string;
  idHash?: string;
}

/**
 * Public train details snapshotted when the booking is created. Keeping a
 * snapshot keeps the review/payment page stable even if the train is later
 * edited or removed.
 */
export interface BookingTrainSnapshot {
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
}

export interface BookingTotal {
  amountMinor: number;
  currency: string;
}

export interface Booking {
  _id: ObjectId;

  accountId: string;
  trainId: ObjectId;

  serviceDate?: string; // "YYYY-MM-DD"
  fromStationId?: string;
  toStationId?: string;
  classCode?: string;

  status: BookingStatus;

  contact: {
    name: string;
    email: string;
    phone: string;
  };

  passengers: BookingPassenger[];

  // Server-derived at booking creation; absent on older booking documents.
  train?: BookingTrainSnapshot;
  total?: BookingTotal;

  createdAt: Date;
  updatedAt: Date;
}

export const bookingCollection = db.collection<Booking>("bookings");
