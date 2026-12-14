import { Router } from "express";
import { trainRouter } from "../trains/train.routes.ts";
import { availabilityRouter } from "../availability/availability.route.ts";
import { paymentRouter } from "../payments/payment.route.ts";

const router = Router();
router.use('/trains', trainRouter);
router.use('/availability', availabilityRouter);
router.use('/payments', paymentRouter);

export default router;
