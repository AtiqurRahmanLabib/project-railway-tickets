import type { Request, Response } from "express"

import { sendProblem } from "../../lib/problem.ts"
import { isRole, ROLES, type Role } from "../../lib/roles.ts"
import dashboardService from "./dashboard.service.ts"

type ListUsersQuery = {
  q?: string
  role?: Role
  page: number
  pageSize: number
}

type ParsedListUsersQuery =
  | { ok: true; query: ListUsersQuery }
  | { ok: false; detail: string }

function readSingleParam(value: unknown): string | undefined | null {
  if (value === undefined) {
    return undefined
  }
  return typeof value === "string" ? value : null
}

function parseBoundedInteger(
  raw: string | undefined,
  fallback: number,
  max?: number
): number | null {
  if (raw === undefined) {
    return fallback
  }
  if (!/^[1-9]\d*$/.test(raw)) {
    return null
  }
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < 1 || (max !== undefined && value > max)) {
    return null
  }
  return value
}

function parseListUsersQuery(req: Request): ParsedListUsersQuery {
  const rawQ = readSingleParam(req.query.q)
  if (rawQ === null) {
    return { ok: false, detail: "Query parameter 'q' must be a single string." }
  }

  let q: string | undefined
  if (rawQ !== undefined) {
    const trimmed = rawQ.trim()
    if (trimmed.length > 100) {
      return { ok: false, detail: "Query parameter 'q' must be 100 characters or fewer." }
    }
    if (trimmed.length > 0) {
      q = trimmed
    }
  }

  const rawRole = readSingleParam(req.query.role)
  if (rawRole === null || (rawRole !== undefined && !isRole(rawRole))) {
    return {
      ok: false,
      detail: `Query parameter 'role' must be one of: ${ROLES.join(", ")}.`,
    }
  }

  const rawPage = readSingleParam(req.query.page)
  if (rawPage === null) {
    return { ok: false, detail: "Query parameter 'page' must be a single integer." }
  }
  const page = parseBoundedInteger(rawPage, 1)
  if (page === null) {
    return { ok: false, detail: "Query parameter 'page' must be an integer of at least 1." }
  }

  const rawPageSize = readSingleParam(req.query.pageSize)
  if (rawPageSize === null) {
    return { ok: false, detail: "Query parameter 'pageSize' must be a single integer." }
  }
  const pageSize = parseBoundedInteger(rawPageSize, 25, 200)
  if (pageSize === null) {
    return {
      ok: false,
      detail: "Query parameter 'pageSize' must be an integer between 1 and 200.",
    }
  }

  if (!Number.isSafeInteger((page - 1) * pageSize)) {
    return { ok: false, detail: "Query parameter 'page' is too large." }
  }

  return {
    ok: true,
    query: {
      q,
      role: rawRole,
      page,
      pageSize,
    },
  }
}

const getMe = async (req: Request, res: Response) => {
  const user = await dashboardService.getSafeUser(req.user!.id)
  res.json({ data: user })
}

const getMyBookings = async (req: Request, res: Response) => {
  const bookings = await dashboardService.getMyBookings(req.user!.id)
  res.json({ data: bookings })
}

const getMyTickets = async (req: Request, res: Response) => {
  const tickets = await dashboardService.getMyTickets(req.user!.id)
  res.json({ data: tickets })
}

const getMyPayments = async (req: Request, res: Response) => {
  const payments = await dashboardService.getMyPayments(req.user!.id)
  res.json({ data: payments })
}

const getAdminSummary = async (_req: Request, res: Response) => {
  const summary = await dashboardService.getAdminSummary()
  res.json({ data: summary })
}

const getAdminUsers = async (req: Request, res: Response) => {
  const parsed = parseListUsersQuery(req)
  if (!parsed.ok) {
    return sendProblem(req, res, {
      status: 400,
      code: "VALIDATION_FAILED",
      title: "Validation failed",
      detail: parsed.detail,
    })
  }

  const users = await dashboardService.listUsers(parsed.query)
  return res.json({ data: users })
}

const updateAdminUserRole = async (req: Request, res: Response) => {
  const body: unknown = req.body
  const role =
    body !== null && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).role
      : undefined

  if (!isRole(role)) {
    return sendProblem(req, res, {
      status: 400,
      code: "VALIDATION_FAILED",
      title: "Validation failed",
      detail: `Request body must include a role of: ${ROLES.join(", ")}.`,
    })
  }

  const targetUserId =
    typeof req.params.userId === "string" ? req.params.userId : ""

  const result = await dashboardService.updateUserRole(
    req.user!.id,
    targetUserId,
    role
  )

  if (!result.ok) {
    switch (result.reason) {
      case "SOD_VIOLATION":
        return sendProblem(req, res, {
          status: 403,
          code: "SOD_VIOLATION",
          title: "Action not allowed",
          detail: "You cannot change your own role.",
        })
      case "USER_NOT_FOUND":
        return sendProblem(req, res, {
          status: 404,
          code: "USER_NOT_FOUND",
          title: "User not found",
          detail: "No user matches that id.",
        })
      case "LAST_ADMIN":
        return sendProblem(req, res, {
          status: 409,
          code: "LAST_ADMIN",
          title: "Last administrator",
          detail: "The final administrator cannot be demoted.",
        })
      case "ROLE_UNCHANGED":
        return sendProblem(req, res, {
          status: 400,
          code: "VALIDATION_FAILED",
          title: "Validation failed",
          detail: "The user already has that role.",
        })
    }
  }

  return res.json({ data: result.user })
}

const getAdminTrains = async (_req: Request, res: Response) => {
  const trains = await dashboardService.listTrains()
  res.json({ data: trains })
}

const getAdminBookings = async (_req: Request, res: Response) => {
  const bookings = await dashboardService.listBookings()
  res.json({ data: bookings })
}

const getAdminPayments = async (_req: Request, res: Response) => {
  const payments = await dashboardService.listPayments()
  res.json({ data: payments })
}

const getOperatorSummary = async (_req: Request, res: Response) => {
  const summary = await dashboardService.getOperatorSummary()
  res.json({ data: summary })
}

const getOperatorTrains = async (req: Request, res: Response) => {
  const actor = req.user!;
  const trains = await dashboardService.listTrainsForActor({
    id: actor.id,
    role: actor.role,
  });
  res.json({ data: trains });
}

const getOperatorSchedules = async (_req: Request, res: Response) => {
  const schedules = await dashboardService.listSchedules()
  res.json({ data: schedules })
}

const getOperatorBookings = async (_req: Request, res: Response) => {
  const bookings = await dashboardService.listBookings()
  res.json({ data: bookings })
}

const getOperatorPassengers = async (_req: Request, res: Response) => {
  const passengers = await dashboardService.listOperationPassengers()
  res.json({ data: passengers })
}

export default {
  getMe,
  getMyBookings,
  getMyTickets,
  getMyPayments,
  getAdminSummary,
  getAdminUsers,
  updateAdminUserRole,
  getAdminTrains,
  getAdminBookings,
  getAdminPayments,
  getOperatorSummary,
  getOperatorTrains,
  getOperatorSchedules,
  getOperatorBookings,
  getOperatorPassengers,
}
