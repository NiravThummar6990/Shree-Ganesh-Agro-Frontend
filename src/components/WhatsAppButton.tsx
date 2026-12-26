import { useAppLanguage } from "@/i18n"
import { cn } from "@/lib/utils"

export const WHATSAPP_NUMBER = "917069658405"
export const WHATSAPP_DISPLAY = "+91 70696 58405"
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello Shree Ganesh Agro, I need help regarding your products."
)}`

export const STORE_PHONE_HREF = "tel:+917069658405"
export const STORE_PHONE_DISPLAY = "+91 70696 58405"
export const STORE_EMAIL = "info@shreeganeshagro.com"
export const STORE_ADDRESS_TEXT = "85GX+7VW, Dhargani, Gujarat 365630"
export const STORE_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=21.325725,71.1998879"

export const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={cn("h-6 w-6", className)}
  >
    <path d="M19.11 17.21c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.44-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27 0 1.34.98 2.64 1.11 2.82.14.18 1.92 2.93 4.65 4.11.65.28 1.16.45 1.55.57.65.21 1.24.18 1.71.11.52-.08 1.6-.65 1.83-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32ZM16.05 3C8.86 3 3 8.8 3 15.93c0 2.55.75 4.93 2.04 6.94L3.7 29l6.33-1.64c1.89 1.02 4.03 1.56 6.02 1.56 7.19 0 13.05-5.8 13.05-12.93C29.1 8.8 23.24 3 16.05 3Zm0 23.59c-1.89 0-3.79-.5-5.45-1.46l-.39-.23-3.76.97 1-3.64-.25-.39a10.42 10.42 0 0 1-1.62-5.61c0-5.78 4.74-10.49 10.47-10.49 5.78 0 10.48 4.71 10.48 10.49 0 5.78-4.7 10.36-10.48 10.36Z" />
  </svg>
)

export const WhatsAppFloatingButton = () => {
  const { t } = useAppLanguage()
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    t("whatsapp.defaultText")
  )}`

  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t("whatsapp.ariaLabel")} (${WHATSAPP_DISPLAY})`}
      title={`${t("whatsapp.tooltip")} (${WHATSAPP_DISPLAY})`}
      className="group fixed right-5 bottom-5 z-50 flex flex-row-reverse items-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] p-3.5 text-white shadow-[0_10px_28px_rgba(18,140,126,0.45)] ring-2 ring-white transition-all duration-300 hover:-translate-y-1 hover:pl-4 hover:shadow-[0_14px_32px_rgba(37,211,102,0.55)] focus-visible:ring-2 focus-visible:ring-[#D9A404] focus-visible:outline-none"
    >
      <span className="relative flex items-center justify-center">
        <span
          className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/45"
          aria-hidden
        />
        <WhatsAppIcon className="relative h-7 w-7 shrink-0" />
      </span>
      <span className="hidden max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 group-hover:mr-2.5 group-hover:max-w-44 sm:inline-block">
        {t("whatsapp.tooltip")}
      </span>
    </a>
  )
}
