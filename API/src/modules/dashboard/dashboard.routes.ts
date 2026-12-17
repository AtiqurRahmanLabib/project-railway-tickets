import { Router } from "express"

import { requireAuth, requireRole } from "../../middleware/auth.ts"
import trainController from "../trains/train.controller.ts"
import dashboardController from "./dashboard.controller.ts"

export const meRouter = Router()
meRouter.use(requireAuth)
meRouter.get("/", dashboardController.getMe)
meRouter.get("/profile", dashboardController.getMe)
meRouter.get("/bookings", dashboardController.getMyBookings)
meRouter.get("/tickets", dashboardController.getMyTickets)
meRouter.get("/payments", dashboardController.getMyPayments)

export const adminRouter = Router()
adminRouter.use(requireAuth, requireRole("admin"))
adminRouter.get("/summary", dashboardController.getAdminSummary)
adminRouter.get("/users", dashboardController.getAdminUsers)
adminRouter.patch("/users/:userId/role", dashboardController.updateAdminUserRole)
adminRouter.get("/trains", dashboardController.getAdminTrains)
adminRouter.get("/bookings", dashboardController.getAdminBookings)
adminRouter.get("/payments", dashboardController.getAdminPayments)

export const operatorRouter = Router()
operatorRouter.use(requireAuth, requireRole("operator", "admin"))
operatorRouter.get("/summary", dashboardController.getOperatorSummary)
operatorRouter.get("/trains", dashboardController.getOperatorTrains)
operatorRouter.post("/trains", trainController.createTrain)
operatorRouter.patch("/trains/:trainId", trainController.updateTrain)
operatorRouter.delete("/trains/:trainId", trainController.deleteTrain)
operatorRouter.get("/schedules", dashboardController.getOperatorSchedules)
operatorRouter.get("/bookings", dashboardController.getOperatorBookings)
operatorRouter.get("/passengers", dashboardController.getOperatorPassengers)
