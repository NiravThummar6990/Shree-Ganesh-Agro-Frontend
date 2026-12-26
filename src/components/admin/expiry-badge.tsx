import { Badge } from "@/components/ui/badge"
import { useAppLanguage } from "@/i18n"
import { getExpiryMeta } from "@/lib/format"
import { cn } from "@/lib/utils"

type ExpiryStatusBadgeProps = {
  expiryDate: string | null | undefined
  windowDays?: number
  className?: string
}

/** Displays a localized expiry countdown or expired alert pill for admin tables and cards. */
export default function ExpiryStatusBadge({
  expiryDate,
  windowDays = 30,
  className,
}: ExpiryStatusBadgeProps) {
  const { isGu } = useAppLanguage()
  const { status, daysDiff } = getExpiryMeta(expiryDate, windowDays)

  if (status === "none" || daysDiff === null) return null

  if (status === "expired") {
    const daysAgo = Math.abs(daysDiff)
    return (
      <Badge
        className={cn(
          "bg-[#C1440E]/15 text-[10px] font-semibold text-[#C1440E]",
          className
        )}
      >
        {isGu
          ? `એક્સપાયર (${daysAgo} દિવસ પહેલા)`
          : `Expired (${daysAgo}d ago)`}
      </Badge>
    )
  }

  if (status === "today") {
    return (
      <Badge
        className={cn(
          "bg-[#C1440E]/15 text-[10px] font-semibold text-[#C1440E]",
          className
        )}
      >
        {isGu ? "આજે એક્સપાયર" : "Expires Today"}
      </Badge>
    )
  }

  if (status === "soon") {
    return (
      <Badge
        className={cn(
          "bg-[#D9A404]/20 text-[10px] font-semibold text-[#8A6A00]",
          className
        )}
      >
        {isGu ? `${daysDiff} દિવસ બાકી` : `${daysDiff}d left`}
      </Badge>
    )
  }

  return (
    <Badge
      className={cn(
        "bg-[#EAF7DD] text-[10px] font-semibold text-[#276132]",
        className
      )}
    >
      {isGu ? `${daysDiff} દિવસ બાકી` : `${daysDiff}d left`}
    </Badge>
  )
}
