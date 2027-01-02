import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Loader2, ShoppingBag, SlidersHorizontal, Star, X } from "lucide-react"
import { motion } from "motion/react"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import PaginationNav from "@/components/pagination-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FadeIn } from "@/components/ui/motion-primitives"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
import type { AnimatedIconHandle } from "@/components/ui/types"
import { useCart } from "@/context/cart-context"
import { useIsAdmin } from "@/features/auth/useCurrentUser"
import type { ProductSort } from "@/features/products/product.types"
import {
  useBrands,
  useCategories,
  useProducts,
  usePublicSubcategories,
} from "@/features/products/use-products"
import { useAppLanguage } from "@/i18n"

const PRODUCTS_PER_PAGE = 20
const SKELETON_COUNT = 8

function ProductCartButton({
  ariaLabel,
  disabled,
  onClick,
}: {
  ariaLabel: string
  disabled: boolean
  onClick: () => void
}) {
  const iconRef = useRef<AnimatedIconHandle>(null)
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    }
  }, [])

  const handleClick = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    iconRef.current?.startAnimation()
    tapTimerRef.current = setTimeout(() => {
      iconRef.current?.stopAnimation()
      tapTimerRef.current = null
    }, 650)
    onClick()
  }

  return (
    <Button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleClick}
      onMouseEnter={() => iconRef.current?.startAnimation()}
      onMouseLeave={() => iconRef.current?.stopAnimation()}
      className="h-8 w-8 shrink-0 rounded-lg bg-[#D9A404] p-0 font-semibold text-[#163B22] shadow-xs transition-all duration-200 hover:bg-[#276132] hover:text-white active:scale-95 active:bg-[#276132] active:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:w-9"
    >
      <span className="pointer-events-none flex items-center justify-center">
        <ShoppingCartIcon ref={iconRef} size={17} />
      </span>
    </Button>
  )
}

const SORT_OPTION_VALUES: ProductSort[] = [
  "newest",
  "bestselling",
  "rating",
  "price_asc",
  "price_desc",
  "name",
]

const PRICE_PRESETS = [
  { value: "all", min: undefined, max: undefined },
  { value: "under_500", min: undefined, max: "500" },
  { value: "500_1000", min: "500", max: "1000" },
  { value: "1000_2500", min: "1000", max: "2500" },
  { value: "above_2500", min: "2500", max: undefined },
] as const

const isSort = (value: string | null): value is ProductSort =>
  SORT_OPTION_VALUES.includes(value as ProductSort)

const ProductCardSkeleton = () => (
  <div
    className="animate-pulse overflow-hidden rounded-sm border border-[#276132]/10 bg-white shadow-xs"
    aria-hidden="true"
  >
    <div className="h-28 w-full bg-[#EAF2E7] sm:h-32 md:h-36" />
    <div className="space-y-2 p-2.5 sm:p-3">
      <div className="h-3.5 w-3/4 rounded bg-[#EAF2E7]" />
      <div className="h-2.5 w-full rounded bg-[#F3F7F2]" />
      <div className="flex items-center justify-between border-t border-dashed border-[#276132]/10 pt-2">
        <div className="h-4 w-16 rounded bg-[#EAF2E7]" />
        <div className="h-8 w-8 rounded-lg bg-[#F6E9BA]" />
      </div>
    </div>
  </div>
)

type ProductsErrorProps = {
  onRetry: () => void
  title: string
  subtitle: string
  retryLabel: string
}

