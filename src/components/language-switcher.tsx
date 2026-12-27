import { Languages } from "lucide-react"

import { useAppLanguage } from "@/i18n"
import { cn } from "@/lib/utils"

interface LanguageSwitcherProps {
  variant?: "storefront" | "admin" | "compact"
  className?: string
}

export function LanguageSwitcher({
  variant = "storefront",
  className,
}: LanguageSwitcherProps) {
  const { lang, setLanguage, t } = useAppLanguage()

  const isStorefront = variant === "storefront"
  const isCompact = variant === "compact"

  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className={cn(
        "inline-flex items-center rounded-full border p-0.5 text-xs font-medium transition-colors",
        isStorefront
          ? "border-white/25 bg-[#112E1A]/90 text-white"
          : "border-[#D5E2D3] bg-[#F3F7F2] text-[#163B22]",
        className
      )}
    >
      {!isCompact && (
        <Languages
          className={cn(
            "ml-2 mr-1 size-3.5 shrink-0",
            isStorefront ? "text-[#D9A404]" : "hidden text-[#276132] sm:block"
          )}
          aria-hidden="true"
        />
      )}
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "rounded-full px-2 py-1 transition-all sm:px-2.5",
          lang === "en"
            ? isStorefront
              ? "bg-[#D9A404] font-semibold text-[#163B22] shadow-xs"
              : "bg-[#163B22] font-semibold text-white shadow-xs"
            : isStorefront
              ? "text-white/80 hover:text-white"
              : "text-[#5C5346] hover:text-[#163B22]"
        )}
      >
        {isCompact ? "EN" : "EN"}
      </button>
      <button
        type="button"
        onClick={() => setLanguage("gu")}
        aria-pressed={lang === "gu"}
        className={cn(
          "rounded-full px-2 py-1 transition-all sm:px-2.5",
          lang === "gu"
            ? isStorefront
              ? "bg-[#D9A404] font-semibold text-[#163B22] shadow-xs"
              : "bg-[#163B22] font-semibold text-white shadow-xs"
            : isStorefront
              ? "text-white/80 hover:text-white"
              : "text-[#5C5346] hover:text-[#163B22]"
        )}
      >
        {"ગુજરાતી"}
      </button>
    </div>
  )
}
