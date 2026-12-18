import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Languages, PanelLeftOpen, Sparkles } from "lucide-react"
import { toast } from "sonner"

import ChatHistorySidebar from "@/components/chat/ChatHistorySidebar"
import ChatInput from "@/components/chat/ChatInput"
import ChatMessageList from "@/components/chat/ChatMessageList"
import { ChatMessagesSkeleton } from "@/components/ui/page-loader"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import {
  deleteChat,
  getChatById,
  getChatErrorMessage,
  getChatHistory,
  sendChatMessage,
  type ChatLanguage,
  type ChatMessage,
} from "@/features/chat/chat.api"
import { cn } from "@/lib/utils"

type ChatAssistantWorkspaceProps = {
  variant?: "storefront" | "admin"
  className?: string
}

const LANGUAGE_OPTIONS: Array<{
  value: ChatLanguage
  label: string
  hint: string
  placeholder: string
}> = [
  {
    value: "auto",
    label: "Auto",
    hint: "Replies in the same language you ask (English, Gujarati, or Hindi)",
    placeholder: "Ask in English, ગુજરાતી, or हिन्दी… (Enter to send)",
  },
  {
    value: "en",
    label: "English",
    hint: "Assistant will always answer in clear, simple English",
    placeholder: "Type your question in English… (Enter to send)",
  },
  {
    value: "gu",
    label: "ગુજરાતી",
    hint: "Assistant will answer in simple Gujarati (ગુજરાતી)",
    placeholder: "તમારો સવાલ ગુજરાતીમાં લખો… (Enter દબાવી મોકલો)",
  },
  {
    value: "hi",
    label: "हिन्दी",
    hint: "Assistant will answer in simple Hindi (हिन्दी)",
    placeholder: "अपना सवाल हिन्दी में लिखें… (भेजने के लिए Enter दबाएं)",
  },
]

const QUICK_PROMPTS: Record<"storefront" | "admin", Record<ChatLanguage, string[]>> = {
  storefront: {
    auto: [
      "Which seeds are best for Kharif cotton?",
      "કપાસ માટે કયા બિયારણ સારા રહેશે?",
      "गेहूं की फसल के लिए खाद की सलाह दें",
      "How do I track my order?",
    ],
    en: [
      "Which seeds are best for Kharif cotton?",
      "Suggest fertilizer for wheat crop",
      "What products help with pest control?",
      "How do I track my order?",
    ],
    gu: [
      "કપાસ માટે કયા બિયારણ સારા રહેશે?",
      "ઘઉંના પાક માટે ખાતરની સલાહ આપો",
      "જીવાત નિયંત્રણ માટે કઈ દવા વાપરવી?",
      "મારો ઓર્ડર કેવી રીતે ચેક કરવો?",
    ],
    hi: [
      "कपास के लिए कौन से बीज अच्छे हैं?",
      "गेहूं की फसल के लिए खाद की सलाह दें",
      "कीट नियंत्रण के लिए कौन सा उत्पाद अच्छा है?",
      "मैं अपना ऑर्डर कैसे ट्रैक करूं?",
    ],
  },
  admin: {
    auto: [
      "Write a simple product description for hybrid cotton seeds",
      "ચોમાસાની ખેતી માટે ખાસ ઓફરના આઇડિયા આપો",
      "ग्राहक के सवाल का विनम्र जवाब तैयार करें",
      "Tips to manage low stock on popular fertilizers",
    ],
    en: [
      "Write a farmer-friendly description for hybrid cotton seeds",
      "Suggest seasonal discount ideas for Monsoon farming",
      "Draft a polite customer inquiry reply",
      "How should we prioritize low-stock fertilizers?",
    ],
    gu: [
      "હાઇબ્રિડ કપાસના બિયારણ માટે સરળ ગુજરાતીમાં વર્ણન લખો",
      "ચોમાસાની ખેતી માટે ખાસ ઓફરના આઇડિયા આપો",
      "ગ્રાહકના પ્રશ્નનો વિનમ્ર જવાબ તૈયાર કરો",
      "ખાતર અને દવાઓના સ્ટોક માટે સરળ ટિપ્સ આપો",
    ],
    hi: [
      "हाइब्रिड कपास के बीज के लिए सरल हिन्दी में विवरण लिखें",
      "मानसून खेती के लिए सीजनल ऑफर के आइडिया बताएं",
      "ग्राहक के सवाल का विनम्र जवाब तैयार करें",
      "लोकप्रिय खाद के कम स्टॉक को कैसे मैनेज करें?",
    ],
  },
}

