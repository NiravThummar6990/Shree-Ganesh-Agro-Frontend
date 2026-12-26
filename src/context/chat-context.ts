import { createContext, useContext } from "react"
import type { ChatLanguage } from "@/features/chat/chat.api"

export type ChatVariant = "storefront" | "admin"

export type AttachedChatPhoto = {
  file: File
  previewUrl: string
}

export type PendingChatTurn = {
  variant: ChatVariant
  targetChatId: string | null
  content: string
  imageUrl?: string
}

export type SendPersistentMessageInput = {
  variant: ChatVariant
  question: string
  language: ChatLanguage
  imageFile?: File | null
}

export type ChatContextType = {
  getActiveChatId: (variant: ChatVariant) => string | null
  setActiveChatId: (variant: ChatVariant, chatId: string | null) => void
  getLanguage: (variant: ChatVariant) => ChatLanguage
  setLanguage: (variant: ChatVariant, language: ChatLanguage) => void
  getDraftText: (variant: ChatVariant) => string
  setDraftText: (variant: ChatVariant, text: string) => void
  getAttachedPhoto: (variant: ChatVariant) => AttachedChatPhoto | null
  setAttachedPhoto: (variant: ChatVariant, file: File | null) => void
  getPendingTurn: (variant: ChatVariant) => PendingChatTurn | null
  isSending: (variant: ChatVariant) => boolean
  isDeleting: boolean
  sendMessage: (input: SendPersistentMessageInput) => void
  deleteConversation: (variant: ChatVariant, chatId: string) => void
  startNewChat: (variant: ChatVariant) => void
}

export const ChatContext = createContext<ChatContextType | undefined>(undefined)

export const usePersistentChat = (): ChatContextType => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error("usePersistentChat must be used within a ChatProvider")
  }
  return context
}
