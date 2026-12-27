import { useNavigate } from "react-router-dom"
import { ArrowRight, Bot, ShieldCheck, Star, TrendingUp, Truck } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import HeroHeading from "@/components/home/hero/HeroHeading"
import HeroSubHeading from "@/components/home/hero/HeroSubHeading"
import OfferSlider from "@/components/home/hero/OfferSlider"
import HeroTopSellingProductCard from "@/components/home/hero/HeroTopSellingProductCard"
import HeroProductCard from "@/components/home/hero/HeroProductCard"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/context/cart-context"
import { useIsAdmin } from "@/features/auth/useCurrentUser"
import { useProducts } from "@/features/products/use-products"
import { useAppLanguage } from "@/i18n"

const HERO_PRODUCT_COUNT = 4
const BEST_SELLER_COUNT = 5

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    titleKey: "home.trustQualityTitle",
    descKey: "home.trustQualityDesc",
    accent: "bg-[#EAF7DD] text-[#276132]",
  },
  {
    icon: Truck,
    titleKey: "home.trustDeliveryTitle",
    descKey: "home.trustDeliveryDesc",
    accent: "bg-[#FAF3E4] text-[#B5651D]",
  },
  {
    icon: Star,
    titleKey: "home.trustPriceTitle",
    descKey: "home.trustPriceDesc",
    accent: "bg-[#EAF7DD] text-[#163B22]",
  },
  {
    icon: Bot,
    titleKey: "home.trustSupportTitle",
    descKey: "home.trustSupportDesc",
    accent: "bg-[#FAF3E4] text-[#8A6A00]",
  },
] as const

