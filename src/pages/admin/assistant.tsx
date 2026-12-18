import { Bot, Languages } from "lucide-react"

import ChatAssistantWorkspace from "@/components/chat/ChatAssistantWorkspace"
import { Badge } from "@/components/ui/badge"

const AdminAssistant = () => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#163B22] text-white">
              <Bot className="h-4 w-4" aria-hidden />
            </div>
            <h1 className="font-['Lora'] text-xl font-bold text-[#163B22] sm:text-2xl">
              Admin AI Assistant
            </h1>
          </div>
          <p className="font-['Inter'] text-xs text-[#3A3229]/75 sm:text-sm">
            Draft product descriptions, plan seasonal offers, get crop &amp; inventory tips, or write customer replies in English, Gujarati, or Hindi.
          </p>
        </div>

        <Badge
          variant="outline"
          className="gap-1.5 border-[#194023]/20 bg-[#EAF7DD]/70 px-3 py-1 font-['Inter'] text-xs font-medium text-[#163B22]"
        >
          <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
          English • ગુજરાતી • हिन्दी
        </Badge>
      </div>

      <ChatAssistantWorkspace
        variant="admin"
        className="h-[calc(100dvh-13.5rem)] min-h-[420px] max-h-[700px]"
      />
    </div>
  )
}

export default AdminAssistant
