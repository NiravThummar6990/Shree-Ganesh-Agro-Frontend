import { useMutation, useQueryClient } from "@tanstack/react-query"
import { logoutUser } from "./auth.api"
import { useNavigate } from "react-router-dom"

export const useLogout = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: logoutUser,

    onSuccess: async () => {
      await queryClient.invalidateQueries()
      queryClient.clear()
      navigate("/", { replace: true })
    },
  })
}
