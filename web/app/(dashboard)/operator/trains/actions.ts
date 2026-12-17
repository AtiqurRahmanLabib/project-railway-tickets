"use server"

import { revalidatePath } from "next/cache"

import { apiDelete, apiPatch, apiPost, type ApiFailure } from "@/lib/api"
import type { TrainRow } from "@/lib/dashboard-types"
import { getSessionUser } from "@/lib/session"

export type CreateTrainPayload = {
  trainNumber: string
  name: string
  originStationId: string
  destinationStationId: string
  timezone: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: string }
  capacity: number
  status: "scheduled" | "cancelled" | "completed"
}

export type UpdateTrainPayload = CreateTrainPayload

export type CreateTrainResult =
  | { ok: true; train: TrainRow }
  | { ok: false; error: ApiFailure }

export type UpdateTrainResult =
  | { ok: true; train: TrainRow }
  | { ok: false; error: ApiFailure }

export type DeleteTrainResult =
  | { ok: true }
  | { ok: false; error: ApiFailure }

function failure(status: number, code: string, detail: string) {
  return { ok: false as const, error: { status, code, detail } }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function toTrainPayload(input: CreateTrainPayload) {
  return {
    trainNumber: input.trainNumber,
    name: input.name,
    originStationId: input.originStationId,
    destinationStationId: input.destinationStationId,
    timezone: input.timezone,
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    fare: {
      amountMinor: input.fare?.amountMinor,
      currency: input.fare?.currency,
    },
    capacity: input.capacity,
    status: input.status,
  }
}

function revalidateTrainViews() {
  revalidatePath("/operator/trains")
  revalidatePath("/operator")
  revalidatePath("/admin/trains")
}

async function authorizeTrainManager(): Promise<ApiFailure | null> {
  const actor = await getSessionUser()
  if (!actor) {
    return { status: 401, code: "UNAUTHENTICATED", detail: "Sign in to continue." }
  }
  if (actor.role !== "operator" && actor.role !== "admin") {
    return {
      status: 403,
      code: "INSUFFICIENT_ROLE",
      detail: "Your role does not permit this action.",
    }
  }
  return null
}

function trainPath(trainId: unknown): string | null {
  const id = typeof trainId === "string" ? trainId.trim() : ""
  return id ? `/api/v1/operator/trains/${encodeURIComponent(id)}` : null
}

/**
 * Server Action entry point for adding a train. It independently verifies the
 * caller's session and role before forwarding to the Express API, which remains
 * the authoritative authorization and validation boundary.
 */
export async function createTrain(input: CreateTrainPayload): Promise<CreateTrainResult> {
  const authError = await authorizeTrainManager()
  if (authError) return { ok: false, error: authError }

  if (!isRecord(input)) {
    return failure(400, "VALIDATION_FAILED", "Provide train details before submitting.")
  }

  const result = await apiPost<TrainRow>("/api/v1/operator/trains", toTrainPayload(input))
  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  revalidateTrainViews()
  return { ok: true, train: result.data }
}

/**
 * Server Action entry point for editing a train. Ownership is enforced by the
 * Express API from the session user; no client-supplied owner field is sent.
 */
export async function updateTrain(
  trainId: string,
  input: UpdateTrainPayload
): Promise<UpdateTrainResult> {
  const authError = await authorizeTrainManager()
  if (authError) return { ok: false, error: authError }

  const path = trainPath(trainId)
  if (!path) {
    return failure(400, "VALIDATION_FAILED", "Provide a valid train id.")
  }
  if (!isRecord(input)) {
    return failure(400, "VALIDATION_FAILED", "Provide train details before submitting.")
  }

  const result = await apiPatch<TrainRow>(path, toTrainPayload(input))
  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  revalidateTrainViews()
  return { ok: true, train: result.data }
}

/**
 * Server Action entry point for deleting a train. Ownership is enforced by the
 * Express API from the session user.
 */
export async function deleteTrain(trainId: string): Promise<DeleteTrainResult> {
  const authError = await authorizeTrainManager()
  if (authError) return { ok: false, error: authError }

  const path = trainPath(trainId)
  if (!path) {
    return failure(400, "VALIDATION_FAILED", "Provide a valid train id.")
  }

  const result = await apiDelete(path)
  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  revalidateTrainViews()
  return { ok: true }
}
