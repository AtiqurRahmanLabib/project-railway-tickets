import type { NextFunction, Request, Response } from "express"
import { ObjectId } from "mongodb"

import { auth } from "../lib/auth.ts"
import { sendProblem } from "../lib/problem.ts"
import { normalizeRole, type Role } from "../lib/roles.ts"
import { userCollection } from "../modules/users/user.model.ts"

export type AuthenticatedUser = {
  id: string
  name: string
  email: string
  role: Role
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    // Forward only credential headers. Forwarding Host/Origin from the API
    // request (localhost:4000) would not match the web origin the session
    // cookie was issued for.
    const headers = new Headers()
    const cookie = req.headers.cookie
    if (cookie) {
      headers.set("cookie", cookie)
    }
    const authorization = req.headers.authorization
    if (authorization) {
      headers.set("authorization", authorization)
    }

    const session = await auth.api.getSession({ headers })
    if (!session?.user) {
      return sendProblem(req, res, {
        status: 401,
        code: "UNAUTHENTICATED",
        title: "Authentication required",
        detail: "Sign in to continue.",
      })
    }

    // The role is always resolved from the database, never from the request.
    // Better Auth's MongoDB adapter stores user ids as BSON ObjectIds.
    const user = ObjectId.isValid(session.user.id)
      ? await userCollection.findOne({ _id: new ObjectId(session.user.id) })
      : null
    if (!user) {
      return sendProblem(req, res, {
        status: 401,
        code: "UNAUTHENTICATED",
        title: "Authentication required",
        detail: "Sign in to continue.",
      })
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
    }
    return next()
  } catch {
    console.error("Authentication check failed")
    return sendProblem(req, res, {
      status: 500,
      code: "INTERNAL_ERROR",
      title: "Internal server error",
      detail: "We could not verify your session right now. Please try again.",
      retryable: true,
    })
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendProblem(req, res, {
        status: 401,
        code: "UNAUTHENTICATED",
        title: "Authentication required",
        detail: "Sign in to continue.",
      })
    }

    if (!roles.includes(req.user.role)) {
      return sendProblem(req, res, {
        status: 403,
        code: "INSUFFICIENT_ROLE",
        title: "Forbidden",
        detail: "Your role does not permit this action.",
      })
    }

    return next()
  }
}