const Home = () => {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const isAdmin = useIsAdmin()
  const { t, localizeText, localizeUnit } = useAppLanguage()

  // Live featured products for the hero cards
  const { data: heroData, isPending: isHeroPending } = useProducts({
    featured: true,
    limit: HERO_PRODUCT_COUNT,
  })

  // Real best sellers ranked by actual customer order quantities
  const { data, isPending } = useProducts({
    sort: "bestselling",
    limit: BEST_SELLER_COUNT,
  })

  const heroProducts = heroData?.products ?? []
  const bestSellers = data?.products ?? []

  return (
    <MotionConfig reducedMotion="user">
      {/* Hero Banner: Mobile = Heading -> OfferSlider -> 4 Cards; Desktop (lg+) = Left (Heading + 4 Cards) | Right (OfferSlider) */}
      <div className="relative mt-[-2px] overflow-hidden border border-[#276132] bg-[url('/image/bg.jpg')] bg-cover bg-center bg-no-repeat px-3 py-5 sm:px-5 sm:py-6 md:px-6 lg:px-8 lg:py-8">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/15" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="relative mx-auto grid min-h-[calc(100vh-120px)] max-w-7xl grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-8 lg:gap-y-6 xl:gap-x-12">
          {/* 1. Heading & Subheading */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="order-1 flex w-full min-w-0 flex-col items-center text-center lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end lg:text-left"
          >
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#EAF7DD] uppercase backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D0FFAF]" />
              {t("home.heroBadge")}
            </span>
    
            <HeroHeading />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
              className="mt-3 sm:mt-4"
            >
              <HeroSubHeading />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18, ease: "easeOut" }}
              className="mt-4 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start"
            >
              <Button
                type="button"
                onClick={() => navigate("/products")}
                className="gap-1.5 rounded-full bg-[#D9A404] px-5 py-2.5 text-xs font-bold text-[#163B22] shadow-md transition hover:bg-white sm:text-sm"
              >
                {t("home.exploreProducts")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </motion.div>

          {/* 2. Offer Slider (sits right under Heading on Mobile/Tablet, Right Column on Desktop) */}
          <div className="order-2 w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-auto">
            <OfferSlider />
          </div>

          {/* 3. 4 Featured Hero Cards (2x2 on Mobile, 4-row on md+) */}
          <div className="order-3 grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-4 lg:col-start-1 lg:row-start-2 lg:self-start">
            {isHeroPending &&
              Array.from({ length: HERO_PRODUCT_COUNT }, (_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col overflow-hidden rounded-sm bg-white/95 shadow-md"
                  aria-hidden="true"
                >
                  <Skeleton className="h-24 w-full rounded-none bg-[#EAF2E7] sm:h-28 md:h-32" />
                  <div className="space-y-2 p-2.5">
                    <Skeleton className="mx-auto h-3.5 w-3/4 bg-[#EAF2E7]" />
                    <Skeleton className="mx-auto h-2.5 w-full bg-[#F3F7F2]" />
                    <Skeleton className="h-7 w-full rounded-full bg-[#D9E7D5]" />
                  </div>
                </div>
              ))}

            {heroProducts.map((product, index) => {
              const productName = localizeText(product.name, product.nameGu)
              const productDesc = localizeText(
                product.description,
                product.descriptionGu
              )
              const productCat = localizeText(product.category, product.categoryGu)
              const productUnit = localizeUnit(product.unit, product.unitGu)
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.12 + index * 0.07,
                    ease: "easeOut",
                  }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  className="h-full"
                >
                  <HeroProductCard
                    img={product.image}
                    name={productName}
                    description={
                      productDesc ||
                      `₹${product.price.toLocaleString("en-IN")} / ${productUnit}`
                    }
                    badge={
                      product.discountPercentage
                        ? `${product.discountPercentage}% ${t("common.off")}`
                        : productCat
                    }
                    badgeColor={
                      product.discountPercentage
                        ? "red"
                        : index % 2 === 0
                          ? "yellow"
                          : "green"
                    }
                    buttonLabel={`₹${product.price.toLocaleString("en-IN")} · ${t("common.view")}`}
                    onButtonClick={() => navigate(`/products/${product.slug}`)}
                    className="h-full"
                  />
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Why Farmers Trust Us Strip */}
      <section className="border-b border-[#276132]/10 bg-white px-3 py-6 sm:px-5 md:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {TRUST_HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.titleKey}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex items-start gap-3 rounded-xl border border-[#276132]/10 bg-[#F3F7F2]/70 p-3 sm:p-4"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${item.accent}`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading text-xs font-bold text-[#163B22] sm:text-sm">
                    {t(item.titleKey)}
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#3A3229]/70 sm:text-xs">
                    {t(item.descKey)}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="w-full bg-[#F3F7F2] px-3 py-10 sm:px-5 sm:py-14 md:px-8 md:py-16">
        <div className="mx-auto w-full max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="mx-auto mb-8 max-w-3xl text-center sm:mb-10"
          >
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#B5651D]/25 bg-[#FAF3E4] px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase sm:text-xs">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden />
              {t("home.topSellingBadge")}
            </span>

            <h2 className="mb-4 font-heading text-3xl leading-tight font-semibold text-[#163B22] sm:text-4xl lg:text-5xl">
              {t("home.bestSellersTitle")}
            </h2>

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

            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
              {t("home.bestSellersSubtitle")}
            </p>
          </motion.div>

          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
            aria-busy={isPending}
          >
            {isPending &&
              Array.from({ length: BEST_SELLER_COUNT }, (_, index) => (
                <div
                  key={index}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#276132]/10 bg-white shadow-xs"
                  aria-hidden="true"
                >
                  <Skeleton className="h-28 w-full rounded-none bg-[#EAF2E7] sm:h-32 md:h-36" />
                  <div className="space-y-2 p-2.5 sm:p-3">
                    <Skeleton className="h-4 w-4/5 bg-[#EAF2E7]" />
                    <div className="flex items-center justify-between border-t border-dashed border-[#276132]/12 pt-2">
                      <Skeleton className="h-4 w-16 bg-[#EAF2E7]" />
                      <Skeleton className="h-8 w-8 rounded-lg bg-[#F6E9BA]" />
                    </div>
                  </div>
                </div>
              ))}

            {bestSellers.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                whileTap={{ scale: 0.985 }}
                className="h-full"
              >
                <HeroTopSellingProductCard
                  slug={product.slug}
                  img={product.image}
                  name={localizeText(product.name, product.nameGu)}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  discount={product.discountPercentage}
                  unit={localizeUnit(product.unit, product.unitGu)}
                  category={localizeText(product.category, product.categoryGu)}
                  soldCount={product.soldCount}
                  rating={
                    product.reviewCount && product.reviewCount > 0
                      ? product.averageRating
                      : undefined
                  }
                  inStock={product.inStock}
                  onAddToCart={isAdmin ? undefined : () => addToCart(product)}
                  actionHref={isAdmin ? `/products/${product.slug}` : undefined}
                />
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.35 }}
            className="mt-8 flex justify-center sm:mt-10"
          >
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/products")}
              className="rounded-full border-2 border-dashed border-[#194023] bg-transparent px-8 py-6 text-sm font-semibold text-[#163B22] transition-all duration-300 hover:border-solid hover:border-[#276132] hover:bg-[#276132] hover:text-white"
            >
              {t("home.viewAllProducts")}
            </Button>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}

export default Home
