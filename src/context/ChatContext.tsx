import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getCurrentUser } from "@/features/auth/auth.api"
import {
  deleteChat,
  getChatErrorMessage,
  sendChatMessage,
  type ChatLanguage,
  type ChatMessage,
  type SendChatResponse,
} from "@/features/chat/chat.api"
import { getAppLanguage } from "@/i18n"

import {
  ChatContext,
  type AttachedChatPhoto,
  type ChatContextType,
  type ChatVariant,
  type PendingChatTurn,
  type SendPersistentMessageInput,
} from "./chat-context"

const ACTIVE_CHAT_STORAGE_PREFIX = "sga-active-chat-v1:"

const readStoredChatIds = (
  scopeKey: string
): Record<ChatVariant, string | null> => {
  try {
    const raw = sessionStorage.getItem(`${ACTIVE_CHAT_STORAGE_PREFIX}${scopeKey}`)
    if (!raw) return { storefront: null, admin: null }
    const parsed = JSON.parse(raw) as Partial<Record<ChatVariant, unknown>>
    return {
      storefront:
        typeof parsed.storefront === "string" ? parsed.storefront : null,
      admin: typeof parsed.admin === "string" ? parsed.admin : null,
    }
  } catch {
    return { storefront: null, admin: null }
  }
}

