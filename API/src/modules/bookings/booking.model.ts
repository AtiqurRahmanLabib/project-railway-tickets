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

  createdAt: Date;
  updatedAt: Date;
}

export const bookingCollection = db.collection<Booking>("bookings");
