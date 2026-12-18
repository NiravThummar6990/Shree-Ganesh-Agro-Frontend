import { useQuery } from "@tanstack/react-query"

import { getCurrentUser } from "@/features/auth/auth.api"

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60_000,
    enabled,
  })
}

export function useIsAdmin() {
  const { data } = useCurrentUser()
  return data?.user?.Role === "Admin"
}
