import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"

import PageContent from "@/components/layout/PageContent"
import { Button } from "@/components/ui/button"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
import { useCart } from "@/context/CartContext"

type Category = "Grain" | "Seed" | "Pulse"

type Product = {
  id: number
  name: string
  description: string
  image: string
  price: number
  unit: string
  category: Category
}

const sampleProducts: Product[] = [
  {
    id: 1,
    name: "Premium Basmati Rice",
    description:
      "Long-grain basmati rice, aromatic and perfect for special occasions.",
    image: "/image/basmati.jpg",
    price: 1200,
    unit: "50kg bag",
    category: "Grain",
  },
  {
    id: 2,
    name: "Wheat Grains",
    description: "High-quality wheat grains suitable for chapati and baking.",
    image: "/image/Wheat.jpg",
    price: 850,
    unit: "50kg bag",
    category: "Grain",
  },
  {
    id: 3,
    name: "Yellow Mustard Seeds",
    description: "Pure yellow mustard seeds, ideal for pickles and tempering.",
    image: "/image/offer3.jpg",
    price: 450,
    unit: "25kg bag",
    category: "Seed",
  },
  {
    id: 4,
    name: "Soybean",
    description: "Protein-rich soybeans for all your healthy meal needs.",
    image: "/image/soyabeen.jpg",
    price: 600,
    unit: "40kg bag",
    category: "Pulse",
  },
  {
    id: 5,
    name: "Black Blob",
    description:
      "High-quality black sesame seeds rich in flavor and nutrition.",
    image: "/image/tal.jpg",
    price: 700,
    unit: "10kg bag",
    category: "Seed",
  },
]

const categoryStyles: Record<Category, string> = {
  Grain: "border-[#B5651D] text-[#B5651D]",
  Seed: "border-[#276132] text-[#276132]",
  Pulse: "border-[#194023] text-[#194023]",
}

const Products = () => {
  const [products] = useState<Product[]>(sampleProducts)
  const [searchParams] = useSearchParams()
  const { addToCart } = useCart()

  const searchQuery = (searchParams.get("search") ?? "").trim()

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products

    const query = searchQuery.toLowerCase()

    return products.filter((product) =>
      [product.name, product.description, product.category, product.unit].some(
        (value) => value.toLowerCase().includes(query)
      )
    )
  }, [products, searchQuery])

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
              {filteredProducts.length} product
              {filteredProducts.length !== 1 ? "s" : ""} found
            </p>
          )}
        </div>

        {/* Products Grid */}
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 md:gap-6 xl:grid-cols-5 xl:gap-7">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_4px_20px_rgba(22,59,34,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(22,59,34,0.16)]"
              >
                {/* Product Image */}
                <div className="relative h-28 w-full overflow-hidden sm:h-36 md:h-44 lg:h-48">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div
                    className={`absolute top-1.5 right-1.5 flex h-9 w-9 rotate-6 items-center justify-center rounded-full border border-dashed bg-white/90 font-['Inter'] text-[7px] font-bold tracking-wide uppercase backdrop-blur-sm sm:top-2 sm:right-2 sm:h-11 sm:w-11 sm:border-2 sm:text-[8px] md:h-14 md:w-14 md:text-[10px] ${categoryStyles[product.category]}`}
                  >
                    {product.category}
                  </div>
                </div>

                {/* Product Details */}
                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5 md:p-5">
                  <h2 className="mb-1 line-clamp-1 font-['Fraunces'] text-sm font-semibold text-[#163B22] sm:mb-1.5 sm:text-base md:text-xl">
                    {product.name}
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
                      aria-label={`Add ${product.name} to cart`}
                      onClick={() => addToCart(product)}
                      className="rounded-sm bg-[#D9A404] px-2.5 py-2.5 font-['Inter'] font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white sm:w-auto sm:px-3 sm:py-2 sm:text-sm"
                    >
                      <ShoppingCartIcon size={40} />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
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
