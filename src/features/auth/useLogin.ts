import { useMutation, useQueryClient } from "@tanstack/react-query"
import { loginUser, type LoginData } from "./auth.api"

export const useLogin = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: LoginData) => loginUser(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["currentUser"],
      })
    },
  })
}
