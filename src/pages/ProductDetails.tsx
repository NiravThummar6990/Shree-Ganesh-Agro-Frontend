import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ShoppingCart, Package, Leaf } from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import { Button } from "@/components/ui/button"
import { isNotFoundError } from "@/features/products/product.api"
import { useProduct } from "@/features/products/use-products"

const ProductDetailsSkeleton = () => (
  <PageContent>
    <div
      className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
    >
      <div className="mb-7 h-10 w-44 rounded-full bg-green-100" />
      <div className="grid overflow-hidden rounded-2xl border border-green-100 bg-white md:grid-cols-2">
        <div className="min-h-[320px] bg-green-50 md:min-h-[480px]" />
        <div className="space-y-4 p-6 sm:p-10">
          <div className="h-8 w-28 rounded-full bg-green-100" />
          <div className="h-8 w-3/4 rounded bg-green-100" />
          <div className="h-4 w-full rounded bg-green-50" />
          <div className="h-4 w-2/3 rounded bg-green-50" />
        </div>
      </div>
    </div>
  </PageContent>
)

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: product, isPending, isError, error, refetch } = useProduct(id)

  if (isPending) {
    return <ProductDetailsSkeleton />
  }

  // A server or network problem is not the same as "product does not exist".
  if (isError && !isNotFoundError(error)) {
    return (
      <PageContent>
        <div
          role="alert"
          className="mx-auto max-w-4xl px-4 py-16 text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900">
            Could not load this product
          </h1>

          <p className="mt-3 text-gray-600">
            Please check your connection and try again.
          </p>

          <Button
            onClick={() => void refetch()}
            className="mt-6 bg-green-700 text-white hover:bg-green-800"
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
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <Package className="h-10 w-10 text-green-700" />
          </div>

          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            Product Not Found
          </h1>

          <p className="mt-3 text-gray-600">
            Sorry, the product you are looking for does not exist.
          </p>

          <Button
            onClick={() => navigate("/products")}
            className="mt-6 bg-green-700 text-white hover:bg-green-800"
          >
            View All Products
          </Button>
        </div>
      </PageContent>
    )
  }

  return (
    <PageContent>
      <div className="min-h-[70vh] bg-[#f7faf5]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => navigate("/products")}
            className="mb-7 gap-2 rounded-full border-green-200 bg-white text-green-800 hover:bg-green-400 dark:hover:bg-green-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Button>

          {/* Product Details Card */}
          <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
            <div className="grid items-center gap-0 md:grid-cols-2">
              {/* Product Image */}
              <div className="flex min-h-[320px] items-center justify-center bg-gradient-to-br from-green-50 via-white to-[#eaf7dd] p-6 sm:p-10 md:min-h-[480px]">
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/70 p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-[420px] w-full object-contain transition-transform duration-300 hover:scale-105"
                  />
                </div>
              </div>

              {/* Product Information */}
              <div className="p-6 sm:p-10 lg:p-12">
                {/* Category */}
                <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                  <Leaf className="h-4 w-4" />
                  {product.category}
                </div>

                {/* Product Name */}
                <h1 className="mt-5 text-2xl leading-tight font-bold text-gray-900 sm:text-3xl lg:text-4xl">
                  {product.name}
                </h1>

                {/* Description */}
                <p className="mt-5 text-base leading-7 text-gray-600">
                  {product.description}
                </p>

                {/* Divider */}
                <div className="my-6 border-t border-gray-100" />

                {/* Price */}
                <p className="text-sm font-medium text-gray-500">Price</p>

                <div className="mt-2 flex flex-wrap items-baseline gap-2">
                  <span className="text-3xl font-bold text-green-800 sm:text-4xl">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm text-gray-500">
                    / {product.unit}
                  </span>
                </div>

                {/* Product Unit */}
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50/70 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-green-700 shadow-sm">
                    <Package className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Packaging / Unit
                    </p>
                    <p className="mt-1 text-sm text-gray-600">{product.unit}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    onClick={() => navigate("/products")}
                    className="h-12 flex-1 rounded-lg bg-green-700 font-semibold text-white hover:bg-green-800"
                  >
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Explore Products
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => navigate("/contact")}
                    className="h-12 rounded-lg border-green-200 px-6 font-semibold text-green-800 dark:hover:bg-green-700"
                  >
                    Contact Us
                  </Button>
                </div>

                {/* Footer Note */}
                <p className="mt-5 text-xs leading-5 text-gray-500">
                  Product information and pricing are displayed as provided in
                  the current product catalogue.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Information */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-white p-5">
              <Leaf className="mt-1 h-5 w-5 shrink-0 text-green-700" />

              <div>
                <h2 className="font-semibold text-gray-900">
                  Quality Agriculture Products
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Explore grains, seeds and pulses from our product catalogue.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-white p-5">
              <Package className="mt-1 h-5 w-5 shrink-0 text-green-700" />

              <div>
                <h2 className="font-semibold text-gray-900">
                  Product Information
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Check the product description, price and packaging unit before
                  contacting us.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContent>
  )
}