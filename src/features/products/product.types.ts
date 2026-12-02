// Shapes returned by the backend (field names follow the Mongoose models).
export type ApiProductImage = {
    url: string
    public_id: string
  }
  
  export type ApiCategoryRef = {
    _id: string
    Name: string
    Slug: string
  }
  
  export type ApiSubcategoryRef = {
    _id: string
    Name: string
    Slug: string
    Category_id: ApiCategoryRef | null
  }
  
  export type ApiProduct = {
    _id: string
    Name: string
    Slug: string
    Description: string | null
    Price: number | null
    Stock: number | null
    Unit: string
    Weight: number
    Images: ApiProductImage[]
    Subcategory_id: ApiSubcategoryRef | null
    isFeatured: boolean
    isActive: boolean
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
  
  export type ProductSort = "newest" | "oldest" | "price_asc" | "price_desc" | "name"
  
  export type ProductListParams = {
    search?: string
    category?: string
    subcategory?: string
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
    description: string
    image: string
    price: number
    unit: string
    category: string
    inStock: boolean
  }
  
  export type ProductList = {
    products: Product[]
    total: number
    page: number
    pages: number
  }