import { useMutation, useQueryClient } from "@tanstack/react-query"

import { updateProfile, type UpdateProfilePayload } from "@/features/users/api"
import { userKeys } from "@/features/users/queryKeys"

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
    onSuccess: (user) => qc.setQueryData(userKeys.me(), user),
  })
}