const writeStoredChatIds = (
  scopeKey: string,
  ids: Record<ChatVariant, string | null>
) => {
  try {
    sessionStorage.setItem(
      `${ACTIVE_CHAT_STORAGE_PREFIX}${scopeKey}`,
      JSON.stringify(ids)
    )
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const currentPathRef = useRef(location.pathname)
  useEffect(() => {
    currentPathRef.current = location.pathname
  }, [location.pathname])

  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60_000,
  })
  const scopeKey = userQuery.data?.user?._id ?? "anon"

  const [activeByScope, setActiveByScope] = useState<
    Record<string, Record<ChatVariant, string | null>>
  >({})
  const [languages, setLanguages] = useState<Record<ChatVariant, ChatLanguage>>(
    { storefront: "auto", admin: "auto" }
  )
  const [drafts, setDrafts] = useState<Record<ChatVariant, string>>({
    storefront: "",
    admin: "",
  })
  const [photos, setPhotos] = useState<
    Record<ChatVariant, AttachedChatPhoto | null>
  >({
    storefront: null,
    admin: null,
  })
  const [pendingByVariant, setPendingByVariant] = useState<
    Record<ChatVariant, PendingChatTurn | null>
  >({
    storefront: null,
    admin: null,
  })

  const activeIds = activeByScope[scopeKey] ?? readStoredChatIds(scopeKey)

  const setActiveChatId = (variant: ChatVariant, chatId: string | null) => {
    setActiveByScope((prev) => {
      const base = prev[scopeKey] ?? readStoredChatIds(scopeKey)
      const next = { ...base, [variant]: chatId }
      writeStoredChatIds(scopeKey, next)
      return { ...prev, [scopeKey]: next }
    })
  }

  const setAttachedPhoto = (variant: ChatVariant, file: File | null) => {
    setPhotos((prev) => {
      const existing = prev[variant]
      if (existing?.previewUrl) {
        URL.revokeObjectURL(existing.previewUrl)
      }
      if (!file) {
        return { ...prev, [variant]: null }
      }
      return {
        ...prev,
        [variant]: { file, previewUrl: URL.createObjectURL(file) },
      }
    })
  }

  const sendMutation = useMutation({
    mutationFn: ({
      question,
      chatId,
      language,
      imageFile,
    }: {
      variant: ChatVariant
      requestScope: string
      question: string
      chatId: string | null
      language: ChatLanguage
      imageFile?: File | null
      previewUrl?: string
    }) =>
      sendChatMessage(
        question,
        chatId ?? undefined,
        language,
        imageFile,
        getAppLanguage() === "en" ? "en" : "gu"
      ),
    onSuccess: (data: SendChatResponse, variables) => {
      if (
        variables.previewUrl &&
        variables.previewUrl !== data.imageUrl &&
        variables.previewUrl.startsWith("blob:")
      ) {
        URL.revokeObjectURL(variables.previewUrl)
      }

      setPendingByVariant((prev) => ({
        ...prev,
        [variables.variant]: null,
      }))

      setActiveByScope((prev) => {
        const base =
          prev[variables.requestScope] ??
          readStoredChatIds(variables.requestScope)
        const next = { ...base, [variables.variant]: data.chatId }
        writeStoredChatIds(variables.requestScope, next)
        return { ...prev, [variables.requestScope]: next }
      })

      queryClient.setQueryData(
        ["chat", data.chatId],
        (
          prev: { userId?: string; messages?: ChatMessage[] } | undefined
        ) => ({
          _id: data.chatId,
          userId: prev?.userId ?? "",
          title: data.title,
          messages: [
            ...(prev?.messages ?? []),
            {
              role: "user" as const,
              content: variables.question,
              imageUrl: data.imageUrl,
            },
            {
              role: "assistant" as const,
              content: data.answer,
              recommendedProducts: data.recommendedProducts,
            },
          ],
        })
      )

      void queryClient.invalidateQueries({ queryKey: ["chat", data.chatId] })
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] })

      const targetPath =
        variables.variant === "admin" ? "/admin/assistant" : "/chat"
      if (currentPathRef.current !== targetPath) {
        const isGu = getAppLanguage() === "gu"
        toast.success(
          isGu
            ? "એગ્રો AI નો જવાબ આવી ગયો છે!"
            : "Agro AI reply is ready!",
          {
            action: {
              label: isGu ? "જુઓ" : "View",
              onClick: () => navigate(targetPath),
            },
          }
        )
      }
    },
    onError: (error, variables) => {
      if (variables.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(variables.previewUrl)
      }
      setPendingByVariant((prev) => ({
        ...prev,
        [variables.variant]: null,
      }))
      toast.error(getChatErrorMessage(error))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: ({ chatId }: { variant: ChatVariant; chatId: string }) =>
      deleteChat(chatId),
    onSuccess: (_, { variant, chatId }) => {
      if (activeIds[variant] === chatId) {
        setActiveChatId(variant, null)
      }
      queryClient.removeQueries({ queryKey: ["chat", chatId] })
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] })
      const isGu = getAppLanguage() === "gu"
      toast.success(isGu ? "વાતચીત કાઢી નાખી" : "Chat deleted")
    },
    onError: (error) => {
      toast.error(getChatErrorMessage(error))
    },
  })

  const sendMessage = ({
    variant,
    question,
    language,
    imageFile,
  }: SendPersistentMessageInput) => {
    const targetChatId = activeIds[variant]
    const previewUrl = imageFile ? URL.createObjectURL(imageFile) : undefined

    setDrafts((prev) => ({ ...prev, [variant]: "" }))
    if (photos[variant]) {
      setAttachedPhoto(variant, null)
    }

    setPendingByVariant((prev) => ({
      ...prev,
      [variant]: {
        variant,
        targetChatId,
        content: question,
        imageUrl: previewUrl,
      },
    }))

    sendMutation.mutate({
      variant,
      requestScope: scopeKey,
      question,
      chatId: targetChatId,
      language,
      imageFile,
      previewUrl,
    })
  }

  const startNewChat = (variant: ChatVariant) => {
    setActiveChatId(variant, null)
    setPendingByVariant((prev) => {
      const current = prev[variant]
      if (current?.imageUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(current.imageUrl)
      }
      return { ...prev, [variant]: null }
    })
    setDrafts((prev) => ({ ...prev, [variant]: "" }))
    setAttachedPhoto(variant, null)
  }

  const value: ChatContextType = {
    getActiveChatId: (variant) => activeIds[variant],
    setActiveChatId,
    getLanguage: (variant) => languages[variant],
    setLanguage: (variant, language) =>
      setLanguages((prev) => ({ ...prev, [variant]: language })),
    getDraftText: (variant) => drafts[variant],
    setDraftText: (variant, text) =>
      setDrafts((prev) => ({ ...prev, [variant]: text })),
    getAttachedPhoto: (variant) => photos[variant],
    setAttachedPhoto,
    getPendingTurn: (variant) => pendingByVariant[variant],
    isSending: (variant) => Boolean(pendingByVariant[variant]),
    isDeleting: deleteMutation.isPending,
    sendMessage,
    deleteConversation: (variant, chatId) =>
      deleteMutation.mutate({ variant, chatId }),
    startNewChat,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
