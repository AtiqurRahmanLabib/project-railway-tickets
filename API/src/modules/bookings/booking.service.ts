import { ObjectId } from "mongodb";

import { trainCollection } from "../trains/train.model.ts";
import {
  bookingCollection,
  type Booking,
  type BookingTrainSnapshot,
} from "./booking.model.ts";
import type { CreateBookingInput } from "./booking.validation.ts";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "TRAIN_NOT_FOUND" | "BOOKING_CREATE_FAILED" };

export type GetBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "BOOKING_NOT_FOUND" };

/**
 * Persists a new booking with server-owned status `unpaid`. Payment, seat
 * allocation and confirmation are handled by separate, later steps.
 */
const createBooking = async (
  input: CreateBookingInput,
  accountId: string
): Promise<CreateBookingResult> => {
  const trainId = new ObjectId(input.trainId);
  const train = await trainCollection.findOne({ _id: trainId });
  if (!train) {
    return { ok: false, reason: "TRAIN_NOT_FOUND" };
  }

  const now = new Date();

  const trainSnapshot: BookingTrainSnapshot = {
    trainNumber: train.trainNumber,
    name: train.name,
    originStationId: train.originStationId,
    destinationStationId: train.destinationStationId,
    timezone: train.timezone,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    fare: {
      amountMinor: train.fare.amountMinor,
      currency: train.fare.currency,
    },
  };

  const booking: Booking = {
    _id: new ObjectId(),
    accountId,
    trainId,
    status: "unpaid",
    contact: input.contact,
    passengers: input.passengers,
    train: trainSnapshot,
    total: {
      amountMinor: train.fare.amountMinor * input.passengers.length,
      currency: train.fare.currency,
    },
    createdAt: now,
    updatedAt: now,
  };

  if (input.serviceDate !== undefined) {
    booking.serviceDate = input.serviceDate;
  }
  if (input.fromStationId !== undefined) {
    booking.fromStationId = input.fromStationId;
  }
  if (input.toStationId !== undefined) {
    booking.toStationId = input.toStationId;
  }
  if (input.classCode !== undefined) {
    booking.classCode = input.classCode;
  }

  await bookingCollection.insertOne(booking);
  return { ok: true, booking };
};

/**
 * Loads a single booking only when it belongs to the requesting account.
 * Unknown ids and other accounts' bookings both return not found so callers
 * cannot enumerate bookings.
 */
const getBooking = async (
  bookingId: ObjectId,
  accountId: string
): Promise<GetBookingResult> => {
  const booking = await bookingCollection.findOne({ _id: bookingId, accountId });
  if (!booking) {
    return { ok: false, reason: "BOOKING_NOT_FOUND" };
  }
  return { ok: true, booking };
};

export default {
  createBooking,
  getBooking,
};
