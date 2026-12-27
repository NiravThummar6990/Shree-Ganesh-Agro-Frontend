import {
  useEffect,
  useRef,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
} from "react"

import type {
  AnimatedIconHandle,
  AnimatedIconProps,
} from "@/components/ui/types"

export type AdminHeaderIcon = ForwardRefExoticComponent<
  AnimatedIconProps & RefAttributes<AnimatedIconHandle>
>

type AdminPageHeaderProps = {
  title: string
  subtitle?: ReactNode
  icon?: AdminHeaderIcon
  actions?: ReactNode
  className?: string
}

/** Minimal icon + title + subtitle header shared across all admin console pages. */
export default function AdminPageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
  className = "",
}: AdminPageHeaderProps) {
  const iconRef = useRef<AnimatedIconHandle>(null)
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    }
  }, [])

  const handleMouseEnter = () => {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current)
      tapTimerRef.current = null
    }
    iconRef.current?.startAnimation()
  }

  const handleMouseLeave = () => {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current)
      tapTimerRef.current = null
    }
    iconRef.current?.stopAnimation()
  }

  const handleClick = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    iconRef.current?.startAnimation()
    tapTimerRef.current = setTimeout(() => {
      iconRef.current?.stopAnimation()
      tapTimerRef.current = null
    }, 750)
  }

  return (
    <div
      className={`flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between ${className}`}
    >
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        {Icon && (
          <button
            type="button"
            aria-label={title}
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#276132]/20 bg-[#163B22] text-white shadow-sm transition-all duration-200 hover:bg-[#276132] hover:ring-4 hover:ring-[#D9A404]/25 active:scale-95 active:bg-[#276132] active:ring-4 active:ring-[#D9A404]/25 sm:h-13 sm:w-13"
          >
            <span className="pointer-events-none flex items-center justify-center">
              <Icon ref={iconRef} size={26} strokeWidth={2} />
            </span>
          </button>
        )}

        <div className="min-w-0">
          <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-[#163B22] sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <div className="mt-1 text-xs leading-relaxed text-[#3A3229]/75 sm:text-sm">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          {actions}
        </div>
      )}
    </div>
  )
}
