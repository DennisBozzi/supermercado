export type ApiErrorShape = {
  code: string
  message: string
  status: number
  /** Raw RFC 7807 ProblemDetails from the backend, when available. */
  raw?: unknown
}

export class ApiError extends Error implements ApiErrorShape {
  code: string
  status: number
  raw?: unknown

  constructor(init: ApiErrorShape) {
    super(init.message)
    this.name = "ApiError"
    this.code = init.code
    this.status = init.status
    this.raw = init.raw
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError
}
