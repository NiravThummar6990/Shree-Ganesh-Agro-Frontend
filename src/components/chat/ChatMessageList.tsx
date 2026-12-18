import { useEffect, useRef } from "react"
import { Bot, Loader2, UserRound } from "lucide-react"
import type { ChatMessage } from "@/features/chat/chat.api"

type ChatMessageListProps = {
  messages: ChatMessage[]
  isWaitingForReply: boolean
}

const ChatMessageList = ({
  messages,
  isWaitingForReply,
}: ChatMessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isWaitingForReply])

  if (messages.length === 0 && !isWaitingForReply) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
          <Bot className="h-7 w-7" aria-hidden />
        </div>
        <p className="font-['Fraunces'] text-lg font-semibold text-[#163B22]">
          Ask about products, farming, or orders
        </p>
        <p className="mt-2 max-w-sm font-['Inter'] text-sm text-[#163B22]/70">
          Your assistant replies in the same language you use. Start a new
          conversation below.
        </p>
      </div>
    )
  }

  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-4 sm:px-5"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
    >
      {messages.map((message, index) => {
        const isUser = message.role === "user"

        return (
          <div
            key={`${message.role}-${index}-${message.content.slice(0, 24)}`}
            className={`flex gap-2.5 sm:gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                isUser
                  ? "bg-[#D9A404]/25 text-[#163B22]"
                  : "bg-[#276132]/15 text-[#276132]"
              }`}
              aria-hidden
            >
              {isUser ? (
                <UserRound className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              ) : (
                <Bot className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              )}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 font-['Inter'] text-sm leading-relaxed shadow-sm sm:max-w-[75%] sm:px-4 sm:py-3 sm:text-[15px] ${
                isUser
                  ? "rounded-tr-md bg-[#276132] text-white"
                  : "rounded-tl-md border border-[#194023]/10 bg-white text-[#163B22]"
              }`}
            >
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
          </div>
        )
      })}

      {isWaitingForReply && (
        <div className="flex gap-2.5 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#276132]/15 text-[#276132] sm:h-9 sm:w-9">
            <Bot className="h-4 w-4" aria-hidden />
          </div>
          <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-[#194023]/10 bg-white px-4 py-3 font-['Inter'] text-sm text-[#163B22]/70">
            <Loader2
              className="h-4 w-4 animate-spin text-[#276132]"
              aria-hidden
            />
            <span>Thinking...</span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}

export default ChatMessageList
