import { useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Loader2, SlidersHorizontal, Star, X } from "lucide-react"
import { motion } from "motion/react"

import PageContent from "@/components/layout/PageContent"
import PaginationNav from "@/components/pagination-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FadeIn } from "@/components/ui/motion-primitives"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
import { useCart } from "@/context/cart-context"
import { useIsAdmin } from "@/features/auth/useCurrentUser"
import type { ProductSort } from "@/features/products/product.types"
import {
  useBrands,
  useCategories,
  useProducts,
  usePublicSubcategories,
} from "@/features/products/use-products"

const PRODUCTS_PER_PAGE = 20
const SKELETON_COUNT = 8

const categoryStyles: Record<string, string> = {
  Grain: "border-[#B5651D] text-[#B5651D]",
  Seed: "border-[#276132] text-[#276132]",
  Pulse: "border-[#194023] text-[#194023]",
  Fertilizer: "border-[#8A6A00] text-[#8A6A00]",
}

const defaultCategoryStyle = "border-[#194023] text-[#194023]"

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "bestselling", label: "Best Selling" },
  { value: "rating", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
]

const PRICE_PRESETS = [
  { value: "all", label: "All Prices", min: undefined, max: undefined },
  { value: "under_500", label: "Under ₹500", min: undefined, max: "500" },
  { value: "500_1000", label: "₹500 – ₹1,000", min: "500", max: "1000" },
  { value: "1000_2500", label: "₹1,000 – ₹2,500", min: "1000", max: "2500" },
  { value: "above_2500", label: "Above ₹2,500", min: "2500", max: undefined },
] as const

const isSort = (value: string | null): value is ProductSort =>
  SORT_OPTIONS.some((opt) => opt.value === value)

const ProductCardSkeleton = () => (
  <div
    className="animate-pulse overflow-hidden rounded-lg bg-white shadow-[0_4px_20px_rgba(22,59,34,0.08)]"
    aria-hidden="true"
  >
    <div className="h-28 w-full bg-[#EAF2E7] sm:h-36 md:h-44 lg:h-48" />
    <div className="space-y-3 p-3 md:p-5">
      <div className="h-4 w-3/4 rounded bg-[#EAF2E7]" />
      <div className="h-3 w-full rounded bg-[#EAF2E7]" />
      <div className="h-3 w-2/3 rounded bg-[#EAF2E7]" />
    </div>
  </div>
)

type ProductsErrorProps = {
  onRetry: () => void
}

