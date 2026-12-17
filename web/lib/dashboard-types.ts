import type { Role } from "@/lib/roles"

export type Profile = {
  id: string
  name: string
  email: string
  role: Role
  emailVerified: boolean
  createdAt: string
}

export type UserRow = Profile

export type UserPage = {
  items: UserRow[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type TrainRow = {
  _id: string
  createdBy?: string
  trainNumber: string
  name: string
  originStationId: string
  destinationStationId: string
  timezone: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: string }
  capacity: number
  confirmedCount: number
  status: string
}

export type ScheduleRow = Pick<
  TrainRow,
  | "_id"
  | "trainNumber"
  | "name"
  | "originStationId"
  | "destinationStationId"
  | "timezone"
  | "departureTime"
  | "arrivalTime"
  | "status"
>

export type PaymentRow = {
  _id: string
  bookingId: string
  provider: string
  status: string
  amount: { amountMinor: number; currency: string }
  receivedAt: string | null
  createdAt: string
  updatedAt: string
}

export type BookingRow = {
  _id: string
  status?: string
  createdAt?: string
  [key: string]: unknown
}

export type AdminSummary = {
  users: number
  trains: number
  bookings: number
  payments: number
  failedPayments: number
  completedPaymentsMinor: number
  currency: string
  generatedAt: string
}

export type OperatorSummary = {
  trains: number
  scheduledTrains: number
  bookings: number
  passengers: number | null
  generatedAt: string
}
