import { env } from "@/lib/env"
import { ApiError } from "@/lib/api/errors"
import { getCurrentIdToken } from "@/lib/firebase/auth"

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

type RequestOptions = {
  signal?: AbortSignal
  /** Set to false to skip the Authorization header. Defaults to true. */
  auth?: boolean
  headers?: Record<string, string>
}

type Body = unknown

async function buildHeaders(
  opts: RequestOptions,
  isFormData: boolean,
  forceRefresh: boolean,
): Promise<Headers> {
  const headers = new Headers({ Accept: "application/json", ...(opts.headers ?? {}) })
  if (!isFormData) headers.set("Content-Type", "application/json")
  if (opts.auth !== false) {
    const token = await getCurrentIdToken(forceRefresh)
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }
  return headers
}

async function parseError(response: Response): Promise<ApiError> {
  let raw: unknown
  try {
    raw = await response.json()
  } catch {
    /* ignore */
  }
  const detail = (raw ?? {}) as Record<string, unknown>
  const code = typeof detail.title === "string" ? detail.title : `http_${response.status}`
  const message = typeof detail.detail === "string" ? detail.detail : response.statusText
  return new ApiError({ code, message, status: response.status, raw })
}

async function rawRequest<T>(
  method: Method,
  path: string,
  body: Body,
  opts: RequestOptions,
  forceRefresh: boolean,
): Promise<T> {
  const isFormData = body instanceof FormData
  const url = `${env.apiBaseUrl.replace(/\/$/, "")}${path}`
  const headers = await buildHeaders(opts, isFormData, forceRefresh)
  const response = await fetch(url, {
    method,
    headers,
    signal: opts.signal,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })

  if (response.status === 204) return undefined as T
  if (!response.ok) throw await parseError(response)

  const contentType = response.headers.get("content-type") ?? ""
  if (!contentType.includes("application/json")) return undefined as T
  return (await response.json()) as T
}

async function request<T>(
  method: Method,
  path: string,
  body: Body,
  opts: RequestOptions = {},
): Promise<T> {
  try {
    return await rawRequest<T>(method, path, body, opts, false)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && opts.auth !== false) {
      return await rawRequest<T>(method, path, body, opts, true)
    }
    throw err
  }
}

export const apiClient = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>("GET", path, undefined, opts),
  post: <T>(path: string, body?: Body, opts?: RequestOptions) =>
    request<T>("POST", path, body, opts),
  put: <T>(path: string, body?: Body, opts?: RequestOptions) =>
    request<T>("PUT", path, body, opts),
  patch: <T>(path: string, body?: Body, opts?: RequestOptions) =>
    request<T>("PATCH", path, body, opts),
  delete: <T>(path: string, opts?: RequestOptions) =>
    request<T>("DELETE", path, undefined, opts),
}
