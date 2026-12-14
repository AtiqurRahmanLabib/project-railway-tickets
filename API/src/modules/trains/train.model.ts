import { db } from "../../config/db.ts";

export interface Train {
_id: string;

trainNumber: string;
name: string;

  // Train route
originStationId: string;
destinationStationId: string;

  // Schedule
timezone: string; // IANA timezone, e.g. Asia/Dhaka
departureTime: string; // ISO 8601 datetime
arrivalTime: string;   // ISO 8601 datetime

  // Pricing
fare: {
amountMinor: number;
currency: string; // ISO 4217, e.g. BDT
};

  // Capacity
capacity: number;
confirmedCount: number;

  // Status
status: "scheduled" | "cancelled" | "completed";

createdAt: string;
updatedAt: string;
}


export const trainCollection = db.collection<Train>('trains');