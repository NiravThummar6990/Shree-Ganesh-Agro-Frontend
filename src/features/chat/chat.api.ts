import axios from "axios"
import api from "@/lib/api"

export type ChatMessageRole = "user" | "assistant"

export type Chat = {
  _id: string
  title: string
  updatedAt: string
}

export type ChatMessage = {
  role: ChatMessageRole
  content: string
}

export type ChatHistoryItem = {
  _id: string
  title: string
  updatedAt: string
}

export type ChatDetail = {
  _id: string
  userId: string
  title: string
  messages: ChatMessage[]
  createdAt?: string
  updatedAt?: string
}

export type SendChatResponse = {
  chatId: string
  title: string
  answer: string
}

export const getChatHistory = async (): Promise<Chat[]> => {
  const response = await api.get("/chat/history")
  return response.data.chats
}

export const getChatById = async (chatId: string): Promise<ChatDetail> => {
  const response = await api.get<ChatDetail>(`/chat/${chatId}`)
  return response.data
}

export type ChatLanguage = "auto" | "en" | "gu" | "hi"

export const sendChatMessage = async (
  question: string,
  chatId?: string,
  language: ChatLanguage = "auto"
): Promise<SendChatResponse> => {
  const response = await api.post<SendChatResponse>(
    "/chat",
    {
      question,
      ...(chatId ? { chatId } : {}),
      language,
    },
    { timeout: 180000 }
  )
  return response.data
}

export const getChatErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined
    if (data?.message) {
      return data.message
    }
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please try again."
    }
    return error.message || "Unable to complete the request."
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Something went wrong."
}

export const deleteChat = async (chatId: string): Promise<void> => {
  await api.delete(`/chat/${chatId}`)
}
