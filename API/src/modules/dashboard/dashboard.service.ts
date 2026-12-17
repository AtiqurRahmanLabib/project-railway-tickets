import { ObjectId } from "mongodb"

import { db } from "../../config/db.ts"
import { auth } from "../../lib/auth.ts"
import { normalizeRole, ROLES, type Role } from "../../lib/roles.ts"
import { paymentCollection } from "../payments/payment.model.ts"
import { trainCollection } from "../trains/train.model.ts"
import trainService, { type TrainActor } from "../trains/train.service.ts"
import { userCollection } from "../users/user.model.ts"

// Booking, ticket and passenger collections are not implemented yet. Querying
// them returns empty results until the booking module exists, without
// inventing a schema or seed data here.
const bookingsCollection = db.collection("bookings")
const ticketsCollection = db.collection("tickets")

function toSafeUser(user: {
  _id: ObjectId
  name: string
  email: string
  role?: string
  emailVerified: boolean
  createdAt: Date
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  }
}

async function getOwnedBookingIds(userId: string) {
  const bookings = await bookingsCollection
    .find({ accountId: userId }, { projection: { _id: 1 } })
    .toArray()
  return bookings.map((booking) => String(booking._id))
}

const getSafeUser = async (userId: string) => {
  if (!ObjectId.isValid(userId)) {
    return null
  }
  const user = await userCollection.findOne({ _id: new ObjectId(userId) })
  return user ? toSafeUser(user) : null
}

const getMyBookings = async (userId: string) => {
  return bookingsCollection.find({ accountId: userId }).sort({ createdAt: -1 }).toArray()
}

const getMyTickets = async (userId: string) => {
  const bookingIds = await getOwnedBookingIds(userId)
  if (bookingIds.length === 0) {
    return []
  }
  return ticketsCollection.find({ bookingId: { $in: bookingIds } }).toArray()
}

const getMyPayments = async (userId: string) => {
  const bookingIds = await getOwnedBookingIds(userId)
  if (bookingIds.length === 0) {
    return []
  }
  return paymentCollection
    .find(
      { bookingId: { $in: bookingIds } },
      { projection: { providerTransactionId: 0, providerValidationId: 0 } },
    )
    .sort({ createdAt: -1 })
    .toArray()
}

