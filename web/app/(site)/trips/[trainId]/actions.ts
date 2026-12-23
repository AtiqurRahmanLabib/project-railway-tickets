"use server"

import { apiPost, type ApiFailure } from "@/lib/api"
import { getSessionUser } from "@/lib/session"

export type BookingPassengerInput = {
  fullName: string
  age: number
  gender?: string
  idNumber?: string
}

export type CreateBookingActionInput = {
  trainId: string
  serviceDate?: string
  fromStationId?: string
  toStationId?: string
  classCode?: string
  contact: {
    email: string
    phone: string
  }
  passengers: BookingPassengerInput[]
}

export type CreateBookingActionResult =
  | { ok: true; bookingId: string; status: string }
  | { ok: false; error: ApiFailure }

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function failure(
  status: number,
  code: string,
  detail: string
): CreateBookingActionResult {
  return { ok: false, error: { status, code, detail } }
}

/**
 * Server Action entry point for saving a draft booking. It requires a signed-in
 * user and forwards the payload (with the session cookie) to the Express API,
 * which remains the authoritative validation and authorization boundary.
 */
export async function createBookingAction(
  input: CreateBookingActionInput
): Promise<CreateBookingActionResult> {
  const actor = await getSessionUser()
  if (!actor) {
    return failure(401, "UNAUTHENTICATED", "Sign in to save your booking.")
  }

  const raw = input as unknown
  if (!isRecord(raw)) {
    return failure(400, "VALIDATION_FAILED", "Provide booking details before submitting.")
  }

  const trainId = typeof raw.trainId === "string" ? raw.trainId.trim() : ""
  if (!/^[a-f0-9]{24}$/i.test(trainId)) {
    return failure(400, "VALIDATION_FAILED", "Select a valid train before booking.")
  }

  const passengers = Array.isArray(raw.passengers)
    ? raw.passengers.filter(isRecord).map((passenger) => ({
        fullName: typeof passenger.fullName === "string" ? passenger.fullName.trim() : "",
        age: typeof passenger.age === "number" ? passenger.age : Number.NaN,
        ...(typeof passenger.gender === "string" && passenger.gender.trim()
          ? { gender: passenger.gender.trim() }
          : {}),
        ...(typeof passenger.idNumber === "string" && passenger.idNumber.trim()
          ? { idNumber: passenger.idNumber.trim() }
          : {}),
      }))
    : []

  if (passengers.length < 1 || passengers.length > 6) {
    return failure(400, "VALIDATION_FAILED", "Add between 1 and 6 passengers.")
  }

  const rawContact: unknown = raw.contact
  const contact = isRecord(rawContact) ? rawContact : {}
  const email = typeof contact.email === "string" ? contact.email.trim() : ""
  const phone = typeof contact.phone === "string" ? contact.phone.trim() : ""

  const serviceDate = typeof raw.serviceDate === "string" ? raw.serviceDate.trim() : ""
  const fromStationId =
    typeof raw.fromStationId === "string" ? raw.fromStationId.trim() : ""
  const toStationId = typeof raw.toStationId === "string" ? raw.toStationId.trim() : ""
  const classCode = typeof raw.classCode === "string" ? raw.classCode.trim() : ""

  const payload = {
    trainId,
    contact: {
      name: passengers[0]?.fullName,
      email,
      phone,
    },
    passengers,
    ...(serviceDate ? { serviceDate } : {}),
    ...(fromStationId ? { fromStationId } : {}),
    ...(toStationId ? { toStationId } : {}),
    ...(classCode ? { classCode } : {}),
  }

  const result = await apiPost<{ bookingId: string; status: string }>(
    "/api/v1/bookings",
    payload
  )
  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  return {
    ok: true,
    bookingId: String(result.data.bookingId),
    status: String(result.data.status),
  }
}
