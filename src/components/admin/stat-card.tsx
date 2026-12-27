import type { ReactNode } from "react"
import { Link } from "react-router-dom"

export type AccentTone =
  | "green"
  | "gold"
  | "teal"
  | "blue"
  | "purple"
  | "emerald"
  | "terracotta"
  | "red"

export type StatCardProps = {
  label: string
  value: string | number
  hint?: string
  to?: string
  icon: ReactNode
  accent: AccentTone
}

const accentStyles: Record<
  AccentTone,
  { border: string; iconBg: string; iconText: string; valueText: string }
> = {
  green: {
    border: "border-l-[#276132]",
    iconBg: "bg-[#276132]/12",
    iconText: "text-[#276132]",
    valueText: "text-[#276132]",
  },
  gold: {
    border: "border-l-[#D9A404]",
    iconBg: "bg-[#D9A404]/15",
    iconText: "text-[#B88600]",
    valueText: "text-[#B88600]",
  },
  teal: {
    border: "border-l-[#0D9488]",
    iconBg: "bg-[#0D9488]/12",
    iconText: "text-[#0F766E]",
    valueText: "text-[#0F766E]",
  },
  blue: {
    border: "border-l-[#2563EB]",
    iconBg: "bg-[#2563EB]/12",
    iconText: "text-[#1D4ED8]",
    valueText: "text-[#1D4ED8]",
  },
  purple: {
    border: "border-l-[#7C3AED]",
    iconBg: "bg-[#7C3AED]/12",
    iconText: "text-[#6D28D9]",
    valueText: "text-[#6D28D9]",
  },
  emerald: {
    border: "border-l-[#16A34A]",
    iconBg: "bg-[#16A34A]/12",
    iconText: "text-[#15803D]",
    valueText: "text-[#15803D]",
  },
  terracotta: {
    border: "border-l-[#B5651D]",
    iconBg: "bg-[#B5651D]/12",
    iconText: "text-[#B5651D]",
    valueText: "text-[#B5651D]",
  },
  red: {
    border: "border-l-[#C1440E]",
    iconBg: "bg-[#C1440E]/12",
    iconText: "text-[#C1440E]",
    valueText: "text-[#C1440E]",
  },
}

/** Shared KPI summary card used across admin analytics and management views. */
export default function StatCard({
  label,
  value,
  hint,
  to,
  icon,
  accent,
}: StatCardProps) {
  const styles = accentStyles[accent]

  const card = (
    <div
      className={`flex h-full items-center gap-2.5 rounded-lg border border-[#276132]/12 border-l-4 ${styles.border} bg-white px-3 py-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] active:shadow-md sm:gap-4 sm:px-4 sm:py-4`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md sm:h-12 sm:w-12 ${styles.iconBg} ${styles.iconText}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold tracking-wider text-[#3A3229]/70 uppercase sm:text-[11px]">
          {label}
        </p>

        <p
          className={`mt-0.5 truncate font-heading text-lg font-bold sm:text-2xl lg:text-[26px] ${styles.valueText}`}
        >
          {value}
        </p>

        {hint && (
          <p className="mt-0.5 truncate text-[10px] text-[#3A3229]/55 sm:text-[11px]">
            {hint}
          </p>
        )}
      </div>
    </div>
  )

  return to ? (
    <Link
      to={to}
      className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276132]"
    >
      {card}
    </Link>
  ) : (
    card
  )
}
