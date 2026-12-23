import { Router } from "express";
import { trainRouter } from "../trains/train.routes.ts";
import { availabilityRouter } from "../availability/availability.route.ts";
import { paymentRouter } from "../payments/payment.route.ts";
import { bookingRouter } from "../bookings/booking.routes.ts";
import { adminRouter, meRouter, operatorRouter } from "../dashboard/dashboard.routes.ts";

const router = Router();
router.use("/trains", trainRouter);
router.use("/availability", availabilityRouter);
router.use("/payments", paymentRouter);
router.use("/bookings", bookingRouter);
router.use("/me", meRouter);
router.use("/admin", adminRouter);
router.use("/operator", operatorRouter);

export default router;
