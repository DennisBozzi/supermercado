import { useMutation, useQueryClient } from "@tanstack/react-query"

import { uploadAvatar } from "@/features/users/api"
import { userKeys } from "@/features/users/queryKeys"

export function useUploadAvatar() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
    onSuccess: (user) => qc.setQueryData(userKeys.me(), user),
  })
}
