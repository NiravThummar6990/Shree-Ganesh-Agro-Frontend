import { useState } from "react"
import {
  Loader2,
  MessageSquarePlus,
  PanelLeftClose,
  Trash2,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import type { ChatHistoryItem } from "@/features/chat/chat.api"
import { useAppLanguage } from "@/i18n"
import { formatDateTime } from "@/lib/format"

type ChatHistorySidebarProps = {
  chats: ChatHistoryItem[]
  activeChatId: string | null
  isLoading: boolean
  onSelectChat: (chatId: string) => void
  onNewChat: () => void
  onDeleteChat: (chatId: string) => void
  onClose?: () => void
  className?: string
}

const ChatHistorySidebar = ({
  chats,
  activeChatId,
  isLoading,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onClose,
  className = "",
}: ChatHistorySidebarProps) => {
  const { t, isGu } = useAppLanguage()
  const [chatToDelete, setChatToDelete] = useState<ChatHistoryItem | null>(null)

  return (
    <aside
      className={`flex h-full min-h-0 w-full flex-col border-[#194023]/10 bg-[#EAF7DD]/40 md:border-r ${className}`}
      aria-label={t("chat.history")}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#194023]/10 px-3 py-3 sm:px-4">
        <h2 className="font-heading text-base font-semibold text-[#163B22]">
          {t("chat.history")}
        </h2>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#163B22]/70 transition hover:bg-white/60 md:hidden"
            aria-label={t("common.close")}
          >
            <PanelLeftClose className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <Button
          type="button"
          onClick={onNewChat}
          className="h-10 w-full justify-center gap-2 rounded-xl bg-[#276132] font-semibold text-white hover:bg-[#163B22]"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden />
          {t("chat.newChat")}
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3 sm:px-3">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#163B22]/70">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {t("common.loading")}
          </div>
        ) : chats.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-[#163B22]/65">
            {t("chat.noHistory")}
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {chats.map((chat) => {
              const isActive = activeChatId === chat._id

              return (
                <li
                  key={chat._id}
                  className={`group flex items-center gap-1 rounded-lg pr-1 transition ${
                    isActive
                      ? "bg-white shadow-sm ring-1 ring-[#276132]/25"
                      : "hover:bg-white/70"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectChat(chat._id)}
                    className="min-w-0 flex-1 rounded-lg px-3 py-2.5 text-left"
                  >
                    <p className="line-clamp-2 text-sm font-medium text-[#163B22]">
                      {chat.title || t("chat.newChat")}
                    </p>
                    <p className="mt-0.5 text-xs text-[#163B22]/55">
                      {formatDateTime(chat.updatedAt)}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChatToDelete(chat)}
                    className="shrink-0 rounded-lg p-2 text-[#163B22]/60 transition hover:bg-[#C1440E]/10 hover:text-[#C1440E]"
                    aria-label={t("common.delete")}
                    title={t("common.delete")}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <AlertDialog
        open={Boolean(chatToDelete)}
        onOpenChange={(open) => {
          if (!open) setChatToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isGu ? "વાતચીત કાઢી નાખવી છે?" : "Delete conversation?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{chatToDelete?.title || t("chat.newChat")}&rdquo;
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (chatToDelete) {
                  onDeleteChat(chatToDelete._id)
                  setChatToDelete(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  )
}

export default ChatHistorySidebar
