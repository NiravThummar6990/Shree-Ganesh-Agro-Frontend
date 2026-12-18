import { useMutation, useQueryClient } from "@tanstack/react-query"
import { loginUser, type LoginData } from "./auth.api"

export const useLogin = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: LoginData) => loginUser(data),

    onSuccess: async (data) => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      })
      if (data?.user) {
        queryClient.setQueryData(["currentUser"], { user: data.user })
      }
      await queryClient.invalidateQueries({
        queryKey: ["currentUser"],
      })
    },
  })
}
