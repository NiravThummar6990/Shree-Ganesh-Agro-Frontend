import api from "@/lib/api"

export interface LoginData {
  Email: string
  Password: string
}

export interface RegisterData {
  fullName: string
  Email: string
  Password: string
  Phone: string
}

export const loginUser = async (data: LoginData) => {
  const response = await api.post("/users/login", data)
  return response.data
}

export const registerUser = async (formData: FormData) => {
  const response = await api.post("/users/register", formData, {
    headers: {
      "Content-Type": undefined,
    },
  })

  return response.data
}

export const logoutUser = async () => {
  const response = await api.post("/users/logout")
  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get("/users/me")
  return response.data
}

export const updateUserAvatar = async (file: File) => {
  const formData = new FormData()
  formData.append("avatar", file)

  const response = await api.patch("/users/avatar", formData, {
    headers: {
      "Content-Type": undefined,
    },
  })

  return response.data
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
}

export const changePassword = async (data: ChangePasswordData) => {
  const response = await api.patch("/users/change-password", data)
  return response.data
}