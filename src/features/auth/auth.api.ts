import api from "@/lib/api"

export type UserProfile = {
  _id: string
  fullName: string
  Email: string
  Phone: string
  Avatar: {
    url: string
    public_id: string
  }
  Role: "User" | "Admin"
  isVerified: boolean
  isBlocked?: boolean
}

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
  const response = await api.post<{ message: string; user: UserProfile }>(
    "/users/login",
    data
  )
  return response.data
}

export const registerUser = async (formData: FormData) => {
  const response = await api.post<{ message: string; user: UserProfile }>(
    "/users/register",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  )

  return response.data
}

export const logoutUser = async () => {
  const response = await api.post<{ message: string }>("/users/logout")
  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get<{ user: UserProfile }>("/users/me")
  return response.data
}

export const updateUserProfile = async (data: {
  fullName: string
  Phone: string
}) => {
  const response = await api.patch<{ message: string; user: UserProfile }>(
    "/users/me",
    data
  )
  return response.data
}

export const updateUserAvatar = async (file: File) => {
  const formData = new FormData()
  formData.append("avatar", file)

  const response = await api.patch<{
    message: string
    Avatar: { url: string; public_id: string }
  }>("/users/avatar", formData, {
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
  const response = await api.patch<{ message: string }>(
    "/users/change-password",
    data
  )
  return response.data
}

export const submitContactInquiry = async (data: {
  name: string
  email: string
  message: string
}) => {
  const response = await api.post<{ success: boolean; message: string }>(
    "/contact",
    data
  )
  return response.data
}
