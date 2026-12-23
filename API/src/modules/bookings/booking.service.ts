import { ObjectId } from "mongodb";

import { bookingCollection, type Booking } from "./booking.model.ts";
import type { CreateBookingInput } from "./booking.validation.ts";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "BOOKING_CREATE_FAILED" };

/**
 * Persists a new booking with server-owned status `unpaid`. Payment, seat
 * allocation and confirmation are handled by separate, later steps.
 */
const createBooking = async (
  input: CreateBookingInput,
  accountId: string
): Promise<CreateBookingResult> => {
  const now = new Date();

  const booking: Booking = {
    _id: new ObjectId(),
    accountId,
    trainId: new ObjectId(input.trainId),
    status: "unpaid",
    contact: input.contact,
    passengers: input.passengers,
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

export default {
  createBooking,
};
