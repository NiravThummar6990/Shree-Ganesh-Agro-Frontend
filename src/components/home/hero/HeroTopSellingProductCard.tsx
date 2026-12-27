import React, { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
import type { AnimatedIconHandle } from "@/components/ui/types"

import { useAppLanguage } from "@/i18n"

interface TopSellingProductCardProps {
  slug?: string
  img: string
  name: string
  price: number
  originalPrice?: number
  unit?: string
  category?: string
  rating?: number
  discount?: number
  soldCount?: number
  inStock?: boolean
  onAddToCart?: () => void
  actionHref?: string
  actionLabel?: string
}

const HeroTopSellingProductCard: React.FC<TopSellingProductCardProps> = ({
  slug,
  img,
  name,
  price,
  originalPrice,
  unit,
  category,
  discount,
  rating,
  soldCount,
  inStock = true,
  onAddToCart,
  actionHref,
  actionLabel,
}) => {
  const { t, isGu } = useAppLanguage()
  const cartIconRef = useRef<AnimatedIconHandle>(null)
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    }
  }, [])

  const triggerCartClick = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    cartIconRef.current?.startAnimation()
    tapTimerRef.current = setTimeout(() => {
      cartIconRef.current?.stopAnimation()
      tapTimerRef.current = null
    }, 650)
    onAddToCart?.()
  }
  const resolvedActionLabel = actionLabel ?? t("products.viewDetails")
  const computedDiscount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null

  const discountPercent = discount ?? computedDiscount
  const detailHref = slug ? `/products/${slug}` : undefined

  const imageContent = (
    <div className="relative h-28 w-full shrink-0 overflow-hidden bg-[#FAF3E4] sm:h-32 md:h-36">
      <img
        src={img}
        alt={name}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 group-active:scale-105 ${
          inStock ? "" : "opacity-60 grayscale-[30%]"
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-black/28 to-transparent" />

      {/* Top Left: Best Seller + Real Sold Count */}
      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#163B22]/90 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-[#FAF3E4] shadow-xs backdrop-blur-sm sm:text-[10px]">
        <Star className="h-2.5 w-2.5 fill-[#D9A404] text-[#D9A404]" aria-hidden />
        {soldCount && soldCount > 0
          ? isGu
            ? `શ્રેષ્ઠ · ${soldCount}`
            : `Top · ${soldCount} sold`
          : isGu
            ? "શ્રેષ્ઠ"
            : "Top Pick"}
      </span>

      {/* Top Right: Discount or Rating */}
      {discountPercent ? (
        <Badge className="absolute top-2 right-2 rounded-full bg-[#C1440E] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
          {discountPercent}% {t("common.off")}
        </Badge>
      ) : rating !== undefined ? (
        <div className="absolute top-2 right-2 flex items-center gap-0.5 rounded-full bg-white/95 px-1.5 py-0.5 shadow-xs backdrop-blur-sm">
          <Star className="h-2.5 w-2.5 fill-[#D9A404] text-[#D9A404]" aria-hidden />
          <span className="font-mono text-[10px] font-semibold text-[#163B22]">
            {rating.toFixed(1)}
          </span>
        </div>
      ) : null}

      {/* Bottom: Category / Stock Status */}
      {category && (
        <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#163B22] shadow-xs backdrop-blur-sm">
          {category}
        </span>
      )}

      {!inStock && (
        <Badge className="absolute right-2 bottom-2 bg-[#163B22]/90 px-2 py-0.5 text-[9px] font-semibold text-white">
          {t("common.outOfStock")}
        </Badge>
      )}
    </div>
  )

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#276132]/12 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#276132]/30 hover:shadow-[0_10px_24px_rgba(22,59,34,0.12)] active:scale-[0.985] active:border-[#276132]/30 active:shadow-[0_10px_24px_rgba(22,59,34,0.12)]">
      {detailHref ? (
        <Link to={detailHref} aria-label={`View ${name}`} className="block">
          {imageContent}
        </Link>
      ) : (
        imageContent
      )}

      <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3">
        <div>
          {detailHref ? (
            <Link to={detailHref} className="block">
              <h3 className="line-clamp-1 font-heading text-xs font-bold leading-snug text-[#163B22] transition-colors group-hover:text-[#276132] sm:text-sm">
                {name}
              </h3>
            </Link>
          ) : (
            <h3 className="line-clamp-1 font-heading text-xs font-bold leading-snug text-[#163B22] sm:text-sm">
              {name}
            </h3>
          )}
        </div>

        <div
          className={`border-t border-dashed border-[#276132]/12 pt-2 ${
            !onAddToCart && actionHref
              ? "flex flex-col gap-2"
              : "flex items-center justify-between gap-2"
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
              <span className="whitespace-nowrap font-mono text-sm font-bold text-[#163B22] sm:text-base">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="whitespace-nowrap font-mono text-[10px] text-[#3A3229]/45 line-through">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
            {unit && (
              <span className="block truncate font-['Inter'] text-[10px] font-medium text-[#3A3229]/60">
                / {unit}
              </span>
            )}
          </div>

          {onAddToCart ? (
            <Button
              type="button"
              disabled={!inStock}
              onClick={triggerCartClick}
              onMouseEnter={() => cartIconRef.current?.startAnimation()}
              onMouseLeave={() => cartIconRef.current?.stopAnimation()}
              aria-label={
                inStock ? `Add ${name} to cart` : `${name} is out of stock`
              }
              className="h-8 w-8 shrink-0 rounded-lg bg-[#D9A404] p-0 font-bold text-[#163B22] shadow-xs transition-all hover:bg-[#276132] hover:text-white active:scale-95 active:bg-[#276132] active:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:w-9"
            >
              <span className="pointer-events-none flex items-center justify-center">
                <ShoppingCartIcon ref={cartIconRef} size={17} />
              </span>
            </Button>
          ) : actionHref ? (
            <Link
              to={actionHref}
              className="inline-flex h-8 w-full items-center justify-center rounded-lg border border-[#276132]/25 bg-[#F3F7F2] px-2.5 text-[11px] font-bold text-[#163B22] transition-all hover:bg-[#163B22] hover:text-white active:scale-[0.98] active:bg-[#163B22] active:text-white"
            >
              {resolvedActionLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default HeroTopSellingProductCard
