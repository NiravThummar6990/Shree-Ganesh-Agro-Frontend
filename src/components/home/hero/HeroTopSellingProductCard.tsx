import React from "react"
import { Link } from "react-router-dom"
import { Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"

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
  actionLabel = "View Details",
}) => {
  const computedDiscount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null

  const discountPercent = discount ?? computedDiscount
  const detailHref = slug ? `/products/${slug}` : undefined

  const imageContent = (
    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#FAF3E4]">
      <img
        src={img}
        alt={name}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
          inStock ? "" : "opacity-60 grayscale-[30%]"
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 via-black/5 to-transparent" />

      {/* Top Left: Best Seller + Real Sold Count */}
      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#163B22]/90 px-2.5 py-0.5 font-['Inter'] text-[10px] font-semibold tracking-wide text-[#FAF3E4] shadow-xs backdrop-blur-sm">
        <Star className="h-2.5 w-2.5 fill-[#D9A404] text-[#D9A404]" aria-hidden />
        {soldCount && soldCount > 0 ? `Top Seller · ${soldCount} sold` : "Top Pick"}
      </span>

      {/* Top Right: Discount or Rating */}
      {discountPercent ? (
        <Badge className="absolute top-2.5 right-2.5 rounded-full bg-[#C1440E] px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
          {discountPercent}% OFF
        </Badge>
      ) : rating !== undefined ? (
        <div className="absolute top-2.5 right-2.5 flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 shadow-xs backdrop-blur-sm">
          <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" aria-hidden />
          <span className="font-mono text-[11px] font-semibold text-[#163B22]">
            {rating.toFixed(1)}
          </span>
        </div>
      ) : null}

      {/* Bottom: Category / Stock Status */}
      {category && (
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 font-['Inter'] text-[10px] font-semibold text-[#163B22] shadow-xs backdrop-blur-sm">
          {category}
        </span>
      )}

      {!inStock && (
        <Badge className="absolute right-2.5 bottom-2.5 bg-[#163B22]/90 text-[10px] font-semibold text-white">
          Out of Stock
        </Badge>
      )}
    </div>
  )

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_6px_22px_rgba(22,59,34,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#276132]/30 hover:shadow-[0_16px_34px_rgba(22,59,34,0.14)]">
      {detailHref ? (
        <Link to={detailHref} aria-label={`View ${name}`} className="block">
          {imageContent}
        </Link>
      ) : (
        imageContent
      )}

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
        <div>
          {detailHref ? (
            <Link to={detailHref} className="block">
              <h3 className="line-clamp-2 min-h-[2.5rem] font-heading text-sm font-bold leading-snug text-[#163B22] transition-colors group-hover:text-[#276132] sm:text-base">
                {name}
              </h3>
            </Link>
          ) : (
            <h3 className="line-clamp-2 min-h-[2.5rem] font-heading text-sm font-bold leading-snug text-[#163B22] sm:text-base">
              {name}
            </h3>
          )}
        </div>

        <div className="space-y-3 border-t border-dashed border-[#276132]/15 pt-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-base font-bold text-[#163B22] sm:text-lg">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="font-mono text-xs text-[#3A3229]/45 line-through">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
            {unit && (
              <span className="font-['Inter'] text-[11px] font-medium text-[#3A3229]/65">
                / {unit}
              </span>
            )}
          </div>

          {onAddToCart ? (
            <Button
              type="button"
              disabled={!inStock}
              onClick={onAddToCart}
              aria-label={
                inStock ? `Add ${name} to cart` : `${name} is out of stock`
              }
              className="h-9 w-full gap-1.5 rounded-xl bg-[#D9A404] font-['Inter'] text-xs font-bold text-[#163B22] shadow-xs transition-colors hover:bg-[#276132] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <ShoppingCartIcon size={17} />
              <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
            </Button>
          ) : actionHref ? (
            <Link
              to={actionHref}
              className="flex h-9 w-full items-center justify-center rounded-xl border border-[#276132]/25 bg-[#F3F7F2] font-['Inter'] text-xs font-bold text-[#163B22] transition-colors hover:bg-[#163B22] hover:text-white sm:text-sm"
            >
              {actionLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default HeroTopSellingProductCard
