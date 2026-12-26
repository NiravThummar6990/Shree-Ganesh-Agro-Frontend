import {
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { Camera, ImagePlus, Send, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import type { AttachedChatPhoto } from "@/context/chat-context"
import { useAppLanguage } from "@/i18n"

const MAX_LENGTH = 2000
const MAX_IMAGE_BYTES = 8 * 1024 * 1024

type ChatInputProps = {
  onSend: (message: string, imageFile?: File | null) => void
  attachedPhoto: AttachedChatPhoto | null
  onSelectPhoto: (file: File | null) => void
  onOpenCamera?: () => void
  value?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  placeholder?: string
  showPhotoControls?: boolean
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const ChatInput = ({
  onSend,
  attachedPhoto,
  onSelectPhoto,
  onOpenCamera,
  value: controlledValue,
  onValueChange,
  disabled = false,
  placeholder,
  showPhotoControls = true,
}: ChatInputProps) => {
  const { t } = useAppLanguage()
  const [internalValue, setInternalValue] = useState("")
  const value = controlledValue ?? internalValue
  const setValue = (next: string) => {
    if (onValueChange) onValueChange(next)
    else setInternalValue(next)
  }
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const trimmed = value.trim()
  const hasPhoto = Boolean(attachedPhoto)
  const canSend =
    (trimmed.length > 0 || hasPhoto) &&
    trimmed.length <= MAX_LENGTH &&
    !disabled

  const handleFilePicked = (file?: File | null) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error(t("chat.invalidImageType"))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t("chat.imageTooLarge"))
      return
    }
    onSelectPhoto(file)
  }

  const submit = () => {
    if (!canSend) {
      return
    }

    onSend(trimmed, attachedPhoto?.file ?? null)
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

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!showPhotoControls || disabled) return
    const items = event.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const pastedFile = item.getAsFile()
        if (pastedFile) {
          event.preventDefault()
          handleFilePicked(pastedFile)
          break
        }
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-[#194023]/10 bg-white/85 p-3 backdrop-blur sm:p-4"
    >
      {showPhotoControls && (
        <>
          <input
            ref={fileInputRef}
            id="chat-photo-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleFilePicked(e.target.files?.[0] ?? null)
              e.target.value = ""
            }}
          />
          <input
            ref={cameraInputRef}
            id="chat-photo-camera"
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null
              e.target.value = ""
              if (!file) return
              if (!file.type.startsWith("image/")) {
                toast.error(t("chat.invalidImageType"))
                return
              }
              if (file.size > MAX_IMAGE_BYTES) {
                toast.error(t("chat.imageTooLarge"))
                return
              }
              onSend(trimmed, file)
              setValue("")
            }}
          />
        </>
      )}

      {attachedPhoto && (
        <div className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-[#276132]/20 bg-[#EAF7DD]/65 p-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={attachedPhoto.previewUrl}
              alt={t("chat.photoAttached")}
              className="h-12 w-12 shrink-0 rounded-lg border border-[#276132]/20 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#163B22]">
                {t("chat.photoAttached")}
              </p>
              <p className="truncate text-[11px] text-[#3A3229]/70">
                {attachedPhoto.file.name} ·{" "}
                {formatBytes(attachedPhoto.file.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectPhoto(null)}
            aria-label={t("common.clear")}
            className="rounded-lg p-1.5 text-[#3A3229]/70 transition hover:bg-white hover:text-[#C1440E] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 sm:gap-2.5">
        {showPhotoControls && (
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={() =>
                onOpenCamera ? onOpenCamera() : cameraInputRef.current?.click()
              }
              title={t("chat.takePhoto")}
              aria-label={t("chat.takePhoto")}
              className="h-11 rounded-xl border-[#276132]/25 bg-[#F3F7F2] px-2.5 text-[#163B22] hover:border-[#276132] hover:bg-[#EAF7DD] sm:px-3"
            >
              <Camera className="h-4 w-4 text-[#276132] sm:mr-1.5" aria-hidden />
              <span className="hidden text-xs font-semibold lg:inline">
                {t("chat.takePhoto")}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              title={t("chat.uploadPhoto")}
              aria-label={t("chat.uploadPhoto")}
              className="h-11 rounded-xl border-[#276132]/25 bg-[#F3F7F2] px-2.5 text-[#163B22] hover:border-[#276132] hover:bg-[#EAF7DD] sm:px-3"
            >
              <ImagePlus
                className="h-4 w-4 text-[#276132] sm:mr-1.5"
                aria-hidden
              />
              <span className="hidden text-xs font-semibold lg:inline">
                {t("chat.uploadPhoto")}
              </span>
            </Button>
          </div>
        )}

        <label className="sr-only" htmlFor="chat-message">
          Message
        </label>
        <textarea
          id="chat-message"
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          disabled={disabled}
          maxLength={MAX_LENGTH}
          placeholder={placeholder ?? t("chat.placeholder")}
          className="min-h-[44px] flex-1 resize-none rounded-xl border border-[#194023]/15 bg-[#F3F7F2] px-3 py-2.5 text-sm text-[#163B22] placeholder:text-[#163B22]/45 focus:border-[#276132] focus:outline-none focus:ring-2 focus:ring-[#276132]/25 disabled:opacity-60 sm:text-[15px]"
        />

        <Button
          type="submit"
          disabled={!canSend}
          className="h-11 shrink-0 self-end rounded-xl bg-[#D9A404] px-3.5 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white disabled:opacity-50 sm:px-4"
        >
          <Send className="h-4 w-4 sm:mr-1" aria-hidden />
          <span className="hidden sm:inline">{t("chat.send")}</span>
          <span className="sr-only sm:hidden">{t("chat.send")}</span>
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
