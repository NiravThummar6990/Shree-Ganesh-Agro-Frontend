import { useState } from "react"
import { Link } from "react-router-dom"
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Leaf,
  Package,
  ShoppingBag,
  Star,
  Tag,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Product } from "@/features/products/product.types"
import { useProduct } from "@/features/products/use-products"
import { useAppLanguage } from "@/i18n"

type ProductQuickViewDialogProps = {
  product: Product | null
  open: boolean
  onOpenChange: (open: boolean) => void
  quantityInCart?: number
}

export default function ProductQuickViewDialog({
  product,
  open,
  onOpenChange,
  quantityInCart,
}: ProductQuickViewDialogProps) {
  const { data: liveProduct } = useProduct(
    open ? product?.slug || product?.id : undefined
  )
  const activeProduct = liveProduct ?? product

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] w-full max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden border-[#276132]/20 bg-white p-0 sm:max-w-3xl">
        {activeProduct ? (
          <ProductQuickViewBody
            key={activeProduct.id}
            product={activeProduct}
            quantityInCart={quantityInCart}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

type ProductQuickViewBodyProps = {
  product: Product
  quantityInCart?: number
  onClose: () => void
}

function ProductQuickViewBody({
  product,
  quantityInCart,
  onClose,
}: ProductQuickViewBodyProps) {
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const images = product.images.length > 0 ? product.images : [product.image]
  const safeIndex =
    selectedImageIndex >= images.length ? 0 : selectedImageIndex
  const activeImage = images[safeIndex] ?? product.image

  const productName = localizeText(product.name, product.nameGu)
  const productDesc = localizeText(product.description, product.descriptionGu)
  const productCat = localizeText(product.category, product.categoryGu)
  const productSub = localizeText(product.subcategory, product.subcategoryGu)
  const productUnit = localizeUnit(product.unit, product.unitGu)
  const offerTitle = localizeText(product.offerTitle, product.offerTitleGu)

  const showPrevImage = () => {
    setSelectedImageIndex((prev) =>
      (prev - 1 + images.length) % images.length
    )
  }

  const showNextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % images.length)
  }

  return (
    <>
      <DialogHeader className="border-b border-[#276132]/10 bg-[#F3F7F2]/70 px-5 py-4 pr-12 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="gap-1 rounded-full bg-[#EAF7DD] px-2.5 py-0.5 text-[11px] font-semibold text-[#163B22]">
            <Leaf className="h-3 w-3 text-[#276132]" aria-hidden />
            {productCat}
            {productSub ? ` › ${productSub}` : ""}
          </Badge>

          {product.brand && (
            <Badge
              variant="outline"
              className="rounded-full border-[#B5651D]/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#B5651D]"
            >
              {product.brand}
            </Badge>
          )}
        </div>

        <DialogTitle className="font-heading text-lg leading-snug font-bold text-[#163B22] sm:text-2xl">
          {productName}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {productDesc || t("productDetails.noDescription")}
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid gap-6 md:grid-cols-[290px_1fr] md:items-start">
          {/* Left: Product Photo Gallery */}
          <div className="space-y-3">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#276132]/15 bg-gradient-to-br from-[#F3F7F2] via-white to-[#FAF3E4] p-3">
              <img
                src={activeImage}
                alt={productName}
                className="max-h-full w-full rounded-lg object-contain"
              />

              {product.discountPercentage && (
                <Badge className="absolute top-2.5 left-2.5 bg-[#C1440E] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                  {t("productDetails.saveBadge", {
                    percent: product.discountPercentage,
                  })}
                </Badge>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevImage}
                    aria-label={t("common.previous")}
                    className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#163B22] shadow-sm transition hover:bg-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    aria-label={t("common.next")}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#163B22] shadow-sm transition hover:bg-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`${productName} photo ${idx + 1}`}
                    className={`h-14 w-14 overflow-hidden rounded-lg border-2 bg-[#FAF3E4] transition ${
                      safeIndex === idx
                        ? "border-[#D9A404] ring-2 ring-[#D9A404]/35"
                        : "border-[#276132]/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${productName} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Complete Product Details */}
          <div className="space-y-4">
            {/* Price & Stock */}
            <div className="rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-[#163B22] sm:text-3xl">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="font-mono text-sm text-[#3A3229]/50 line-through">
                      {t("productDetails.mrp")} ₹
                      {product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  <span className="text-xs font-medium text-[#3A3229]/70">
                    / {productUnit}
                  </span>
                </div>

                {product.inStock ? (
                  <Badge className="gap-1 rounded-full bg-[#276132]/10 px-2.5 py-1 text-[11px] font-semibold text-[#276132]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden />
                    {product.stock <= 10
                      ? t("productDetails.availableStock", {
                          count: product.stock,
                        })
                      : t("common.inStock")}
                  </Badge>
                ) : (
                  <Badge className="rounded-full bg-[#C1440E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#C1440E]">
                    {t("productDetails.outOfStock")}
                  </Badge>
                )}
              </div>

              {offerTitle && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B5651D]">
                  <Tag className="h-3.5 w-3.5" aria-hidden />
                  {offerTitle}
                </p>
              )}

              {Boolean(quantityInCart && quantityInCart > 0) && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#276132]/15 pt-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#163B22]">
                    <ShoppingBag className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
                    {t("common.qty")}: {quantityInCart}
                  </span>
                  <span className="font-mono font-bold text-[#B5651D]">
                    {t("common.total")}: ₹
                    {(product.price * (quantityInCart ?? 0)).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            {/* Rating & Sold count */}
            {((product.reviewCount && product.reviewCount > 0) ||
              (product.soldCount && product.soldCount > 0)) && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {Boolean(product.reviewCount && product.reviewCount > 0) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#276132]/15 bg-[#EAF7DD]/80 px-3 py-1 font-semibold text-[#163B22]">
                    <Star className="h-3.5 w-3.5 fill-[#D9A404] text-[#D9A404]" />
                    <span className="font-mono">
                      {product.averageRating?.toFixed(1)}
                    </span>
                    <span className="text-[#3A3229]/70">
                      ({t("reviews.basedOn", { count: product.reviewCount })})
                    </span>
                  </span>
                )}
              </div>
            )}

            {/* Description */}
            <div>
              <p className="mb-1 text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                {t("productDetails.description")}
              </p>
              <p className="text-sm leading-relaxed text-[#3A3229]/85">
                {productDesc || t("productDetails.noDescription")}
              </p>
            </div>

            {/* Specifications Grid */}
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                {t("productDetails.specifications")}
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-start gap-2 rounded-lg border border-[#276132]/12 bg-[#FAF3E4]/40 p-2.5">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#163B22]">
                      {t("productDetails.unitLabel")}
                    </p>
                    <p className="truncate text-[#3A3229]/80">{productUnit}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-[#276132]/12 bg-[#FAF3E4]/40 p-2.5">
                  <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#B5651D]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#163B22]">
                      {t("productDetails.weightLabel")}
                    </p>
                    <p className="truncate text-[#3A3229]/80">
                      {product.weight > 0
                        ? `${product.weight} ${isGu ? "કિગ્રા" : "kg"}`
                        : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-[#276132]/12 bg-[#FAF3E4]/40 p-2.5">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#163B22]">
                      {t("productDetails.categoryLabel")}
                    </p>
                    <p className="truncate text-[#3A3229]/80">{productCat}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-[#276132]/12 bg-[#FAF3E4]/40 p-2.5">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#B5651D]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#163B22]">
                      {product.brand
                        ? t("productDetails.brandLabel")
                        : t("productDetails.subcategoryLabel")}
                    </p>
                    <p className="truncate text-[#3A3229]/80">
                      {product.brand || productSub || "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#276132]/10 bg-[#F3F7F2]/60 px-5 py-3.5 sm:px-6">
        <Link
          to={`/products/${product.slug}`}
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#276132] transition hover:text-[#163B22] hover:underline sm:text-sm"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          {t("products.viewDetails")}
        </Link>

        <Button
          type="button"
          onClick={onClose}
          className="rounded-full bg-[#163B22] px-5 text-xs font-semibold text-white hover:bg-[#276132] sm:text-sm"
        >
          {t("common.close")}
        </Button>
      </div>
    </>
  )
}
