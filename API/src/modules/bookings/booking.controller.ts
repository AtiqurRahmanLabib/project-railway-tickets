import type { Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import bookingService from "./booking.service.ts";
import { validateCreateBookingInput } from "./booking.validation.ts";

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
  return res.status(201).json({ data: { ...result.booking, bookingId } });
};

export default { createBooking };
