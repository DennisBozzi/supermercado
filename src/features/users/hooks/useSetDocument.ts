import { useMutation, useQueryClient } from "@tanstack/react-query"

import { setDocument, type SetDocumentPayload } from "@/features/users/api"
import { userKeys } from "@/features/users/queryKeys"

export function useSetDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: SetDocumentPayload) => setDocument(payload),
    onSuccess: (user) => qc.setQueryData(userKeys.me(), user),
  })
}
