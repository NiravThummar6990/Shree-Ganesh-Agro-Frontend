import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Languages, PanelLeftOpen, Sparkles } from "lucide-react"

import CameraCaptureDialog from "@/components/chat/CameraCaptureDialog"
import ChatHistorySidebar from "@/components/chat/ChatHistorySidebar"
import ChatInput from "@/components/chat/ChatInput"
import ChatMessageList from "@/components/chat/ChatMessageList"
import { ChatMessagesSkeleton } from "@/components/ui/page-loader"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { usePersistentChat } from "@/context/chat-context"
import {
  getChatById,
  getChatHistory,
  type ChatLanguage,
  type ChatMessage,
} from "@/features/chat/chat.api"
import { useAppLanguage } from "@/i18n"
import { cn } from "@/lib/utils"

type ChatAssistantWorkspaceProps = {
  variant?: "storefront" | "admin"
  className?: string
}

const LANGUAGE_OPTIONS: Array<{
  value: ChatLanguage
  label: string
  hint: string
  hintGu: string
  placeholder: string
  placeholderGu: string
}> = [
  {
    value: "auto",
    label: "Auto",
    hint: "Auto-detect: write in Gujarati or English—AI replies in the same language!",
    hintGu: "ઓટો ભાષા: તમે ગુજરાતી કે અંગ્રેજીમાં પૂછશો તે જ ભાષામાં જવાબ મળશે.",
    placeholder:
      "Ask in Gujarati or English, or send a crop photo… (Enter to send)",
    placeholderGu:
      "ગુજરાતી કે અંગ્રેજીમાં પ્રશ્ન લખો અથવા પાકનો ફોટો મોકલો… (Enter દબાવી મોકલો)",
  },
  {
    value: "gu",
    label: "ગુજરાતી",
    hint: "Assistant will answer in clear, simple Gujarati (ગુજરાતી)",
    hintGu: "મુખ્ય ભાષા: સહાયક સરળ ગુજરાતીમાં જવાબ આપશે.",
    placeholder: "તમારો સવાલ લખો અથવા પાકનો ફોટો મોકલો… (Enter દબાવી મોકલો)",
    placeholderGu: "તમારો સવાલ લખો અથવા પાકનો ફોટો મોકલો… (Enter દબાવી મોકલો)",
  },
  {
    value: "en",
    label: "English",
    hint: "Assistant will answer in clear, simple English",
    hintGu: "સહાયક સરળ અંગ્રેજીમાં જવાબ આપશે.",
    placeholder: "Type your question or attach a crop photo… (Enter to send)",
    placeholderGu: "Type your question or attach a crop photo… (Enter to send)",
  },
]

const QUICK_PROMPTS: Record<
  "storefront" | "admin",
  Record<"gu" | "en", string[]>
> = {
  storefront: {
    gu: [
      "મગફળી અને કપાસ માટે કયું સજીવ ખાતર શ્રેષ્ઠ છે?",
      "ઘઉંના બિયારણની વાવણી માટે યોગ્ય સમય અને કાળજી કઈ?",
      "પાંદડા પીળા પડે કે જીવાત લાગે તો કઈ દવા વાપરવી?",
      "મારો ઓર્ડર કેવી રીતે ટ્રેક કરવો?",
    ],
    en: [
      "Which organic fertilizer is best for groundnut and cotton?",
      "Best sowing season and care tips for wheat seeds?",
      "What crop care products help with leaf pests?",
      "How do I track my order?",
    ],
  },
  admin: {
    gu: [
      "હાઇબ્રિડ કપાસના બિયારણ માટે સરળ ગુજરાતીમાં વર્ણન લખો",
      "ચોમાસાની ખેતી માટે ખાસ ઓફરના આઇડિયા આપો",
      "ગ્રાહકના પ્રશ્નનો વિનમ્ર જવાબ તૈયાર કરો",
      "ખાતર અને દવાઓના સ્ટોક માટે સરળ ટિપ્સ આપો",
    ],
    en: [
      "Write a farmer-friendly description for hybrid cotton seeds",
      "Suggest seasonal discount ideas for Kharif farming",
      "Draft a polite customer inquiry reply",
      "How should we prioritize low-stock fertilizers?",
    ],
  },
}

