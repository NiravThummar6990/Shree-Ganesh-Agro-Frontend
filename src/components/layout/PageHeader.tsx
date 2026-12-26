import type { ReactNode } from "react"

type PageHeaderProps = {
  eyebrow: string
  eyebrowIcon?: ReactNode
  title: string
  subtitle?: string
  meta?: ReactNode
  badge?: ReactNode
  actions?: ReactNode
  className?: string
}

export default function PageHeader({
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  meta,
  badge,
  actions,
  className = "mb-8 sm:mb-10",
}: PageHeaderProps) {
  return (
    <div className={`mx-auto max-w-3xl pt-1 text-center ${className}`}>
      <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#B5651D]/25 bg-[#FAF3E4] px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase sm:text-xs">
        {eyebrowIcon}
        {eyebrow}
      </span>

      <h1 className="mb-4 font-heading text-3xl leading-tight font-semibold text-[#163B22] sm:text-4xl lg:text-5xl">
        {title}
      </h1>

      <div
        className="mx-auto mb-4 flex items-center justify-center gap-2 sm:mb-5"
        aria-hidden="true"
      >
        <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
        <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
        <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
        <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
        <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
      </div>

      {subtitle && (
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
          {subtitle}
        </p>
      )}

      {meta && <div className="mt-2">{meta}</div>}

      {badge && <div className="mt-4 flex justify-center">{badge}</div>}

      {actions && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </div>
  )
}
