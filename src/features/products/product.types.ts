// Shapes returned by the backend (field names follow the Mongoose models).
export type ApiProductImage = {
  url: string
  public_id: string
}

export type ApiCategoryRef = {
  _id: string
  Name: string
  Name_gu?: string | null
  Slug: string
}

export type ApiSubcategoryRef = {
  _id: string
  Name: string
  Name_gu?: string | null
  Slug: string
  Category_id: ApiCategoryRef | null
}

export type ApiBrandRef = {
  _id: string
  Name: string
  Slug: string
  Logo?: ApiProductImage
}

export type ApiOfferRef = {
  _id: string
  Title: string
  Title_gu?: string | null
  discountPercentage: number
  startDate: string
  endDate: string
  isActive: boolean
}

export type ApiProduct = {
  _id: string
  Name: string
  Name_gu?: string | null
  Slug: string
  Description: string | null
  Description_gu?: string | null
  Price: number | null
  Stock: number | null
  Unit: string
  Unit_gu?: string | null
  Weight: number
  gstPercentage?: number
  Images: ApiProductImage[]
  Subcategory_id: ApiSubcategoryRef | null
  Brand_id?: ApiBrandRef | null
  Offer_id?: ApiOfferRef | null
  isFeatured: boolean
  isActive: boolean
  soldCount?: number
  averageRating?: number
  reviewCount?: number
  createdAt: string
  updatedAt: string
}

export type ProductListResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: ApiProduct[]
}

export type ProductResponse = {
  success: boolean
  data: ApiProduct
}

export type ProductSort =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "name"
  | "bestselling"
  | "rating"

export type ProductListParams = {
  search?: string
  category?: string
  subcategory?: string
  brand?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  featured?: boolean
  sort?: ProductSort
  page?: number
  limit?: number
}

// Shape used by the UI (cart, product cards, details page).
export type Product = {
  id: string
  slug: string
  name: string
  nameGu?: string
  description: string
  descriptionGu?: string
  image: string
  images: string[]
  price: number
  originalPrice?: number
  discountPercentage?: number
  offerTitle?: string
  offerTitleGu?: string
  unit: string
  unitGu?: string
  weight: number
  category: string
  categoryGu?: string
  categorySlug: string
  subcategory: string
  subcategoryGu?: string
  brand?: string
  stock: number
  inStock: boolean
  soldCount?: number
  averageRating?: number
  reviewCount?: number
}

export type ProductList = {
  products: Product[]
  total: number
  page: number
  pages: number
}