const ChatAssistantWorkspace = ({
  variant = "storefront",
  className,
}: ChatAssistantWorkspaceProps) => {
  const queryClient = useQueryClient()
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [language, setLanguage] = useState<ChatLanguage>("auto")
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null)

  const historyQuery = useQuery({
    queryKey: ["chatHistory"],
    queryFn: getChatHistory,
  })

  const chatQuery = useQuery({
    queryKey: ["chat", activeChatId],
    queryFn: () => getChatById(activeChatId!),
    enabled: Boolean(activeChatId),
  })

  const sendMutation = useMutation({
    mutationFn: ({
      question,
      chatId,
      lang,
    }: {
      question: string
      chatId?: string
      lang: ChatLanguage
    }) => sendChatMessage(question, chatId, lang),
    onMutate: ({ question }) => {
      setPendingQuestion(question)
    },
    onSuccess: (data, variables) => {
      setPendingQuestion(null)
      setActiveChatId(data.chatId)
      queryClient.setQueryData(
        ["chat", data.chatId],
        (prev: { userId?: string; messages?: ChatMessage[] } | undefined) => ({
          _id: data.chatId,
          userId: prev?.userId ?? "",
          title: data.title,
          messages: [
            ...(prev?.messages ?? []),
            { role: "user" as const, content: variables.question },
            { role: "assistant" as const, content: data.answer },
          ],
        })
      )
      void queryClient.invalidateQueries({ queryKey: ["chat", data.chatId] })
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] })
    },
    onError: (error) => {
      setPendingQuestion(null)
      toast.error(getChatErrorMessage(error))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteChat,
    onSuccess: (_, deletedId) => {
      if (activeChatId === deletedId) {
        setActiveChatId(null)
      }
      queryClient.removeQueries({ queryKey: ["chat", deletedId] })
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] })
      toast.success("Chat deleted")
    },
    onError: (error) => {
      toast.error(getChatErrorMessage(error))
    },
  })

  const chats = useMemo(() => historyQuery.data ?? [], [historyQuery.data])

  const activeTitle = useMemo(() => {
    if (!activeChatId) {
      return variant === "admin" ? "New Admin Conversation" : "New Agro Chat"
    }
    return (
      chatQuery.data?.title ??
      chats.find((c) => c._id === activeChatId)?.title ??
      "Conversation"
    )
  }, [activeChatId, chatQuery.data?.title, chats, variant])

  const messages: ChatMessage[] = useMemo(() => {
    const base = activeChatId ? (chatQuery.data?.messages ?? []) : []
    if (!pendingQuestion) return base
    return [
      ...base,
      {
        role: "user",
        content: pendingQuestion,
      },
    ]
  }, [activeChatId, chatQuery.data?.messages, pendingQuestion])

  const selectedLangConfig = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((opt) => opt.value === language) ??
      LANGUAGE_OPTIONS[0],
    [language]
  )

  const quickPrompts = QUICK_PROMPTS[variant][language]

  const handleSend = (question: string) => {
    sendMutation.mutate({
      question,
      chatId: activeChatId ?? undefined,
      lang: language,
    })
  }

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId)
    setHistoryOpen(false)
  }

  const handleNewChat = () => {
    setActiveChatId(null)
    setPendingQuestion(null)
    setHistoryOpen(false)
  }

  return (
    <div
      className={cn(
        "flex h-[min(72dvh,680px)] min-h-[440px] w-full overflow-hidden rounded-2xl border border-[#194023]/15 bg-[#F3F7F2] shadow-sm",
        className
      )}
    >
      {/* Desktop Chat History */}
      <div className="hidden w-64 shrink-0 md:flex lg:w-72">
        <ChatHistorySidebar
          chats={chats}
          activeChatId={activeChatId}
          isLoading={historyQuery.isLoading}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={(id) => deleteMutation.mutate(id)}
        />
      </div>

      {/* Mobile History Drawer */}
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 border-[#194023]/15 bg-[#F3F7F2] p-0"
        >
          <SheetTitle className="sr-only">Chat History</SheetTitle>
          <ChatHistorySidebar
            chats={chats}
            activeChatId={activeChatId}
            isLoading={historyQuery.isLoading}
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
            onDeleteChat={(id) => deleteMutation.mutate(id)}
            onClose={() => setHistoryOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Conversation Pane */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#F3F7F2]">
        {/* Top Bar with Title + Multilingual Toggle */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#194023]/10 bg-white/80 px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#194023]/15 bg-[#F3F7F2] px-2.5 py-1.5 font-['Inter'] text-xs font-medium text-[#163B22] transition hover:bg-[#EAF7DD] md:hidden"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden />
              Chats
            </button>
            <p className="truncate font-['Inter'] text-sm font-semibold text-[#163B22]">
              {activeTitle}
            </p>
          </div>

          {/* Language Selector Pills */}
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#194023]/15 bg-[#F3F7F2] p-1"
            role="group"
            aria-label="Reply language"
          >
            <span className="hidden items-center gap-1 px-2 text-xs font-medium text-[#3A3229]/70 sm:inline-flex">
              <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
              Language:
            </span>
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLanguage(opt.value)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 font-['Inter'] text-xs font-medium transition-colors",
                    active
                      ? "bg-[#163B22] text-white shadow-xs"
                      : "text-[#3A3229] hover:bg-white"
                  )}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Language Helper Strip */}
        <div className="shrink-0 border-b border-[#194023]/10 bg-[#FAF3E4]/80 px-3 py-1.5 sm:px-4">
          <p className="font-['Inter'] text-xs text-[#3A3229]/85">
            {selectedLangConfig.hint}
          </p>
        </div>

        {/* Messages Area */}
        {chatQuery.isLoading && activeChatId ? (
          <ChatMessagesSkeleton />
        ) : (
          <ChatMessageList
            messages={messages}
            isWaitingForReply={sendMutation.isPending}
          />
        )}

        {/* Quick Starter Chips when chat is fresh (storefront only) */}
        {variant === "storefront" &&
          messages.length === 0 &&
          !sendMutation.isPending && (
          <div className="max-h-36 shrink-0 overflow-y-auto border-t border-[#194023]/10 bg-white/50 px-3 py-2.5 sm:px-4">
            <p className="mb-2 flex items-center gap-1.5 font-['Inter'] text-xs font-medium text-[#163B22]">
              <Sparkles className="h-3.5 w-3.5 text-[#D9A404]" aria-hidden />
              Tap a sample question to start:
            </p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="rounded-xl border border-[#194023]/15 bg-white px-3 py-1.5 text-left font-['Inter'] text-xs font-medium text-[#163B22] transition hover:border-[#276132]/40 hover:bg-[#EAF7DD]/60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Box */}
        <ChatInput
          onSend={handleSend}
          disabled={sendMutation.isPending}
          placeholder={selectedLangConfig.placeholder}
        />
      </div>
    </div>
  )
}

export default ChatAssistantWorkspace