const ProductsError = ({
  onRetry,
  title,
  subtitle,
  retryLabel,
}: ProductsErrorProps) => (
  <div role="alert" className="col-span-full py-12 text-center">
    <h2 className="text-xl font-semibold text-[#163B22]">{title}</h2>

    <p className="mt-2 text-sm text-[#3A3229]/70">{subtitle}</p>

    <Button
      type="button"
      onClick={onRetry}
      className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
    >
      {retryLabel}
    </Button>
  </div>
)

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addToCart } = useCart()
  const isAdmin = useIsAdmin()
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()

  const sortOptions = SORT_OPTION_VALUES.map((value) => ({
    value,
    label: t(`products.sortOptions.${value}`),
  }))

  const pricePresetLabels: Record<string, string> = {
    all: isGu ? "બધી કિંમત" : "All Prices",
    under_500: isGu ? "₹500 થી ઓછા" : "Under ₹500",
    "500_1000": "₹500 – ₹1,000",
    "1000_2500": "₹1,000 – ₹2,500",
    above_2500: isGu ? "₹2,500 થી વધુ" : "Above ₹2,500",
  }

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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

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

  const secondaryFilterCount = [
    Boolean(subcategoryQuery),
    Boolean(brandQuery),
    Boolean(minPriceParam || maxPriceParam),
    inStockOnly,
  ].filter(Boolean).length

  const renderSubcategorySelect = (triggerClassName: string) =>
    subcategories.length > 0 ? (
      <Select
        value={subcategoryQuery || "ALL"}
        onValueChange={(value) =>
          updateParams({
            subcategory: value && value !== "ALL" ? value : undefined,
            page: undefined,
          })
        }
      >
        <SelectTrigger className={triggerClassName}>
          <SelectValue>
            {subcategoryQuery
              ? (() => {
                  const found = subcategories.find(
                    (sub) => sub.Slug === subcategoryQuery
                  )
                  return found
                    ? localizeText(found.Name, found.Name_gu)
                    : t("products.allSubcategories")
                })()
              : t("products.allSubcategories")}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{t("products.allSubcategories")}</SelectItem>
          {subcategories.map((sub) => (
            <SelectItem key={sub._id} value={sub.Slug}>
              {localizeText(sub.Name, sub.Name_gu)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null

  const renderBrandSelect = (triggerClassName: string) => (
    <Select
      value={brandQuery || "ALL"}
      onValueChange={(value) =>
        updateParams({
          brand: value && value !== "ALL" ? value : undefined,
          page: undefined,
        })
      }
    >
      <SelectTrigger className={triggerClassName}>
        <SelectValue>
          {brandQuery
            ? (brands.find((b) => b.Slug === brandQuery)?.Name ??
              t("products.allBrands"))
            : t("products.allBrands")}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ALL">{t("products.allBrands")}</SelectItem>
        {brands.map((brand) => (
          <SelectItem key={brand._id} value={brand.Slug}>
            {brand.Name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const renderPricePresetSelect = (triggerClassName: string) => (
    <Select value={activePricePreset} onValueChange={handlePricePresetChange}>
      <SelectTrigger className={triggerClassName}>
        <SelectValue>
          {pricePresetLabels[activePricePreset] ??
            (isGu ? "કસ્ટમ કિંમત" : "Custom Price")}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PRICE_PRESETS.map((preset) => (
          <SelectItem key={preset.value} value={preset.value}>
            {pricePresetLabels[preset.value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const renderSortSelect = (triggerClassName: string) => (
    <Select
      value={sort}
      onValueChange={(value) =>
        updateParams({
          sort: value && value !== "newest" ? value : undefined,
          page: undefined,
        })
      }
    >
      <SelectTrigger className={triggerClassName}>
        <SelectValue>
          {sortOptions.find((opt) => opt.value === sort)?.label ??
            t("products.sortOptions.newest")}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Hero */}
        <FadeIn>
          <PageHeader
            eyebrow={t("home.heroBadge")}
            eyebrowIcon={<ShoppingBag className="h-3.5 w-3.5" aria-hidden />}
            title={
              searchQuery
                ? isGu
                  ? `"${searchQuery}" માટે પરિણામ`
                  : "Search Results"
                : t("products.title")
            }
            subtitle={
              searchQuery
                ? isGu
                  ? `"${searchQuery}" માટેના પરિણામો બતાવે છે`
                  : `Showing results for "${searchQuery}"`
                : t("products.subtitle")
            }
            meta={
              (hasActiveFilters || total > 0) && !isPending ? (
                <p className="inline-flex items-center justify-center gap-2 text-xs font-medium text-[#276132] sm:text-sm">
                  <span>
                    {t("products.showingResults", {
                      count: products.length,
                      total,
                    })}
                  </span>
                  {isPlaceholderData && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  )}
                </p>
              ) : null
            }
            className="mb-5 sm:mb-8"
          />
        </FadeIn>

        {/* Compact Mobile Filter Strip (< md) */}
        <div className="mx-auto mb-4 max-w-7xl space-y-2 rounded-xl border border-[#276132]/10 bg-white p-2.5 shadow-sm md:hidden">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label={t("products.categories")}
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
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                !categoryQuery
                  ? "border-[#163B22] bg-[#163B22] text-white"
                  : "border-[#276132]/20 bg-[#F3F7F2] text-[#163B22]"
              }`}
            >
              {t("products.allCategories")}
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
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#163B22] bg-[#163B22] text-white"
                      : "border-[#276132]/20 bg-[#F3F7F2] text-[#163B22]"
                  }`}
                >
                  {localizeText(cat.Name, cat.Name_gu)}
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#276132]/10 pt-2">
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMobileFiltersOpen(true)}
                className="h-8 gap-1.5 border-[#276132]/25 bg-[#F3F7F2] px-2.5 text-xs font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#276132]" />
                <span>{t("products.filters")}</span>
                {secondaryFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#163B22] px-1 text-[10px] font-bold text-white">
                    {secondaryFilterCount}
                  </span>
                )}
              </Button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  aria-label={t("products.clearFilters")}
                  className="inline-flex h-8 items-center gap-0.5 rounded-md px-2 text-xs font-medium text-[#B5651D] hover:bg-[#FAF3E4]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{isGu ? "સાફ" : "Clear"}</span>
                </button>
              )}
            </div>

            {renderSortSelect(
              "h-8 max-w-[165px] flex-1 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
            )}
          </div>

          {secondaryFilterCount > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-dashed border-[#276132]/10 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {inStockOnly && (
                <button
                  type="button"
                  onClick={() => updateParams({ inStock: undefined, page: undefined })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EAF7DD] px-2.5 py-0.5 text-[11px] font-medium text-[#163B22]"
                >
                  {t("products.onlyInStock")}
                  <X className="h-3 w-3" />
                </button>
              )}
              {subcategoryQuery && (
                <button
                  type="button"
                  onClick={() =>
                    updateParams({ subcategory: undefined, page: undefined })
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EAF7DD] px-2.5 py-0.5 text-[11px] font-medium text-[#163B22]"
                >
                  {(() => {
                    const found = subcategories.find(
                      (sub) => sub.Slug === subcategoryQuery
                    )
                    return found
                      ? localizeText(found.Name, found.Name_gu)
                      : subcategoryQuery
                  })()}
                  <X className="h-3 w-3" />
                </button>
              )}
              {brandQuery && (
                <button
                  type="button"
                  onClick={() => updateParams({ brand: undefined, page: undefined })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EAF7DD] px-2.5 py-0.5 text-[11px] font-medium text-[#163B22]"
                >
                  {brands.find((b) => b.Slug === brandQuery)?.Name ?? brandQuery}
                  <X className="h-3 w-3" />
                </button>
              )}
              {(minPriceParam || maxPriceParam) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPriceDraft(null)
                    setMaxPriceDraft(null)
                    updateParams({
                      minPrice: undefined,
                      maxPrice: undefined,
                      page: undefined,
                    })
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FAF3E4] px-2.5 py-0.5 text-[11px] font-medium text-[#8A6A00]"
                >
                  {minPriceParam && maxPriceParam
                    ? `₹${minPriceParam}–₹${maxPriceParam}`
                    : minPriceParam
                      ? `₹${minPriceParam}+`
                      : `≤ ₹${maxPriceParam}`}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Mobile Filters Modal */}
        <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-heading text-lg text-[#163B22]">
                <SlidersHorizontal className="h-4 w-4 text-[#276132]" />
                {t("products.filters")}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {subcategories.length > 0 && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#163B22]">
                    {t("admin.productForm.subcategory")}
                  </Label>
                  {renderSubcategorySelect(
                    "w-full bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#163B22]">
                  {t("admin.productForm.brand")}
                </Label>
                {renderBrandSelect(
                  "w-full bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#163B22]">
                  {isGu ? "કિંમત રેન્જ" : "Price Range"}
                </Label>
                {renderPricePresetSelect(
                  "w-full bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
                )}
              </div>

              <form
                onSubmit={(e) => {
                  handleCustomPriceSubmit(e)
                  setMobileFiltersOpen(false)
                }}
                className="space-y-1.5"
              >
                <Label className="text-xs font-semibold text-[#163B22]">
                  {isGu ? "કસ્ટમ કિંમત (₹)" : "Custom Price (₹)"}
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder={t("products.minPrice")}
                    aria-label={t("products.minPrice")}
                    value={minInput}
                    onChange={(e) => setMinPriceDraft(e.target.value)}
                    className="h-9 flex-1 bg-[#F3F7F2] px-2.5 text-xs"
                  />
                  <span className="text-xs text-[#3A3229]/50">–</span>
                  <Input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder={t("products.maxPrice")}
                    aria-label={t("products.maxPrice")}
                    value={maxInput}
                    onChange={(e) => setMaxPriceDraft(e.target.value)}
                    className="h-9 flex-1 bg-[#F3F7F2] px-2.5 text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    className="h-9 border-[#276132]/25 bg-white px-3 text-xs font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                  >
                    {t("common.apply")}
                  </Button>
                </div>
              </form>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    updateParams({
                      inStock: inStockOnly ? undefined : "true",
                      page: undefined,
                    })
                  }
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    inStockOnly
                      ? "border-[#276132] bg-[#EAF7DD] text-[#163B22]"
                      : "border-[#276132]/20 bg-[#F3F7F2] text-[#3A3229]/80"
                  }`}
                >
                  {inStockOnly ? "✓ " : ""}
                  {t("products.onlyInStock")}
                </button>
              </div>
            </div>

            <DialogFooter className="flex-row items-center justify-between gap-2 pt-2">
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    clearAllFilters()
                    setMobileFiltersOpen(false)
                  }}
                  className="border-[#C1440E]/30 text-xs text-[#C1440E] hover:bg-[#C1440E]/10"
                >
                  {t("products.clearFilters")}
                </Button>
              ) : (
                <span />
              )}
              <Button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="bg-[#163B22] text-xs font-semibold text-white hover:bg-[#276132]"
              >
                {isGu
                  ? `${total} પ્રોડક્ટ્સ જુઓ`
                  : `Show ${total} Products`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Desktop Category, Brand, Price & Sort Bar (md+) */}
        <div className="mx-auto mb-8 hidden max-w-7xl space-y-4 rounded-xl border border-[#276132]/10 bg-white p-4 shadow-sm md:block">
          {/* Row 1: Category Pills + In Stock + Clear */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={t("products.categories")}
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
              {t("products.allCategories")}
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
                  {localizeText(cat.Name, cat.Name_gu)}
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
              {t("products.onlyInStock")}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#B5651D] hover:bg-[#FAF3E4]"
              >
                <X className="h-3.5 w-3.5" />
                {t("products.clearFilters")}
              </button>
            )}
          </div>

          {/* Row 2: Subcategory, Brand, Price Range & Sort */}
          <div className="flex flex-col gap-3 border-t border-[#276132]/10 pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex w-full items-center gap-1.5 text-xs font-semibold text-[#163B22] sm:w-auto">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#276132]" />
                {t("products.filters")}:
              </span>

              {renderSubcategorySelect(
                "w-40 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
              )}

              {renderBrandSelect(
                "w-40 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
              )}

              {renderPricePresetSelect(
                "w-40 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
              )}

              <form
                onSubmit={handleCustomPriceSubmit}
                className="flex flex-wrap items-center gap-1.5"
              >
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder={t("products.minPrice")}
                  aria-label={t("products.minPrice")}
                  value={minInput}
                  onChange={(e) => setMinPriceDraft(e.target.value)}
                  className="h-8 w-20 bg-[#F3F7F2] px-2 text-xs"
                />
                <span className="text-xs text-[#3A3229]/50">–</span>
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder={t("products.maxPrice")}
                  aria-label={t("products.maxPrice")}
                  value={maxInput}
                  onChange={(e) => setMaxPriceDraft(e.target.value)}
                  className="h-8 w-20 bg-[#F3F7F2] px-2 text-xs"
                />
                <Button
                  type="submit"
                  size="xs"
                  variant="outline"
                  className="h-8 border-[#276132]/25 bg-white px-2.5 text-xs font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  {t("common.apply")}
                </Button>
              </form>
            </div>

            <div className="flex items-center justify-end gap-2">
              <span className="text-xs font-medium text-[#3A3229]/70">
                {t("products.sortBy")}:
              </span>
              {renderSortSelect(
                "w-44 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]"
              )}
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div
          className={`mx-auto grid max-w-7xl grid-cols-2 gap-3 transition-opacity sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 ${
            isPlaceholderData ? "opacity-60" : ""
          }`}
          aria-busy={isPending || isPlaceholderData}
        >
          {isPending &&
            Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}

          {isError && (
            <ProductsError
              onRetry={() => void refetch()}
              title={t("common.somethingWrong")}
              subtitle={t("common.tryAgain")}
              retryLabel={t("common.reset")}
            />
          )}

          {!isPending &&
            !isError &&
            products.map((product, index) => {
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
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(index, 9) * 0.03,
                    ease: "easeOut",
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  className="group relative flex flex-col overflow-hidden rounded-sm border border-[#276132]/12 bg-white shadow-xs transition-all duration-300 hover:border-[#276132]/30 hover:shadow-[0_10px_24px_rgba(22,59,34,0.12)] active:border-[#276132]/30 active:shadow-[0_10px_24px_rgba(22,59,34,0.12)]"
                >
                  {/* Product Image */}
                  <div className="relative h-28 w-full shrink-0 overflow-hidden bg-[#FAF3E4] sm:h-32 md:h-36">
                    <Link
                      to={`/products/${product.slug}`}
                      aria-label={productName}
                      className="block h-full w-full"
                    >
                      <img
                        src={product.image}
                        alt={productName}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 group-active:scale-105 ${
                          product.inStock ? "" : "opacity-60 grayscale-[30%]"
                        }`}
                      />
                    </Link>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/25 to-transparent" />

                    {product.discountPercentage && (
                      <Badge className="absolute top-2 left-2 rounded-full bg-[#C1440E] px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
                        {product.discountPercentage}% {t("common.off")}
                      </Badge>
                    )}

                    {Boolean(product.reviewCount && product.reviewCount > 0) && (
                      <div className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-[#163B22] shadow-xs backdrop-blur-sm">
                        <Star className="h-2.5 w-2.5 fill-[#D9A404] text-[#D9A404]" />
                        <span>{(product.averageRating ?? 0).toFixed(1)}</span>
                      </div>
                    )}

                    <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#163B22] shadow-xs backdrop-blur-sm">
                      {productCat}
                    </span>

                    {!product.inStock && (
                      <Badge className="absolute right-2 bottom-2 bg-[#163B22]/90 px-2 py-0.5 text-[9px] font-semibold text-white">
                        {t("common.outOfStock")}
                      </Badge>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3">
                    <div>
                      {product.brand && (
                        <span className="mb-0.5 block truncate text-[10px] font-semibold tracking-wider text-[#B5651D] uppercase">
                          {product.brand}
                        </span>
                      )}

                      <h2 className="mb-1 line-clamp-1 font-heading text-xs font-bold text-[#163B22] sm:text-sm">
                        <Link
                          to={`/products/${product.slug}`}
                          className="transition-colors hover:text-[#276132]"
                        >
                          {productName}
                        </Link>
                      </h2>

                      <p className="mb-2 line-clamp-2 text-[11px] leading-snug text-[#3A3229]/70">
                        {productDesc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#194023]/12 pt-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0">
                          <span className="whitespace-nowrap font-mono text-sm font-bold text-[#163B22] sm:text-base">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.originalPrice && (
                            <span className="whitespace-nowrap font-mono text-[10px] text-[#3A3229]/45 line-through">
                              ₹{product.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        <span className="block truncate text-[10px] text-[#3A3229]/60">
                          {t("products.perUnit", { unit: productUnit })}
                        </span>
                      </div>

                      {isAdmin ? (
                        <Link
                          to={`/admin/products/${product.id}`}
                          className="inline-flex h-8 shrink-0 items-center rounded-lg border border-[#276132]/25 bg-[#F3F7F2] px-2.5 text-[11px] font-semibold text-[#163B22] transition-all hover:bg-[#163B22] hover:text-white active:scale-95 active:bg-[#163B22] active:text-white"
                        >
                          {t("common.edit")}
                        </Link>
                      ) : (
                        <ProductCartButton
                          ariaLabel={productName}
                          disabled={!product.inStock}
                          onClick={() => addToCart(product)}
                        />
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}

          {!isPending && !isError && products.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-[#276132]/25 bg-white py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                {t("products.noProductsTitle")}
              </h2>

              <p className="mt-2 text-sm text-[#3A3229]/70">
                {t("products.noProductsSubtitle")}
              </p>

              {hasActiveFilters && (
                <Button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
                >
                  {t("products.clearFilters")}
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
