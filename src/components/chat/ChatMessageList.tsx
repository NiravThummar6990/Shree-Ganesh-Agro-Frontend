import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  Bot,
  ExternalLink,
  Loader2,
  PackageCheck,
  UserRound,
  ZoomIn,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ChatMessage } from "@/features/chat/chat.api"
import { useAppLanguage } from "@/i18n"
import { formatPrice } from "@/lib/format"

type ChatMessageListProps = {
  messages: ChatMessage[]
  isWaitingForReply: boolean
}

const ChatMessageList = ({
  messages,
  isWaitingForReply,
}: ChatMessageListProps) => {
  const { t, localizeText, localizeUnit } = useAppLanguage()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const prevStateRef = useRef<{ count: number; waiting: boolean } | null>(null)
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null)

  useEffect(() => {
    const prev = prevStateRef.current
    prevStateRef.current = {
      count: messages.length,
      waiting: isWaitingForReply,
    }

    // Do not auto-scroll on initial page visit/load; only scroll the inner
    // message box when a new message or reply arrives while the user is here.
    if (!prev) return
    const grew = messages.length > prev.count && prev.count > 0
    const startedWaiting = isWaitingForReply && !prev.waiting
    if (!grew && !startedWaiting) return

    const container = scrollContainerRef.current
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [messages.length, isWaitingForReply])

  if (messages.length === 0 && !isWaitingForReply) {
    return (
      <div className="flex min-h-[240px] flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:min-h-[270px] sm:px-6 sm:py-12">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
          <Bot className="h-6 w-6" aria-hidden />
        </div>
        <p className="font-heading text-lg font-semibold text-[#163B22] sm:text-xl">
          {t("chat.emptyCustomerTitle")}
        </p>
        <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#163B22]/75 sm:text-sm">
          {t("chat.emptyCustomerDesc")}
        </p>
      </div>
    )
  }

  return (
    <>
      <div
        ref={scrollContainerRef}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-6 sm:px-6"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map((message, index) => {
          const isUser = message.role === "user"
          const textContent = message.content?.trim()

          return (
            <div
              key={`${message.role}-${index}-${(textContent || message.imageUrl || "").slice(0, 24)}`}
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
                {message.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setZoomedImageUrl(message.imageUrl!)}
                    className={`group relative block overflow-hidden rounded-xl border border-white/20 ${
                      textContent ? "mb-2" : ""
                    }`}
                  >
                    <img
                      src={message.imageUrl}
                      alt={t("chat.photoSentFallback")}
                      className="max-h-56 w-auto max-w-full rounded-xl object-cover"
                    />
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white opacity-90 transition group-hover:opacity-100">
                      <ZoomIn className="h-3 w-3" aria-hidden />
                    </span>
                  </button>
                )}

                {textContent ? (
                  <p className="whitespace-pre-wrap break-words">
                    {textContent}
                  </p>
                ) : (
                  message.imageUrl && (
                    <p className="mt-1 text-xs italic opacity-85">
                      {t("chat.photoSentFallback")}
                    </p>
                  )
                )}

                {!isUser &&
                  message.recommendedProducts &&
                  message.recommendedProducts.length > 0 && (
                    <div className="mt-3 border-t border-[#276132]/15 pt-3">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#276132] uppercase">
                        <PackageCheck
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden
                        />
                        {t("chat.recommendedProductsTitle")}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {message.recommendedProducts.map((product, pIdx) => {
                          const displayName = localizeText(
                            product.name,
                            product.nameGu
                          )
                          const displayUnit = localizeUnit(
                            product.unit,
                            product.unitGu
                          )
                          return (
                            <Link
                              key={`${product.slug}-${pIdx}`}
                              to={`/products/${product.slug}`}
                              className="group flex items-center gap-2.5 rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/80 p-2 transition hover:border-[#276132]/40 hover:bg-[#EAF7DD]"
                            >
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={displayName}
                                  className="h-12 w-12 shrink-0 rounded-lg border border-[#276132]/15 bg-white object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#EAF7DD] text-xs font-bold text-[#163B22]">
                                  {displayName.charAt(0)}
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-1 text-xs font-semibold text-[#163B22] group-hover:text-[#276132]">
                                  {displayName}
                                </p>
                                <p className="text-[11px] font-medium text-[#276132]">
                                  {formatPrice(product.price)} / {displayUnit}
                                </p>
                                <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#B5651D]">
                                  {t("chat.viewProduct")}
                                  <ExternalLink
                                    className="h-2.5 w-2.5"
                                    aria-hidden
                                  />
                                </span>
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  )}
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
              <span>{t("chat.thinking")}</span>
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(zoomedImageUrl)}
        onOpenChange={(open) => {
          if (!open) setZoomedImageUrl(null)
        }}
      >
        <DialogContent className="max-w-2xl p-3">
          <DialogHeader>
            <DialogTitle className="font-heading text-sm text-[#163B22]">
              {t("chat.photoAttached")}
            </DialogTitle>
          </DialogHeader>
          {zoomedImageUrl && (
            <img
              src={zoomedImageUrl}
              alt={t("chat.photoAttached")}
              className="max-h-[75vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ChatMessageList
