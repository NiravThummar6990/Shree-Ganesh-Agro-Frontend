import type {
  Order,
  OrderListParams,
  OrderStatus,
} from "@/features/orders/order.types"
import type {
  ApiProduct,
  ProductSort,
} from "@/features/products/product.types"

export type AdminOrder = Order & {
  // The status changes the backend will accept for this order right now
  nextStatuses: OrderStatus[]
  customer?: {
    id: string
    fullName: string
    email: string
  }
}

export type AdminOrderParams = OrderListParams & {
  q?: string
}

export type AdminOrderListResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: AdminOrder[]
}

export type AdminOrderResponse = {
  success: boolean
  message?: string
  data: AdminOrder
}

export type AdminStats = {
  orders: {
    total: number
    last24Hours: number
    byStatus: Record<OrderStatus, number>
  }
  revenue: {
    delivered: number
    open: number
  }
  products: {
    total: number
    active: number
    lowStock: number
    outOfStock: number
  }
  customers: number
}

export type AdminStatsResponse = {
  success: boolean
  data: AdminStats
}

// Admins also get the stock and tax fields that customers do not see.
export type AdminProduct = ApiProduct & {
  lowStockLimit: number
  batchNumber: string
  gstPercentage: number
  manufacturedDate: string | null
  expiryDate: string | null
}

export type AdminProductParams = {
  search?: string
  page?: number
  limit?: number
  sort?: ProductSort
  lowStock?: boolean
  active?: boolean
}

export type AdminProductResponse = {
  success: boolean
  message?: string
  data: AdminProduct
}

// The quick edits that are sent as plain JSON (no photos involved)
export type ProductQuickUpdate = Partial<{
  Stock: number
  isActive: boolean
  isFeatured: boolean
}>

export type SubcategoryOption = {
  _id: string
  Name: string
  Slug: string
  Category_id: {
    _id: string
    Name: string
    Slug: string
  } | null
}

export type SubcategoryListResponse = {
  success: boolean
  count: number
  data: SubcategoryOption[]
}

export type AdminProductListResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: AdminProduct[]
}