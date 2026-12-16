import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.ts";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.get("/", requireAuth, requireRole("admin"), paymentController.getAllPayments);