const ProductsError = ({ onRetry }: ProductsErrorProps) => (
  <div role="alert" className="col-span-full py-12 text-center">
    <h2 className="text-xl font-semibold text-[#163B22]">
      Could not load products
    </h2>

    <p className="mt-2 text-sm text-[#3A3229]/70">
      Please check your connection and try again.
    </p>

    <Button
      type="button"
      onClick={onRetry}
      className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
    >
      Try again
    </Button>
  </div>
)

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addToCart } = useCart()
  const isAdmin = useIsAdmin()

  const searchQuery = (searchParams.get("search") ?? "").trim()
  const categoryQuery = (searchParams.get("category") ?? "").trim()
  const subcategoryQuery = (searchParams.get("subcategory") ?? "").trim()
  const brandQuery = (searchParams.get("brand") ?? "").trim()
  const minPriceParam = (searchParams.get("minPrice") ?? "").trim()
  const maxPriceParam = (searchParams.get("maxPrice") ?? "").trim()
  const inStockOnly = searchParams.get("inStock") === "true"
  const sortParam = searchParams.get("sort")
  const sort: ProductSort = isSort(sortParam) ? sortParam : "newest"
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1)

  const [minPriceDraft, setMinPriceDraft] = useState<string | null>(null)
  const [maxPriceDraft, setMaxPriceDraft] = useState<string | null>(null)

  const minInput = minPriceDraft ?? minPriceParam
  const maxInput = maxPriceDraft ?? maxPriceParam

  const minPriceNum =
    minPriceParam !== "" && Number.isFinite(Number(minPriceParam))
      ? Number(minPriceParam)
      : undefined
  const maxPriceNum =
    maxPriceParam !== "" && Number.isFinite(Number(maxPriceParam))
      ? Number(maxPriceParam)
      : undefined

  const { data: categories = [] } = useCategories()
  const { data: subcategories = [] } = usePublicSubcategories(
    categoryQuery || undefined
  )
  const { data: brands = [] } = useBrands()
  const { data, isPending, isError, isPlaceholderData, refetch } = useProducts({
    search: searchQuery || undefined,
    category: categoryQuery || undefined,
    subcategory: subcategoryQuery || undefined,
    brand: brandQuery || undefined,
    minPrice: minPriceNum,
    maxPrice: maxPriceNum,
    inStock: inStockOnly ? true : undefined,
    sort,
    page,
    limit: PRODUCTS_PER_PAGE,
  })

  const products = data?.products ?? []
  const total = data?.total ?? 0
  const pages = data?.pages ?? 0

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setSearchParams(next)
  }

  const clearAllFilters = () => {
    setMinPriceDraft(null)
    setMaxPriceDraft(null)
    setSearchParams({})
  }

  const activePricePreset =
    PRICE_PRESETS.find(
      (preset) =>
        (preset.min ?? "") === minPriceParam &&
        (preset.max ?? "") === maxPriceParam
    )?.value ?? "custom"

  const handlePricePresetChange = (value: string | null) => {
    const matched = PRICE_PRESETS.find((preset) => preset.value === value)
    if (!matched) return
    setMinPriceDraft(null)
    setMaxPriceDraft(null)
    updateParams({
      minPrice: matched.min,
      maxPrice: matched.max,
      page: undefined,
    })
  }

  const handleCustomPriceSubmit = (event: FormEvent) => {
    event.preventDefault()
    const cleanMin =
      minInput.trim() !== "" && Number(minInput) >= 0
        ? String(Math.floor(Number(minInput)))
        : undefined
    const cleanMax =
      maxInput.trim() !== "" && Number(maxInput) >= 0
        ? String(Math.floor(Number(maxInput)))
        : undefined

    setMinPriceDraft(null)
    setMaxPriceDraft(null)
    updateParams({
      minPrice: cleanMin,
      maxPrice: cleanMax,
      page: undefined,
    })
  }

  const hasActiveFilters = Boolean(
    searchQuery ||
      categoryQuery ||
      subcategoryQuery ||
      brandQuery ||
      minPriceParam ||
      maxPriceParam ||
      inStockOnly ||
      sort !== "newest"
  )

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-3 py-8 sm:px-6 md:px-8">
        {/* Hero */}
        <FadeIn className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <span className="mb-3 inline-block text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
            From the Fields of Gujarat
          </span>

          <h1 className="mb-4 font-heading text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
            {searchQuery ? "Search Results" : "Our Products"}
          </h1>

          <div className="mx-auto mb-5 flex items-center justify-center gap-2">
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
          </div>

          <p className="text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
            {searchQuery
              ? `Showing results for "${searchQuery}"`
              : "Sourced directly from local farmers and graded for quality, every sack we sell carries the same promise: freshness you can trust."}
          </p>

          {(hasActiveFilters || total > 0) && !isPending && (
            <p className="mt-2 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#276132]">
              <span>
                {total} product{total !== 1 ? "s" : ""} found
              </span>
              {isPlaceholderData && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              )}
            </p>
          )}
        </FadeIn>

        {/* Category, Brand, Price & Sort Bar */}
        <div className="mx-auto mb-8 max-w-7xl space-y-4 rounded-xl border border-[#276132]/10 bg-white p-4 shadow-sm">
          {/* Row 1: Category Pills + In Stock + Clear */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by category"
          >
            <button
              type="button"
              onClick={() =>
                updateParams({
                  category: undefined,
                  subcategory: undefined,
                  page: undefined,
                })
              }
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                !categoryQuery
                  ? "border-[#163B22] bg-[#163B22] text-white"
                  : "border-[#276132]/20 bg-[#F3F7F2] text-[#163B22] hover:bg-[#EAF7DD]"
              }`}
            >
              All Categories
            </button>

            {categories.map((cat) => {
              const active = categoryQuery === cat.Slug
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() =>
                    updateParams({
                      category: active ? undefined : cat.Slug,
                      subcategory: undefined,
                      page: undefined,
                    })
                  }
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#163B22] bg-[#163B22] text-white"
                      : "border-[#276132]/20 bg-[#F3F7F2] text-[#163B22] hover:bg-[#EAF7DD]"
                  }`}
                >
                  {cat.Name}
                </button>
              )
            })}

            <button
              type="button"
              onClick={() =>
                updateParams({
                  inStock: inStockOnly ? undefined : "true",
                  page: undefined,
                })
              }
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                inStockOnly
                  ? "border-[#276132] bg-[#EAF7DD] text-[#163B22]"
                  : "border-[#276132]/20 bg-white text-[#3A3229]/80 hover:bg-[#F3F7F2]"
              }`}
            >
              In Stock Only
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#B5651D] hover:bg-[#FAF3E4]"
              >
                <X className="h-3.5 w-3.5" />
                Clear all
              </button>
            )}
          </div>

          {/* Row 2: Subcategory, Brand, Price Range & Sort */}
          <div className="flex flex-col gap-3 border-t border-[#276132]/10 pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex w-full items-center gap-1.5 text-xs font-semibold text-[#163B22] sm:w-auto">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#276132]" />
                Filters:
              </span>

              {subcategories.length > 0 && (
                <Select
                  value={subcategoryQuery || "ALL"}
                  onValueChange={(value) =>
                    updateParams({
                      subcategory: value && value !== "ALL" ? value : undefined,
                      page: undefined,
                    })
                  }
                >
                  <SelectTrigger className="min-w-[135px] flex-1 bg-[#F3F7F2] text-xs font-semibold text-[#163B22] sm:w-40 sm:flex-none">
                    <SelectValue>
                      {subcategoryQuery
                        ? (subcategories.find(
                            (sub) => sub.Slug === subcategoryQuery
                          )?.Name ?? "All Types")
                        : "All Types"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Types</SelectItem>
                    {subcategories.map((sub) => (
                      <SelectItem key={sub._id} value={sub.Slug}>
                        {sub.Name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Select
                value={brandQuery || "ALL"}
                onValueChange={(value) =>
                  updateParams({
                    brand: value && value !== "ALL" ? value : undefined,
                    page: undefined,
                  })
                }
              >
                <SelectTrigger className="min-w-[135px] flex-1 bg-[#F3F7F2] text-xs font-semibold text-[#163B22] sm:w-40 sm:flex-none">
                  <SelectValue>
                    {brandQuery
                      ? (brands.find((b) => b.Slug === brandQuery)?.Name ??
                        "All Brands")
                      : "All Brands"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Brands</SelectItem>
                  {brands.map((brand) => (
                    <SelectItem key={brand._id} value={brand.Slug}>
                      {brand.Name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={activePricePreset}
                onValueChange={handlePricePresetChange}
              >
                <SelectTrigger className="min-w-[135px] flex-1 bg-[#F3F7F2] text-xs font-semibold text-[#163B22] sm:w-40 sm:flex-none">
                  <SelectValue>
                    {PRICE_PRESETS.find((p) => p.value === activePricePreset)
                      ?.label ?? "Custom Price"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PRICE_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <form
                onSubmit={handleCustomPriceSubmit}
                className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto"
              >
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Min ₹"
                  aria-label="Minimum price"
                  value={minInput}
                  onChange={(e) => setMinPriceDraft(e.target.value)}
                  className="h-8 w-20 flex-1 bg-[#F3F7F2] px-2 text-xs sm:flex-none"
                />
                <span className="text-xs text-[#3A3229]/50">–</span>
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Max ₹"
                  aria-label="Maximum price"
                  value={maxInput}
                  onChange={(e) => setMaxPriceDraft(e.target.value)}
                  className="h-8 w-20 flex-1 bg-[#F3F7F2] px-2 text-xs sm:flex-none"
                />
                <Button
                  type="submit"
                  size="xs"
                  variant="outline"
                  className="h-8 border-[#276132]/25 bg-white px-2.5 text-xs font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  Apply
                </Button>
              </form>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="text-xs font-medium text-[#3A3229]/70">
                Sort by:
              </span>
              <Select
                value={sort}
                onValueChange={(value) =>
                  updateParams({
                    sort: value && value !== "newest" ? value : undefined,
                    page: undefined,
                  })
                }
              >
                <SelectTrigger className="w-44 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]">
                  <SelectValue>
                    {SORT_OPTIONS.find((opt) => opt.value === sort)?.label ??
                      "Newest First"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div
          className={`mx-auto grid max-w-7xl grid-cols-2 gap-3 transition-opacity sm:grid-cols-3 sm:gap-5 md:grid-cols-4 md:gap-6 xl:grid-cols-5 xl:gap-7 ${
            isPlaceholderData ? "opacity-60" : ""
          }`}
          aria-busy={isPending || isPlaceholderData}
        >
          {isPending &&
            Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}

          {isError && <ProductsError onRetry={() => void refetch()} />}

          {!isPending &&
            !isError &&
            products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min(index, 9) * 0.035,
                  ease: "easeOut",
                }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_4px_20px_rgba(22,59,34,0.08)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(22,59,34,0.16)]"
              >
                {/* Product Image */}
                <div className="relative h-28 w-full overflow-hidden sm:h-36 md:h-44 lg:h-48">
                  <Link
                    to={`/products/${product.slug}`}
                    aria-label={`View ${product.name}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        product.inStock ? "" : "opacity-60 grayscale-[30%]"
                      }`}
                    />
                  </Link>

                  <div
                    className={`absolute top-1.5 right-1.5 flex h-9 w-9 rotate-6 items-center justify-center rounded-full border border-dashed bg-white/90 text-[7px] font-bold tracking-wide uppercase backdrop-blur-sm sm:top-2 sm:right-2 sm:h-11 sm:w-11 sm:border-2 sm:text-[8px] md:h-14 md:w-14 md:text-[10px] ${categoryStyles[product.category] ?? defaultCategoryStyle}`}
                  >
                    {product.category}
                  </div>

                  {product.discountPercentage && (
                    <Badge className="absolute top-2 left-2 bg-[#C1440E] text-[10px] font-bold text-white">
                      {product.discountPercentage}% OFF
                    </Badge>
                  )}

                  {!product.inStock && (
                    <Badge className="absolute bottom-2 left-2 bg-[#163B22]/90 text-[10px] font-semibold text-white">
                      Out of Stock
                    </Badge>
                  )}
                </div>

                {/* Product Details */}
                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5 md:p-5">
                  {product.brand && (
                    <span className="mb-1 text-[10px] font-semibold tracking-wider text-[#B5651D] uppercase">
                      {product.brand}
                    </span>
                  )}

                  <h2 className="mb-1 line-clamp-1 font-heading text-sm font-semibold text-[#163B22] sm:mb-1.5 sm:text-base md:text-xl">
                    <Link
                      to={`/products/${product.slug}`}
                      className="hover:underline"
                    >
                      {product.name}
                    </Link>
                  </h2>

                  {Boolean(product.reviewCount && product.reviewCount > 0) && (
                    <div className="mb-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-[#FAF3E4] px-2 py-0.5 text-[11px] font-semibold text-[#163B22]">
                      <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" />
                      <span>{(product.averageRating ?? 0).toFixed(1)}</span>
                      <span className="text-[#3A3229]/60">
                        ({product.reviewCount})
                      </span>
                    </div>
                  )}

                  <p className="mb-2.5 line-clamp-2 flex-1 text-[11px] leading-snug text-[#3A3229]/75 sm:mb-4 sm:text-xs md:mb-5 md:text-sm md:leading-relaxed">
                    {product.description}
                  </p>

                  <div className="flex justify-between gap-2 border-t border-dashed border-[#194023]/15 pt-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-0 sm:pt-4">
                    <div className="flex flex-col">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-sm font-semibold text-[#163B22] sm:text-base md:text-lg">
                          ₹{product.price.toLocaleString("en-IN")}
                        </span>
                        {product.originalPrice && (
                          <span className="font-mono text-[10px] text-[#3A3229]/45 line-through sm:text-xs">
                            ₹{product.originalPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] text-[#3A3229]/60 sm:text-xs">
                        per {product.unit}
                      </span>
                    </div>

                    {isAdmin ? (
                      <Link
                        to={`/admin/products/${product.id}`}
                        className="inline-flex items-center rounded-sm border border-[#276132]/25 bg-[#F3F7F2] px-3 py-2 text-xs font-semibold text-[#163B22] transition-colors hover:bg-[#163B22] hover:text-white"
                      >
                        Edit
                      </Link>
                    ) : (
                      <Button
                        type="button"
                        aria-label={
                          product.inStock
                            ? `Add ${product.name} to cart`
                            : `${product.name} is out of stock`
                        }
                        disabled={!product.inStock}
                        onClick={() => addToCart(product)}
                        className="rounded-sm bg-[#D9A404] px-2.5 py-2.5 font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-3 sm:py-2 sm:text-sm"
                      >
                        <ShoppingCartIcon size={20} />
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

          {!isPending && !isError && products.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-[#276132]/25 bg-white py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                No products found
              </h2>

              <p className="mt-2 text-sm text-[#3A3229]/70">
                Try clearing filters or searching with another product name.
              </p>

              {hasActiveFilters && (
                <Button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
                >
                  Show all products
                </Button>
              )}
            </div>
          )}
        </div>

        <PaginationNav
          page={page}
          pages={pages}
          onPageChange={(nextPage) => {
            updateParams({ page: nextPage > 1 ? String(nextPage) : undefined })
            window.scrollTo({ top: 0, behavior: "smooth" })
          }}
          label="Products pages"
        />
      </div>
    </PageContent>
  )
}

export default Products
