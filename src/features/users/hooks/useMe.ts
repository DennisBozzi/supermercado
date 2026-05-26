import { useQuery } from "@tanstack/react-query"

import { getMe } from "@/features/users/api"
import { userKeys } from "@/features/users/queryKeys"

export function useMe() {
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: ({ signal }) => getMe(signal),
  })
}
