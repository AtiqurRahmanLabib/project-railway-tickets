import { randomUUID } from "node:crypto"
import type { Request, Response } from "express"

type ProblemOptions = {
  status: number
  code: string
  title: string
  detail: string
  retryable?: boolean
}

/**
 * Writes the approved problem-details envelope (docs/API_ERROR_FORMAT.md).
 * Internal error details are never included in the response body.
 */
export function sendProblem(req: Request, res: Response, options: ProblemOptions) {
  const correlationId = `req_${randomUUID().replaceAll("-", "").slice(0, 20)}`
  const type = `urn:railway:error:${options.code.toLowerCase().replaceAll("_", "-")}`
  const instance = req.originalUrl.split("?")[0] || req.path

  res.setHeader("X-Correlation-Id", correlationId)
  res.setHeader("Content-Type", "application/problem+json; charset=utf-8")
  if (options.status === 401) {
    res.setHeader("WWW-Authenticate", 'Session realm="api"')
  }

  return res.status(options.status).json({
    type,
    title: options.title,
    status: options.status,
    detail: options.detail,
    instance,
    code: options.code,
    correlationId,
    retryable: options.retryable ?? false,
  })
}
