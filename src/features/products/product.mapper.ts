import type {
  ApiProduct,
  Product,
  ProductList,
  ProductListResponse,
} from "./product.types"
import { optimizeCloudinaryUrl } from "@/lib/format"

const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#F3F7F2"/></svg>'
)}`

const roundMoney = (value: number) => Math.round(value * 100) / 100

export const toProduct = (product: ApiProduct): Product => {
  const basePrice = product.Price ?? 0
  const offer = product.Offer_id
  const now = Date.now()
  const isOfferActive =
    Boolean(offer?.isActive) &&
    Number(offer?.discountPercentage) > 0 &&
    new Date(offer!.startDate).getTime() <= now &&
    new Date(offer!.endDate).getTime() >= now

  const discountPercentage = isOfferActive ? offer!.discountPercentage : undefined
  const effectivePrice = discountPercentage
    ? roundMoney(basePrice * (1 - discountPercentage / 100))
    : basePrice

  const rawImages =
    product.Images.length > 0
      ? product.Images.map((img) => img.url)
      : [PLACEHOLDER_IMAGE]
  const images = rawImages.map((url) => optimizeCloudinaryUrl(url, 1000))

  const stock = Math.max(0, product.Stock ?? 0)

  return {
    id: product._id,
    slug: product.Slug,
    name: product.Name,
    nameGu: product.Name_gu ?? "",
    description: product.Description ?? "",
    descriptionGu: product.Description_gu ?? "",
    image: optimizeCloudinaryUrl(rawImages[0], 600),
    images,
    price: effectivePrice,
    ...(discountPercentage && basePrice > effectivePrice
      ? {
          originalPrice: basePrice,
          discountPercentage,
          offerTitle: offer!.Title,
          offerTitleGu: offer!.Title_gu ?? "",
        }
      : {}),
    unit: product.Unit,
    unitGu: product.Unit_gu ?? "",
    weight: product.Weight ?? 0,
    category: product.Subcategory_id?.Category_id?.Name ?? "Other",
    categoryGu: product.Subcategory_id?.Category_id?.Name_gu ?? "",
    categorySlug: product.Subcategory_id?.Category_id?.Slug ?? "",
    subcategory: product.Subcategory_id?.Name ?? "",
    subcategoryGu: product.Subcategory_id?.Name_gu ?? "",
    brand: product.Brand_id?.Name,
    stock,
    inStock: stock > 0,
    ...(typeof product.soldCount === "number"
      ? { soldCount: product.soldCount }
      : {}),
    ...(typeof product.averageRating === "number"
      ? { averageRating: product.averageRating }
      : {}),
    ...(typeof product.reviewCount === "number"
      ? { reviewCount: product.reviewCount }
      : {}),
  }
}

export const toProductList = (response: ProductListResponse): ProductList => ({
  products: response.data.map(toProduct),
  total: response.total,
  page: response.page,
  pages: response.pages,
})
