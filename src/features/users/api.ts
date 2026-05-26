import { apiClient } from "@/lib/api/client"
import type { UserResponse, DocumentType } from "@/features/auth/types"

export function getMe(signal?: AbortSignal) {
  return apiClient.get<UserResponse>("/users/me", { signal })
}

export type UpdateProfilePayload = {
  name?: string | null
  /** YYYY-MM-DD or null. */
  birthDate?: string | null
  photoUrl?: string | null
}

export function updateProfile(payload: UpdateProfilePayload, signal?: AbortSignal) {
  return apiClient.patch<UserResponse>("/users/me", payload, { signal })
}

export type SetDocumentPayload = {
  document: string
  documentType: DocumentType
}

export function setDocument(payload: SetDocumentPayload, signal?: AbortSignal) {
  return apiClient.put<UserResponse>("/users/me/document", payload, { signal })
}

export function uploadAvatar(file: File, signal?: AbortSignal) {
  const form = new FormData()
  form.append("file", file)
  return apiClient.put<UserResponse>("/users/me/photo", form, { signal })
}
