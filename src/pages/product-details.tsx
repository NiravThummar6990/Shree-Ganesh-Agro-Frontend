import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle2,
  Leaf,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Tag,
  Zap,
} from "lucide-react"

import { AnimatePresence, motion } from "motion/react"

import PageContent from "@/components/layout/PageContent"
import ProductReviewsSection from "@/components/product-reviews"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FadeIn } from "@/components/ui/motion-primitives"
import { useCart } from "@/context/cart-context"
import { useIsAdmin } from "@/features/auth/useCurrentUser"
import { useProduct } from "@/features/products/use-products"
import { isNotFoundError } from "@/lib/errors"

const ProductDetailsSkeleton = () => (
  <PageContent>
    <div
      className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
    >
      <div className="mb-7 h-10 w-44 rounded-full bg-[#EAF2E7]" />
      <div className="grid overflow-hidden rounded-2xl border border-[#276132]/15 bg-white md:grid-cols-2">
        <div className="min-h-[320px] bg-[#FAF3E4]/60 md:min-h-[480px]" />
        <div className="space-y-4 p-6 sm:p-10">
          <div className="h-8 w-28 rounded-full bg-[#EAF2E7]" />
          <div className="h-8 w-3/4 rounded bg-[#EAF2E7]" />
          <div className="h-4 w-full rounded bg-[#EAF2E7]" />
          <div className="h-4 w-2/3 rounded bg-[#EAF2E7]" />
        </div>
      </div>
    </div>
  </PageContent>
)

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const isAdmin = useIsAdmin()

  const { data: product, isPending, isError, error, refetch } = useProduct(id)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)

  if (isPending) {
    return <ProductDetailsSkeleton />
  }

  if (isError && !isNotFoundError(error)) {
    return (
      <PageContent>
        <div
          role="alert"
          className="mx-auto max-w-4xl px-4 py-16 text-center"
        >
          <h1 className="font-heading text-3xl font-bold text-[#163B22]">
            Could not load this product
          </h1>

          <p className="mt-3 text-[#3A3229]/70">
            Please check your connection and try again.
          </p>

          <Button
            onClick={() => void refetch()}
            className="mt-6 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            Try again
          </Button>
        </div>
      </PageContent>
    )
  }

  if (!product) {
    return (
      <PageContent>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FAF3E4]">
            <Package className="h-10 w-10 text-[#B5651D]" />
          </div>

          <h1 className="mt-6 font-heading text-3xl font-bold text-[#163B22]">
            Product Not Found
          </h1>

          <p className="mt-3 text-[#3A3229]/70">
            Sorry, the product you are looking for does not exist or is no
            longer available.
          </p>

          <Button
            onClick={() => navigate("/products")}
            className="mt-6 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            View All Products
          </Button>
        </div>
      </PageContent>
    )
  }

  const maxQty = Math.min(Math.max(product.stock, 1), 100)
  const activeImage =
    product.images[selectedImageIndex] ?? product.images[0] ?? product.image

  const handleAddToCart = () => {
    addToCart(product, quantity)
  }

  const handleBuyNow = () => {
    addToCart(product, quantity)
    navigate("/cart")
  }

  return (
    <PageContent>
      <div className="min-h-[70vh] bg-[#F3F7F2]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => navigate("/products")}
            className="mb-7 gap-2 rounded-full border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD] hover:text-[#163B22]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Button>

          {/* Product Details Card */}
          <FadeIn className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_10px_40px_rgba(22,59,34,0.08)]">
            <div className="grid items-stretch gap-0 md:grid-cols-2">
              {/* Product Images */}
              <div className="flex flex-col justify-between bg-gradient-to-br from-[#F3F7F2] via-white to-[#FAF3E4] p-6 sm:p-10">
                <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-white/80 p-4 sm:min-h-[380px]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage}
                      src={activeImage}
                      alt={product.name}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="max-h-[400px] w-full object-contain transition-transform duration-300 hover:scale-105"
                    />
                  </AnimatePresence>

                  {product.discountPercentage && (
                    <Badge className="absolute top-3 left-3 bg-[#C1440E] px-3 py-1 text-xs font-bold text-white">
                      {product.discountPercentage}% OFF
                    </Badge>
                  )}
                </div>

                {product.images.length > 1 && (
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {product.images.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition ${
                          selectedImageIndex === idx
                            ? "border-[#D9A404] ring-2 ring-[#D9A404]/40"
                            : "border-[#276132]/15 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} view ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Information */}
              <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-12">
                <div>
                  {/* Category & Stock Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="gap-1.5 rounded-full bg-[#EAF7DD] px-3.5 py-1 text-xs font-semibold text-[#163B22]">
                      <Leaf className="h-3.5 w-3.5 text-[#276132]" />
                      {product.category}
                      {product.subcategory ? ` › ${product.subcategory}` : ""}
                    </Badge>

                    {product.inStock ? (
                      <Badge className="gap-1 rounded-full bg-[#276132]/10 px-3 py-1 text-xs font-semibold text-[#276132]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {product.stock <= 10
                          ? `Only ${product.stock} left`
                          : "In Stock"}
                      </Badge>
                    ) : (
                      <Badge className="rounded-full bg-[#C1440E]/15 px-3 py-1 text-xs font-semibold text-[#C1440E]">
                        Out of Stock
                      </Badge>
                    )}

                    {product.brand && (
                      <Badge
                        variant="outline"
                        className="rounded-full border-[#B5651D]/30 text-xs font-semibold text-[#B5651D]"
                      >
                        {product.brand}
                      </Badge>
                    )}
                  </div>

                  {/* Product Name */}
                  <h1 className="mt-5 font-heading text-2xl leading-tight font-bold text-[#163B22] sm:text-3xl lg:text-4xl">
                    {product.name}
                  </h1>

                  {Boolean(product.reviewCount && product.reviewCount > 0) && (
                    <a
                      href="#reviews"
                      className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-[#276132]/15 bg-[#EAF7DD]/80 px-3 py-1 text-xs font-semibold text-[#163B22] transition hover:bg-[#EAF7DD]"
                    >
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-[#163B22]">
                        {product.averageRating?.toFixed(1)}
                        <Star className="h-3.5 w-3.5 fill-[#D9A404] text-[#D9A404]" />
                      </span>
                      <span className="text-[#3A3229]/70">
                        ({product.reviewCount} Verified Review
                        {product.reviewCount === 1 ? "" : "s"})
                      </span>
                    </a>
                  )}

                  {product.offerTitle && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B5651D]">
                      <Tag className="h-3.5 w-3.5" />
                      Offer applied: {product.offerTitle}
                    </p>
                  )}

                  {/* Description */}
                  <p className="mt-4 text-base leading-7 text-[#3A3229]/80">
                    {product.description ||
                      "Quality agricultural product graded for reliable farm performance."}
                  </p>

                  <div className="my-6 border-t border-dashed border-[#276132]/15" />

                  {/* Price */}
                  <p className="text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                    Price
                  </p>

                  <div className="mt-2 flex flex-wrap items-baseline gap-3">
                    <span className="font-mono text-3xl font-bold text-[#163B22] sm:text-4xl">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    {product.originalPrice && (
                      <span className="font-mono text-lg text-[#3A3229]/45 line-through">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                      </span>
                    )}

                    <span className="text-sm text-[#3A3229]/70">
                      / {product.unit}
                    </span>
                  </div>

                  {/* Packaging & Weight */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/70 p-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#276132] shadow-sm">
                        <Package className="h-5 w-5" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#163B22]">
                          Packaging / Unit
                        </p>
                        <p className="text-sm text-[#3A3229]/80">
                          {product.unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/70 p-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#B5651D] shadow-sm">
                        <Leaf className="h-5 w-5" />
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#163B22]">
                          Weight
                        </p>
                        <p className="text-sm text-[#3A3229]/80">
                          {product.weight > 0
                            ? `${product.weight} kg`
                            : "Standard pack"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quantity + Actions */}
                <div className="mt-8 space-y-4">
                  {isAdmin ? (
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Button
                        type="button"
                        onClick={() => navigate(`/admin/products/${product.id}`)}
                        className="h-12 flex-1 rounded-full bg-[#163B22] font-bold text-white hover:bg-[#276132]"
                      >
                        Edit Product in Admin
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate("/admin")}
                        className="h-12 rounded-full border-[#276132]/25 px-6 font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                      >
                        Back to Admin Panel
                      </Button>
                    </div>
                  ) : (
                    <>
                      {product.inStock && (
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-semibold text-[#163B22]">
                            Quantity:
                          </span>
                          <div className="flex h-10 items-center rounded-full border border-[#276132]/20 bg-[#FAF3E4]/60 p-1">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              disabled={quantity <= 1}
                              onClick={() =>
                                setQuantity((q) => Math.max(1, q - 1))
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[#276132] transition hover:bg-white disabled:opacity-35"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-10 text-center font-mono text-sm font-bold text-[#163B22]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={quantity >= maxQty}
                              onClick={() =>
                                setQuantity((q) => Math.min(maxQty, q + 1))
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#276132] shadow-sm transition hover:bg-[#276132] hover:text-white disabled:opacity-35"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <Button
                          type="button"
                          disabled={!product.inStock}
                          onClick={handleAddToCart}
                          className="h-12 flex-1 rounded-full bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white disabled:opacity-50"
                        >
                          <ShoppingCart className="mr-2 h-5 w-5" />
                          {product.inStock ? "Add to Cart" : "Out of Stock"}
                        </Button>

                        {product.inStock && (
                          <Button
                            type="button"
                            onClick={handleBuyNow}
                            className="h-12 flex-1 rounded-full bg-[#163B22] font-bold text-white hover:bg-[#276132]"
                          >
                            <Zap className="mr-2 h-4 w-4 text-[#D9A404]" />
                            Buy Now
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate("/contact")}
                          className="h-12 rounded-full border-[#276132]/25 px-6 font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                        >
                          Ask Question
                        </Button>
                      </div>

                      <p className="text-xs leading-5 text-[#3A3229]/60">
                        Free delivery on orders of ₹999 or more · Cash on
                        Delivery available across India.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Bottom Information */}
          <FadeIn inView delay={0.08} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#276132]/15 bg-white p-5 shadow-sm">
              <Leaf className="mt-1 h-5 w-5 shrink-0 text-[#276132]" />

              <div>
                <h2 className="font-heading font-semibold text-[#163B22]">
                  Quality Agriculture Products
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#3A3229]/75">
                  Explore certified grains, seeds, pulses, and organic inputs
                  graded for consistent harvest results.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#276132]/15 bg-white p-5 shadow-sm">
              <Package className="mt-1 h-5 w-5 shrink-0 text-[#B5651D]" />

              <div>
                <h2 className="font-heading font-semibold text-[#163B22]">
                  Need Bulk Orders?
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#3A3229]/75">
                  Contact our team directly for wholesale rates, seasonal seed
                  bookings, or farming advice.
                </p>
              </div>
            </div>
          </FadeIn>

          {/* Verified Customer Reviews */}
          <FadeIn inView delay={0.1}>
            <ProductReviewsSection
              productId={product.id}
              productName={product.name}
            />
          </FadeIn>
        </div>
      </div>
    </PageContent>
  )
}
