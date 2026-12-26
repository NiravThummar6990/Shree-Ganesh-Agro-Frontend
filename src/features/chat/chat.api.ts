import axios from "axios"
import api from "@/lib/api"

export type ChatMessageRole = "user" | "assistant"

export type Chat = {
  _id: string
  title: string
  updatedAt: string
}

export type ChatRecommendedProduct = {
  productId?: string
  slug: string
  name: string
  nameGu?: string
  price: number
  unit: string
  unitGu?: string
  image?: string
}

export type ChatMessage = {
  role: ChatMessageRole
  content: string
  imageUrl?: string
  recommendedProducts?: ChatRecommendedProduct[]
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
  imageUrl?: string
  recommendedProducts?: ChatRecommendedProduct[]
}

export const getChatHistory = async (): Promise<Chat[]> => {
  const response = await api.get("/chat/history")
  return response.data.chats
}

export const getChatById = async (chatId: string): Promise<ChatDetail> => {
  const response = await api.get<ChatDetail>(`/chat/${chatId}`)
  return response.data
}

export type ChatLanguage = "auto" | "gu" | "en"

// Resize camera captures to <= 768px so uploads stay small and Vision AI responds quickly.
export const compressCropImage = async (file: File): Promise<File> => {
  if (typeof window === "undefined" || file.type === "image/gif") {
    return file
  }

  try {
    const bitmapUrl = URL.createObjectURL(file)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error("Image decode failed"))
        image.src = bitmapUrl
      })

      const maxDim = 768
      if (
        img.width <= maxDim &&
        img.height <= maxDim &&
        file.size <= 450 * 1024
      ) {
        return file
      }

      const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
      const targetW = Math.max(1, Math.round(img.width * scale))
      const targetH = Math.max(1, Math.round(img.height * scale))

      const canvas = document.createElement("canvas")
      canvas.width = targetW
      canvas.height = targetH
      const ctx = canvas.getContext("2d")
      if (!ctx) return file

      ctx.drawImage(img, 0, 0, targetW, targetH)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.84)
      )
      if (!blob) return file

      const safeName = file.name.replace(/\.[^.]+$/, "") || "crop-photo"
      return new File([blob], `${safeName}.jpg`, { type: "image/jpeg" })
    } finally {
      URL.revokeObjectURL(bitmapUrl)
    }
  } catch {
    return file
  }
}

export const sendChatMessage = async (
  question: string,
  chatId?: string,
  language: ChatLanguage = "auto",
  imageFile?: File | null,
  fallbackLanguage: "gu" | "en" = "gu"
): Promise<SendChatResponse> => {
  if (imageFile) {
    const preparedFile = await compressCropImage(imageFile)
    const formData = new FormData()
    formData.append("question", question)
    formData.append("language", language)
    formData.append("fallbackLanguage", fallbackLanguage)
    if (chatId) {
      formData.append("chatId", chatId)
    }
    formData.append("image", preparedFile)

    const response = await api.post<SendChatResponse>("/chat", formData, {
      headers: { "Content-Type": undefined },
      timeout: 240000,
    })
    return response.data
  }

  const response = await api.post<SendChatResponse>(
    "/chat",
    {
      question,
      ...(chatId ? { chatId } : {}),
      language,
      fallbackLanguage,
    },
    { timeout: 200000 }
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