const getAdminSummary = async () => {
  const [users, trains, bookings, payments, failedPayments, completedTotals, currencyDoc] =
    await Promise.all([
      userCollection.countDocuments(),
      trainCollection.countDocuments(),
      bookingsCollection.countDocuments(),
      paymentCollection.countDocuments(),
      paymentCollection.countDocuments({ status: "failed" }),
      paymentCollection
        .aggregate<{ _id: null; total: number }>([
          { $match: { status: "completed" } },
          { $group: { _id: null, total: { $sum: "$amount.amountMinor" } } },
        ])
        .toArray(),
      paymentCollection.findOne({}, { projection: { amount: 1 } }),
    ])

  return {
    users,
    trains,
    bookings,
    payments,
    failedPayments,
    completedPaymentsMinor: completedTotals[0]?.total ?? 0,
    currency: currencyDoc?.amount?.currency ?? "BDT",
    generatedAt: new Date().toISOString(),
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

type ListUsersQuery = {
  q?: string
  role?: Role
  page: number
  pageSize: number
}

const listUsers = async ({ q, role, page, pageSize }: ListUsersQuery) => {
  const filter: Record<string, unknown> = {}

  if (q) {
    filter.email = { $regex: escapeRegExp(q), $options: "i" }
  }
  if (role === "passenger") {
    // Missing or legacy role values are normalized to passenger in responses,
    // so the passenger filter must include them to stay consistent.
    filter.$or = [
      { role: "passenger" },
      { role: { $nin: ROLES } },
    ]
  } else if (role) {
    filter.role = role
  }

  const skip = (page - 1) * pageSize
  const projection = {
    name: 1,
    email: 1,
    role: 1,
    emailVerified: 1,
    createdAt: 1,
  }

  const [users, total] = await Promise.all([
    userCollection
      .find(filter, { projection })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(pageSize)
      .toArray(),
    userCollection.countDocuments(filter),
  ])

  return {
    items: users.map(toSafeUser),
    page,
    pageSize,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
  }
}

type UpdateUserRoleResult =
  | { ok: true; user: ReturnType<typeof toSafeUser> }
  | {
      ok: false
      reason: "SOD_VIOLATION" | "USER_NOT_FOUND" | "ROLE_UNCHANGED" | "LAST_ADMIN"
    }

const updateUserRole = async (
  actorId: string,
  targetUserId: string,
  role: Role
): Promise<UpdateUserRoleResult> => {
  if (!ObjectId.isValid(targetUserId)) {
    return { ok: false, reason: "USER_NOT_FOUND" }
  }

  const targetObjectId = new ObjectId(targetUserId)
  if (String(targetObjectId) === actorId) {
    return { ok: false, reason: "SOD_VIOLATION" }
  }

  const target = await userCollection.findOne({ _id: targetObjectId })
  if (!target) {
    return { ok: false, reason: "USER_NOT_FOUND" }
  }

  const currentRole = normalizeRole(target.role)
  if (currentRole === role) {
    return { ok: false, reason: "ROLE_UNCHANGED" }
  }

  if (currentRole === "admin" && role !== "admin") {
    const otherAdmins = await userCollection.countDocuments({
      _id: { $ne: targetObjectId },
      role: "admin",
    })
    if (otherAdmins === 0) {
      return { ok: false, reason: "LAST_ADMIN" }
    }
  }

  const updated = await userCollection.findOneAndUpdate(
    { _id: targetObjectId },
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after" }
  )
  if (!updated) {
    return { ok: false, reason: "USER_NOT_FOUND" }
  }

  // Revoke the affected user's sessions after a successful role change. The
  // API still re-reads the role on every request, so this is defence in depth.
  try {
    const authContext = await auth.$context
    await authContext.internalAdapter.deleteUserSessions(targetUserId)
  } catch (error) {
    console.error("Failed to revoke sessions after user role change", error)
  }

  return { ok: true, user: toSafeUser(updated) }
}

const listTrains = async () => {
  return trainCollection.find({}).sort({ departureTime: 1 }).toArray()
}

const listTrainsForActor = async (actor: TrainActor) => {
  return trainService.loadTrainsForActor(actor)
}

const listBookings = async () => {
  return bookingsCollection.find({}).sort({ createdAt: -1 }).toArray()
}

const listPayments = async () => {
  return paymentCollection
    .find({}, { projection: { providerTransactionId: 0, providerValidationId: 0 } })
    .sort({ createdAt: -1 })
    .toArray()
}

const getOperatorSummary = async () => {
  const [trains, scheduledTrains, bookings] = await Promise.all([
    trainCollection.countDocuments(),
    trainCollection.countDocuments({ status: "scheduled" }),
    bookingsCollection.countDocuments(),
  ])

  return {
    trains,
    scheduledTrains,
    bookings,
    passengers: null,
    generatedAt: new Date().toISOString(),
  }
}

const listSchedules = async () => {
  return trainCollection
    .find(
      {},
      {
        projection: {
          trainNumber: 1,
          name: 1,
          originStationId: 1,
          destinationStationId: 1,
          timezone: 1,
          departureTime: 1,
          arrivalTime: 1,
          status: 1,
        },
      },
    )
    .sort({ departureTime: 1 })
    .toArray()
}

const listOperationPassengers = async () => {
  // Passenger operations are derived from bookings; no booking module yet.
  return []
}

export default {
  getSafeUser,
  getMyBookings,
  getMyTickets,
  getMyPayments,
  getAdminSummary,
  listUsers,
  updateUserRole,
  listTrains,
  listTrainsForActor,
  listBookings,
  listPayments,
  getOperatorSummary,
  listSchedules,
  listOperationPassengers,
}
