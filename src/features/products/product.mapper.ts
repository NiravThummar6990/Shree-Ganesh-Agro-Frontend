import type {
    ApiProduct,
    Product,
    ProductList,
    ProductListResponse,
  } from "./product.types"
  
  const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#F3F7F2"/></svg>'
  )}`
  
  export const toProduct = (product: ApiProduct): Product => ({
    id: product._id,
    slug: product.Slug,
    name: product.Name,
    description: product.Description ?? "",
    image: product.Images[0]?.url ?? PLACEHOLDER_IMAGE,
    price: product.Price ?? 0,
    unit: product.Unit,
    category: product.Subcategory_id?.Category_id?.Name ?? "Other",
    inStock: (product.Stock ?? 0) > 0,
  })
  
  export const toProductList = (response: ProductListResponse): ProductList => ({
    products: response.data.map(toProduct),
    total: response.total,
    page: response.page,
    pages: response.pages,
  })