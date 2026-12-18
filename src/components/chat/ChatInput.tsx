import { useState, type FormEvent, type KeyboardEvent } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"

const MAX_LENGTH = 2000

type ChatInputProps = {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

const ChatInput = ({
  onSend,
  disabled = false,
  placeholder = "Type your question… (Enter to send, Shift+Enter for new line)",
}: ChatInputProps) => {
  const [value, setValue] = useState("")

  const trimmed = value.trim()
  const canSend =
    trimmed.length > 0 && trimmed.length <= MAX_LENGTH && !disabled

  const submit = () => {
    if (!canSend) {
      return
    }

    onSend(trimmed)
    setValue("")
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-[#194023]/10 bg-white/80 p-3 backdrop-blur sm:p-4"
    >
      <div className="flex gap-2 sm:gap-3">
        <label className="sr-only" htmlFor="chat-message">
          Message
        </label>
        <textarea
          id="chat-message"
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          maxLength={MAX_LENGTH}
          placeholder={placeholder}
          className="min-h-[44px] flex-1 resize-none rounded-xl border border-[#194023]/15 bg-[#F3F7F2] px-3 py-2.5 font-['Inter'] text-sm text-[#163B22] placeholder:text-[#163B22]/45 focus:border-[#276132] focus:outline-none focus:ring-2 focus:ring-[#276132]/25 disabled:opacity-60 sm:text-[15px]"
        />

        <Button
          type="submit"
          disabled={!canSend}
          className="h-auto shrink-0 self-end rounded-xl bg-[#D9A404] px-3 py-2.5 font-['Inter'] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white disabled:opacity-50 sm:px-4"
        >
          <Send className="h-4 w-4 sm:mr-1" aria-hidden />
          <span className="hidden sm:inline">Send</span>
          <span className="sr-only sm:hidden">Send message</span>
        </Button>
      </div>

      {value.length > MAX_LENGTH * 0.9 && (
        <p className="mt-1.5 text-right font-['Inter'] text-xs text-[#163B22]/60">
          {value.length}/{MAX_LENGTH}
        </p>
      )}
    </form>
  )
}

export default ChatInput
