import { Link, useSearchParams } from "react-router-dom"

import PageContent from "@/components/layout/PageContent"
import { Button } from "@/components/ui/button"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
import { useCart } from "@/context/cart-context"
import { useProducts } from "@/features/products/use-products"

const PRODUCTS_PER_PAGE = 50
const SKELETON_COUNT = 8

const categoryStyles: Record<string, string> = {
  Grain: "border-[#B5651D] text-[#B5651D]",
  Seed: "border-[#276132] text-[#276132]",
  Pulse: "border-[#194023] text-[#194023]",
  Fertilizer: "border-[#8A6A00] text-[#8A6A00]",
}

const defaultCategoryStyle = "border-[#194023] text-[#194023]"

const ProductCardSkeleton = () => (
  <div
    className="animate-pulse overflow-hidden rounded-lg bg-white shadow-[0_4px_20px_rgba(22,59,34,0.08)]"
    aria-hidden="true"
  >
    <div className="h-28 w-full bg-[#F3F7F2] sm:h-36 md:h-44 lg:h-48" />
    <div className="space-y-3 p-3 md:p-5">
      <div className="h-4 w-3/4 rounded bg-[#F3F7F2]" />
      <div className="h-3 w-full rounded bg-[#F3F7F2]" />
      <div className="h-3 w-2/3 rounded bg-[#F3F7F2]" />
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

    <p className="mt-2 text-sm text-gray-600">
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
  const [searchParams] = useSearchParams()
  const { addToCart } = useCart()

  const searchQuery = (searchParams.get("search") ?? "").trim()

  const { data, isPending, isError, isPlaceholderData, refetch } = useProducts({
    search: searchQuery || undefined,
    limit: PRODUCTS_PER_PAGE,
  })

  const products = data?.products ?? []
  const total = data?.total ?? 0

  return (
    <PageContent>
      <div className="bg-[#f3f7f2] px-3 py-8 sm:px-6 md:px-8">
        {/* Hero */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="mb-3 inline-block font-['Inter'] text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
            From the Fields of Gujarat
          </span>

          <h1 className="mb-4 font-['Fraunces'] text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
            {searchQuery ? "Search Results" : "Our Products"}
          </h1>

          <div className="mx-auto mb-5 flex items-center justify-center gap-2">
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
          </div>

          <p className="font-['Inter'] text-sm leading-relaxed text-[#3A3229]/80 sm:text-base">
            {searchQuery
              ? `Showing results for "${searchQuery}"`
              : "Sourced directly from local farmers and graded for quality, every sack we sell carries the same promise: freshness you can trust."}
          </p>

          {searchQuery && (
            <p className="mt-2 text-sm text-[#276132]">
              {total} product
              {total !== 1 ? "s" : ""} found
            </p>
          )}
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
            products.map((product) => (
              <div
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_4px_20px_rgba(22,59,34,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(22,59,34,0.16)]"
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
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div
                    className={`absolute top-1.5 right-1.5 flex h-9 w-9 rotate-6 items-center justify-center rounded-full border border-dashed bg-white/90 font-['Inter'] text-[7px] font-bold tracking-wide uppercase backdrop-blur-sm sm:top-2 sm:right-2 sm:h-11 sm:w-11 sm:border-2 sm:text-[8px] md:h-14 md:w-14 md:text-[10px] ${categoryStyles[product.category] ?? defaultCategoryStyle}`}
                  >
                    {product.category}
                  </div>
                </div>

                {/* Product Details */}
                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5 md:p-5">
                  <h2 className="mb-1 line-clamp-1 font-['Fraunces'] text-sm font-semibold text-[#163B22] sm:mb-1.5 sm:text-base md:text-xl">
                    <Link
                      to={`/products/${product.slug}`}
                      className="hover:underline"
                    >
                      {product.name}
                    </Link>
                  </h2>

                  <p className="mb-2.5 line-clamp-2 flex-1 font-['Inter'] text-[11px] leading-snug text-[#3A3229]/75 sm:mb-4 sm:text-xs md:mb-5 md:text-sm md:leading-relaxed">
                    {product.description}
                  </p>

                  <div className="flex justify-between gap-2 border-t border-dashed border-[#194023]/15 pt-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-0 sm:pt-4">
                    <div className="flex flex-col">
                      <span className="font-['JetBrains_Mono'] text-sm font-semibold text-[#163B22] sm:text-base md:text-lg">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>

                      <span className="font-['Inter'] text-[10px] text-[#3A3229]/60 sm:text-xs">
                        per {product.unit}
                      </span>
                    </div>

                    <Button
                      type="button"
                      aria-label={
                        product.inStock
                          ? `Add ${product.name} to cart`
                          : `${product.name} is out of stock`
                      }
                      disabled={!product.inStock}
                      onClick={() => addToCart(product)}
                      className="rounded-sm bg-[#D9A404] px-2.5 py-2.5 font-['Inter'] font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-3 sm:py-2 sm:text-sm"
                    >
                      <ShoppingCartIcon size={40} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

          {!isPending && !isError && products.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <h2 className="text-xl font-semibold text-[#163B22]">
                No products found
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Try searching with another product name or keyword.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageContent>
  )
}

export default Products