import React, { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { useActiveOffers } from "@/features/products/use-products"
import { useAppLanguage } from "@/i18n"
import { optimizeCloudinaryUrl } from "@/lib/format"

interface OfferSlide {
  img: string
  title: string
  badge: string
  href: string
}

const FALLBACK_OFFERS: Array<OfferSlide & { titleGu: string }> = [
  {
    img: "/image/offer1.jpg",
    title: "Organic Fertilizer Combo",
    titleGu: "સજીવ ખાતર કોમ્બો ઓફર",
    badge: "30%",
    href: "/products?category=fertilizer",
  },
  {
    img: "/image/offer2.jpg",
    title: "Crop Care Package",
    titleGu: "પાક સંભાળ ખાસ પેકેજ",
    badge: "25%",
    href: "/products?category=fertilizer",
  },
  {
    img: "/image/offer3.jpg",
    title: "Special Seed Offer",
    titleGu: "ખાસ બિયારણ ઓફર",
    badge: "20%",
    href: "/products?category=seed",
  },
]

const AUTOPLAY_INTERVAL_MS = 3500

const OfferSlider: React.FC = () => {
  const navigate = useNavigate()
  const { data: liveOffers, isPending } = useActiveOffers()
  const { t, isGu, localizeText } = useAppLanguage()

  const slides: OfferSlide[] =
    liveOffers && liveOffers.length > 0
      ? liveOffers.map((offer) => ({
          img: optimizeCloudinaryUrl(
            offer.Product_id?.Images?.[0]?.url || "/image/offer1.jpg",
            700
          ),
          title: localizeText(offer.Title, offer.Title_gu),
          badge: `${offer.discountPercentage}% ${t("common.off")}`,
          href: offer.Product_id?.Slug
            ? `/products/${offer.Product_id.Slug}`
            : "/products",
        }))
      : FALLBACK_OFFERS.map((offer) => ({
          img: offer.img,
          title: isGu ? offer.titleGu : offer.title,
          badge: `${offer.badge} ${t("common.off")}`,
          href: offer.href,
        }))

  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const safeIndex = current >= slides.length ? 0 : current

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (isPaused || slides.length <= 1) return

    timerRef.current = setInterval(nextSlide, AUTOPLAY_INTERVAL_MS)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [nextSlide, isPaused, slides.length])

  const activeOffer = slides[safeIndex]

  return (
    <div className="flex w-full justify-center p-0.5 sm:p-2 lg:w-auto lg:min-w-[340px] xl:min-w-[390px]">
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full max-w-[380px] overflow-hidden rounded-sm border border-white/15 bg-[#EAF7DD] shadow-[0_14px_34px_rgba(0,0,0,0.28)] sm:max-w-[380px] md:max-w-[420px] lg:w-[340px] lg:shadow-[0_22px_60px_rgba(0,0,0,0.32)] xl:w-[390px]"
      >
        <div className="relative h-64 w-full sm:h-[320px] md:h-[370px] lg:h-[510px] xl:h-[550px]">
          {isPending ? (
            <div
              className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#163B22] via-[#1E4F2C] to-[#0E2916] p-3 sm:p-4 md:p-5"
              aria-hidden="true"
            >
              <Skeleton className="h-16 w-36 rounded-lg bg-white/15" />
              <div className="space-y-2.5">
                <Skeleton className="h-5 w-2/3 bg-white/20" />
                <Skeleton className="h-10 w-full rounded-full bg-[#D9A404]/50" />
              </div>
            </div>
          ) : (
            <>
              <div
                key={`${activeOffer.title}-${safeIndex}`}
                className="absolute inset-0 transition-opacity duration-300"
              >
                <img
                  src={activeOffer.img}
                  alt={activeOffer.title}
                  width={390}
                  height={550}
                  decoding="async"
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/10" />

              {/* Offer Badge */}
              <div className="absolute top-3 left-3 z-20 rounded-lg bg-white/95 px-3 py-2 shadow-lg backdrop-blur-sm sm:top-4 sm:left-4 sm:px-4 sm:py-2.5 md:top-5 md:left-5">
                <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-[#B5651D] uppercase sm:text-xs">
                  <Sparkles className="h-3 w-3 text-[#D9A404]" aria-hidden />
                  {t("home.specialOffersBadge")}
                </p>
                <h2 className="font-heading text-base font-extrabold text-[#163B22] sm:text-lg md:text-xl">
                  {activeOffer.badge}
                </h2>
                <p className="text-[10px] font-medium text-[#3A3229]/70 sm:text-xs">
                  {t("home.specialOffersTitle")}
                </p>
              </div>

              {/* Title + CTA */}
              <div className="absolute right-3 bottom-3 left-3 z-20 sm:right-4 sm:bottom-4 sm:left-4 md:right-5 md:bottom-5 md:left-5">
                <h3 className="mb-2 line-clamp-1 font-heading text-sm font-bold text-white drop-shadow sm:text-base md:text-lg">
                  {activeOffer.title}
                </h3>
                <button
                  type="button"
                  onClick={() => navigate(activeOffer.href)}
                  className="w-full rounded-full bg-[#D9A404] py-2 text-xs font-bold text-[#163B22] shadow-lg transition-all duration-200 hover:bg-[#276132] hover:text-white hover:shadow-xl active:scale-[0.98] sm:py-2.5 sm:text-sm md:text-base"
                >
                  {t("home.shopNow")}
                </button>
              </div>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous offer"
                    className="absolute top-1/2 left-2 z-20 -translate-y-1/2 rounded-full bg-white/75 p-1.5 shadow-md backdrop-blur-sm transition hover:bg-white active:scale-95 active:bg-white sm:left-3 sm:p-2.5 md:left-4 md:p-3"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 text-[#163B22] sm:h-4 sm:w-4 md:h-5 md:w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next offer"
                    className="absolute top-1/2 right-2 z-20 -translate-y-1/2 rounded-full bg-white/75 p-1.5 shadow-md backdrop-blur-sm transition hover:bg-white active:scale-95 active:bg-white sm:right-3 sm:p-2.5 md:right-4 md:p-3"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#163B22] sm:h-4 sm:w-4 md:h-5 md:w-5" />
                  </button>

                  <div className="absolute top-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5 sm:top-4">
                    {slides.map((offer, index) => (
                      <button
                        key={`${offer.title}-${index}`}
                        type="button"
                        onClick={() => setCurrent(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          safeIndex === index
                            ? "w-6 bg-[#D9A404] sm:w-8"
                            : "w-1.5 bg-white/60 hover:bg-white/90"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default OfferSlider
