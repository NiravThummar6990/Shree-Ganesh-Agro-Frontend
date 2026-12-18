import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"

import { GUEST_CART_STORAGE_KEY } from "@/context/cart-context"
import { logoutUser } from "./auth.api"

export const useLogout = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: logoutUser,

    onSuccess: async () => {
      localStorage.removeItem(GUEST_CART_STORAGE_KEY)
      await queryClient.cancelQueries()
      // Update ["currentUser"] before pruning other queries: queryClient.clear()
      // detaches active QueryObservers (like CartProvider) so setQueryData no
      // longer notifies them until a full page reload.
      queryClient.setQueryData(["currentUser"], null)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      })
      navigate("/", { replace: true })
    },
  })
}