const ChatAssistantWorkspace = ({
  variant = "storefront",
  className,
}: ChatAssistantWorkspaceProps) => {
  const { t, isGu } = useAppLanguage()
  const [historyOpen, setHistoryOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const {
    getActiveChatId,
    setActiveChatId,
    getLanguage,
    setLanguage,
    getDraftText,
    setDraftText,
    getAttachedPhoto,
    setAttachedPhoto,
    getPendingTurn,
    isSending,
    sendMessage,
    deleteConversation,
    startNewChat,
  } = usePersistentChat()

  const activeChatId = getActiveChatId(variant)
  const language = getLanguage(variant)
  const draftText = getDraftText(variant)
  const attachedPhoto = getAttachedPhoto(variant)
  const pendingTurn = getPendingTurn(variant)
  const isWaitingForReply = isSending(variant)

  const historyQuery = useQuery({
    queryKey: ["chatHistory"],
    queryFn: getChatHistory,
  })

  const chatQuery = useQuery({
    queryKey: ["chat", activeChatId],
    queryFn: () => getChatById(activeChatId!),
    enabled: Boolean(activeChatId),
  })

  const chats = useMemo(() => historyQuery.data ?? [], [historyQuery.data])

  const activeTitle = useMemo(() => {
    if (!activeChatId) {
      return t("chat.newChat")
    }
    return (
      chatQuery.data?.title ??
      chats.find((c) => c._id === activeChatId)?.title ??
      t("chat.newChat")
    )
  }, [activeChatId, chatQuery.data?.title, chats, t])

  const messages: ChatMessage[] = useMemo(() => {
    const base = activeChatId ? (chatQuery.data?.messages ?? []) : []
    if (!pendingTurn || pendingTurn.targetChatId !== activeChatId) {
      return base
    }
    return [
      ...base,
      {
        role: "user",
        content: pendingTurn.content,
        imageUrl: pendingTurn.imageUrl,
      },
    ]
  }, [activeChatId, chatQuery.data?.messages, pendingTurn])

  const selectedLangConfig = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((opt) => opt.value === language) ??
      LANGUAGE_OPTIONS[0],
    [language]
  )

  const promptLang: "gu" | "en" =
    language === "auto" ? (isGu ? "gu" : "en") : language
  const quickPrompts = QUICK_PROMPTS[variant][promptLang]
  const isEmptyConversation =
    messages.length === 0 &&
    !isWaitingForReply &&
    !(chatQuery.isLoading && Boolean(activeChatId))

  const handleSend = (question: string, imageFile?: File | null) => {
    sendMessage({
      variant,
      question,
      language,
      imageFile,
    })
  }

  const handleCameraSubmit = (file: File, note: string) => {
    setAttachedPhoto(variant, null)
    setDraftText(variant, "")
    handleSend(note, file)
  }

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(variant, chatId)
    setHistoryOpen(false)
  }

  const handleNewChat = () => {
    startNewChat(variant)
    setHistoryOpen(false)
  }

  return (
    <div
      className={cn(
        "flex w-full overflow-hidden rounded-2xl border border-[#194023]/15 bg-[#F3F7F2] shadow-[0_8px_30px_rgba(22,59,34,0.08)]",
        isEmptyConversation
          ? "min-h-[600px] sm:min-h-[640px]"
          : "h-[max(560px,76dvh)] min-h-[540px]",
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
          onDeleteChat={(id) => deleteConversation(variant, id)}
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
            onDeleteChat={(id) => deleteConversation(variant, id)}
            onClose={() => setHistoryOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Conversation Pane */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#F3F7F2]">
        {/* Top Bar with Title + Multilingual Toggle */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#194023]/10 bg-white/90 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#194023]/15 bg-[#F3F7F2] px-2.5 py-1.5 font-['Inter'] text-xs font-medium text-[#163B22] transition hover:bg-[#EAF7DD] md:hidden"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden />
              {t("chat.history")}
            </button>
            <p className="truncate text-sm font-semibold text-[#163B22]">
              {activeTitle}
            </p>
          </div>

          {/* Language Selector Pills */}
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#194023]/15 bg-[#F3F7F2] p-1"
            role="group"
            aria-label={t("chat.languageLabel")}
          >
            <span className="hidden items-center gap-1 px-2 text-xs font-medium text-[#3A3229]/70 sm:inline-flex">
              <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
              {t("chat.languageLabel")}:
            </span>
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLanguage(variant, opt.value)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-[#163B22] text-white shadow-xs"
                      : "text-[#3A3229] hover:bg-white"
                  )}
                >
                  {t(`chat.langOptions.${opt.value}`)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Language Helper Strip */}
        <div className="shrink-0 border-b border-[#194023]/10 bg-[#FAF3E4]/85 px-4 py-2 sm:px-5">
          <p className="text-xs text-[#3A3229]/85">
            {isGu ? selectedLangConfig.hintGu : selectedLangConfig.hint}
          </p>
        </div>

        {/* Messages Area */}
        {chatQuery.isLoading && activeChatId ? (
          <ChatMessagesSkeleton />
        ) : (
          <ChatMessageList
            messages={messages}
            isWaitingForReply={isWaitingForReply}
          />
        )}

        {/* Quick Starter Chips when chat is fresh (storefront only) */}
        {variant === "storefront" &&
          messages.length === 0 &&
          !isWaitingForReply && (
          <div className="shrink-0 border-t border-[#194023]/10 bg-white/60 px-4 py-3 sm:px-5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#163B22]">
              <Sparkles className="h-3.5 w-3.5 text-[#D9A404]" aria-hidden />
              {isGu
                ? "શરૂ કરવા માટે કોઈ પ્રશ્ન પર ક્લિક કરો:"
                : "Tap a sample question to start:"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="rounded-xl border border-[#194023]/15 bg-white px-3 py-2 text-left text-xs font-medium text-[#163B22] transition hover:border-[#276132]/40 hover:bg-[#EAF7DD]/60"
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
          attachedPhoto={attachedPhoto}
          onSelectPhoto={(file) => setAttachedPhoto(variant, file)}
          onOpenCamera={() => setCameraOpen(true)}
          value={draftText}
          onValueChange={(text) => setDraftText(variant, text)}
          disabled={isWaitingForReply}
          placeholder={
            attachedPhoto
              ? t("chat.photoHint")
              : isGu
                ? selectedLangConfig.placeholderGu
                : selectedLangConfig.placeholder
          }
        />

        <CameraCaptureDialog
          open={cameraOpen}
          onOpenChange={setCameraOpen}
          initialNote={draftText}
          onSubmitPhoto={handleCameraSubmit}
          onFallbackUpload={() =>
            document.getElementById("chat-photo-camera")?.click()
          }
        />
      </div>
    </div>
  )
}

export default ChatAssistantWorkspace
