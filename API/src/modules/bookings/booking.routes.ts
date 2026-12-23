import { Router } from "express";
import { requireAuth } from "../../middleware/auth.ts";
import bookingController from "./booking.controller.ts";

export const bookingRouter = Router();

// Creates a draft booking with server-owned status `unpaid`. Authentication is
// required; the booking is owned by the authenticated account.
bookingRouter.post("/", requireAuth, bookingController.createBooking);

// Returns a single booking to its owner for the payment review page.
bookingRouter.get("/:bookingId", requireAuth, bookingController.getBooking);
