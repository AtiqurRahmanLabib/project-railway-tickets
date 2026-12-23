import { ObjectId } from "mongodb";
import type { Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import bookingService from "./booking.service.ts";
import { validateCreateBookingInput } from "./booking.validation.ts";
import type { Booking } from "./booking.model.ts";

/**
 * Returns the public booking projection. Server-owned and sensitive fields
 * (`_id`, `accountId`, passenger `idHash`) are never exposed.
 */
function toBookingResponse(booking: Booking) {
  return {
    bookingId: String(booking._id),
    trainId: String(booking.trainId),
    ...(booking.serviceDate !== undefined ? { serviceDate: booking.serviceDate } : {}),
    ...(booking.fromStationId !== undefined ? { fromStationId: booking.fromStationId } : {}),
    ...(booking.toStationId !== undefined ? { toStationId: booking.toStationId } : {}),
    ...(booking.classCode !== undefined ? { classCode: booking.classCode } : {}),
    status: booking.status,
    contact: booking.contact,
    passengers: booking.passengers.map(({ idHash: _idHash, ...passenger }) => passenger),
    ...(booking.train !== undefined ? { train: booking.train } : {}),
    ...(booking.total !== undefined ? { total: booking.total } : {}),
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

function parseBookingIdParam(value: unknown): ObjectId | null {
  if (typeof value !== "string" || !/^[a-f0-9]{24}$/i.test(value)) {
    return null;
  }
  return new ObjectId(value);
}

function sendBookingNotFound(req: Request, res: Response) {
  return sendProblem(req, res, {
    status: 404,
    code: "BOOKING_NOT_FOUND",
    title: "Booking not found",
    detail: "No booking matches that id.",
  });
}

const createBooking = async (req: Request, res: Response) => {
  const parsed = validateCreateBookingInput(req.body);
  if (!parsed.ok) {
    return sendProblem(req, res, {
      status: 400,
      code: "VALIDATION_FAILED",
      title: "Validation failed",
      detail: parsed.detail,
    });
  }

  const result = await bookingService.createBooking(parsed.value, req.user!.id);
  if (!result.ok) {
    if (result.reason === "TRAIN_NOT_FOUND") {
      return sendProblem(req, res, {
        status: 404,
        code: "TRAIN_NOT_FOUND",
        title: "Train not found",
        detail: "No train matches that id.",
      });
    }
    return sendProblem(req, res, {
      status: 500,
      code: "BOOKING_CREATE_FAILED",
      title: "Could not create booking",
      detail: "We could not save your booking right now. Please try again.",
      retryable: true,
    });
  }

  const bookingId = String(result.booking._id);
  res.location(`/api/v1/bookings/${bookingId}`);
  return res.status(201).json({ data: toBookingResponse(result.booking) });
};

const getBooking = async (req: Request, res: Response) => {
  const bookingId = parseBookingIdParam(req.params.bookingId);
  if (!bookingId) {
    return sendBookingNotFound(req, res);
  }

  const result = await bookingService.getBooking(bookingId, req.user!.id);
  if (!result.ok) {
    return sendBookingNotFound(req, res);
  }

  return res.json({ data: toBookingResponse(result.booking) });
};

export default { createBooking, getBooking };
