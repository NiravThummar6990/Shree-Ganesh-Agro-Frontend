import PageContent from "@/components/layout/PageContent"
import ChatHistorySidebar from "@/components/chat/ChatHistorySidebar"
import ChatInput from "@/components/chat/ChatInput"
import ChatMessageList from "@/components/chat/ChatMessageList"
import { getCurrentUser } from "@/features/auth/auth.api"
import {
  deleteChat,
  getChatById,
  getChatErrorMessage,
  getChatHistory,
  sendChatMessage,
  type ChatMessage,
} from "@/features/chat/chat.api"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Bot, Loader2, PanelLeftOpen } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"

const Chat = () => {
  const queryClient = useQueryClient()
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sendError, setSendError] = useState("")
  const [historyOpen, setHistoryOpen] = useState(false)

  const {
    data: currentUserData,
    isLoading: authLoading,
    isError: authError,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const isLoggedIn = !!currentUserData?.user

  const {
    data: history = [],
    isLoading: historyLoading,
    error: historyError,
  } = useQuery({
    queryKey: ["chatHistory"],
    queryFn: getChatHistory,
    enabled: isLoggedIn,
  })

  const loadChatMutation = useMutation({
    mutationFn: (chatId: string) => getChatById(chatId),
    onSuccess: (data) => {
      setActiveChatId(data._id)
      setMessages(data.messages ?? [])
      setSendError("")
      setHistoryOpen(false)
    },
  })

  const sendMutation = useMutation({
    mutationFn: ({ question, chatId }: { question: string; chatId?: string }) =>
      sendChatMessage(question, chatId),
    onMutate: ({ question }) => {
      setSendError("")
      setMessages((prev) => [...prev, { role: "user", content: question }])
    },
    onSuccess: (data) => {
      setActiveChatId(data.chatId)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ])
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] })
    },
    onError: (error, variables) => {
      setSendError(getChatErrorMessage(error))
      setMessages((prev) => {
        const next = [...prev]
        for (let i = next.length - 1; i >= 0; i -= 1) {
          if (
            next[i].role === "user" &&
            next[i].content === variables.question
          ) {
            next.splice(i, 1)
            break
          }
        }
        return next
      })
    },
  })

  const isBusy = sendMutation.isPending || loadChatMutation.isPending

  const handleNewChat = () => {
    if (isBusy) {
      return
    }
    setActiveChatId(null)
    setMessages([])
    setSendError("")
    setHistoryOpen(false)
  }

  const handleSelectChat = (chatId: string) => {
    if (isBusy) {
      return
    }
    loadChatMutation.mutate(chatId)
  }

  const handleDeleteChat = async (chatId: string) => {
    try {
      await deleteChat(chatId)

      await queryClient.invalidateQueries({
        queryKey: ["chatHistory"],
      })

      if (activeChatId === chatId) {
        setActiveChatId(null)
        setMessages([])
        setSendError("")
      }
    } catch (error) {
      window.alert(getChatErrorMessage(error))
    }
  }

  const handleSend = (question: string) => {
    sendMutation.mutate({
      question,
      chatId: activeChatId ?? undefined,
    })
  }

  const sidebarHistoryError = historyError
    ? getChatErrorMessage(historyError)
    : ""
  const loadConversationError = loadChatMutation.error
    ? getChatErrorMessage(loadChatMutation.error)
    : ""

  const activeTitle =
    activeChatId != null
      ? (history.find((c) => c._id === activeChatId)?.title ?? "Conversation")
      : "New conversation"

  return (
    <PageContent className="min-h-[calc(100vh-8rem)]">
      <div className="px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <span className="mb-3 inline-block font-['Inter'] text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
              Your Personal AI Helpdesk
            </span>

            <h1 className="mb-4 font-['Fraunces'] text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
              Need Answers? Let's Chat!
            </h1>

            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            </div>

            <p className="font-['Inter'] text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
              Instantly connect with our AI—whether you’re curious about
              products, have questions, or need support, we’re here for you
              24/7.
            </p>
          </div>
          {authLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-white py-16 font-['Inter'] text-[#163B22] shadow-sm">
              <Loader2 className="h-5 w-5 animate-spin text-[#276132]" />
              Checking session…
            </div>
          ) : !isLoggedIn || authError ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <Bot className="mx-auto mb-4 h-10 w-10 text-[#276132]" />
              <h2 className="font-['Fraunces'] text-2xl text-[#163B22]">
                Sign in to use the assistant
              </h2>
              <p className="mt-3 font-['Inter'] text-sm text-[#163B22]/75">
                Chat history is saved to your account. Please log in to
                continue.
              </p>
              <Link
                to="/login"
                className="mt-5 inline-block rounded-full bg-[#D9A404] px-6 py-3 font-['Inter'] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-xl border border-[#194023]/15 bg-[#F3F7F2] shadow-[0_4px_24px_rgba(22,59,34,0.08)]">
              {historyOpen && (
                <button
                  type="button"
                  aria-label="Close conversation list"
                  className="absolute inset-0 z-10 bg-black/30 md:hidden"
                  onClick={() => setHistoryOpen(false)}
                />
              )}

              <div className="flex h-[min(70vh,640px)] min-h-[420px] flex-col md:flex-row">
                <div
                  className={`${
                    historyOpen ? "flex" : "hidden"
                  } absolute inset-y-0 left-0 z-20 w-[min(100%,18rem)] shadow-xl md:static md:flex md:w-72 md:shrink-0 md:shadow-none lg:w-80`}
                >
                  <ChatHistorySidebar
                    chats={history}
                    activeChatId={activeChatId}
                    isLoading={historyLoading}
                    onDeleteChat={handleDeleteChat}
                    onSelectChat={handleSelectChat}
                    onNewChat={handleNewChat}
                    onClose={() => setHistoryOpen(false)}
                    className="w-full"
                  />
                </div>

                <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#F3F7F2]">
                  <div className="flex items-center justify-between gap-2 border-b border-[#194023]/10 bg-white/60 px-3 py-2.5 sm:px-4">
                    <button
                      type="button"
                      onClick={() => setHistoryOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-['Inter'] text-sm font-medium text-[#163B22] transition hover:bg-[#EAF7DD]/80 md:hidden"
                    >
                      <PanelLeftOpen className="h-4 w-4" aria-hidden />
                      Chats
                    </button>
                    <p className="truncate font-['Inter'] text-sm font-medium text-[#163B22] md:flex-1">
                      {activeTitle}
                    </p>
                  </div>

                  {(sidebarHistoryError ||
                    loadConversationError ||
                    sendError) && (
                    <div
                      role="alert"
                      className="mx-3 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-['Inter'] text-sm text-red-700 sm:mx-4"
                    >
                      {sendError ||
                        loadConversationError ||
                        sidebarHistoryError}
                    </div>
                  )}

                  {loadChatMutation.isPending ? (
                    <div className="flex flex-1 items-center justify-center gap-2 font-['Inter'] text-sm text-[#163B22]/70">
                      <Loader2 className="h-5 w-5 animate-spin text-[#276132]" />
                      Loading conversation…
                    </div>
                  ) : (
                    <ChatMessageList
                      messages={messages}
                      isWaitingForReply={sendMutation.isPending}
                    />
                  )}

                  <ChatInput onSend={handleSend} disabled={isBusy} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageContent>
  )
}

export default Chat
