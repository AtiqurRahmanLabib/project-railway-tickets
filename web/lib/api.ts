import { headers } from "next/headers"

const API_BASE_URL = (process.env.API_BASE_URL ?? "http://localhost:4000").replace(/\/+$/, "")

export type ApiFailure = {
  status: number
  code: string
  detail: string
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiFailure }

async function apiRequest<T>(
  path: string,
  options?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
): Promise<ApiResult<T>> {
  const cookie = (await headers()).get("cookie")
  const hasBody = options?.body !== undefined

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options?.method ?? "GET",
      headers: {
        ...(cookie ? { cookie } : {}),
        ...(hasBody ? { "content-type": "application/json" } : {}),
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    })

    if (response.status === 204) {
      return { ok: true, data: undefined as T }
    }

    const payload = (await response.json().catch(() => null)) as
      | { data?: T }
      | { code?: string; detail?: string; title?: string }
      | null

    if (!response.ok) {
      const problem = payload as { code?: string; detail?: string; title?: string } | null
      return {
        ok: false,
        error: {
          status: response.status,
          code: problem?.code ?? "REQUEST_FAILED",
          detail: problem?.detail ?? problem?.title ?? "The API could not complete this request.",
        },
      }
    }

    return { ok: true, data: (payload as { data: T } | null)?.data as T }
  } catch {
    return {
      ok: false,
      error: {
        status: 0,
        code: "API_UNAVAILABLE",
        detail: "The dashboard service is unreachable right now. Please try again.",
      },
    }
  }
}

/**
 * Server-only API client for dashboard Server Components and Server Actions.
 * It forwards the visitor's session cookie to the Express API, which enforces
 * authorization. The web tier never queries dashboard data directly from
 * MongoDB.
 */
export async function apiGet<T>(path: string): Promise<ApiResult<T>> {
  return apiRequest<T>(path)
}

export async function apiPost<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { method: "POST", body })
}

export async function apiPatch<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  return apiRequest<T>(path, { method: "PATCH", body })
}

export async function apiDelete(path: string): Promise<ApiResult<void>> {
  return apiRequest<void>(path, { method: "DELETE" })
}
