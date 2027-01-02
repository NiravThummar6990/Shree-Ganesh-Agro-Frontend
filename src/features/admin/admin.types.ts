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
  nextStatuses: OrderStatus[]
  driverToken?: string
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

export type AdminDailyStat = {
  date: string
  orders: number
  revenue: number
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
  daily?: AdminDailyStat[]
}

export type AdminStatsResponse = {
  success: boolean
  data: AdminStats
}

export type AdminProduct = ApiProduct & {
  lowStockLimit: number
  batchNumber: string
  gstPercentage: number
  manufacturedDate: string | null
  expiryDate: string | null
}

export type ProductExpiryFilter = "expired" | "soon" | "alerts" | "has_expiry"

export type AdminProductParams = {
  search?: string
  page?: number
  limit?: number
  sort?: ProductSort | "expiry_asc"
  lowStock?: boolean
  active?: boolean
  expiry?: ProductExpiryFilter
  expiryDays?: number
}

export type AdminProductResponse = {
  success: boolean
  message?: string
  data: AdminProduct
}

export type ProductQuickUpdate = Partial<{
  Stock: number
  isActive: boolean
  isFeatured: boolean
}>

export type AdminCategory = {
  _id: string
  Name: string
  Name_gu?: string | null
  Slug: string
  Description: string | null
  Description_gu?: string | null
  Image?: {
    url: string
    public_id: string
  }
  isActive: boolean
  subcategoryCount?: number
  createdAt?: string
}

export type SubcategoryOption = {
  _id: string
  Name: string
  Name_gu?: string | null
  Slug: string
  Description?: string | null
  Description_gu?: string | null
  isActive?: boolean
  productCount?: number
  Category_id: {
    _id: string
    Name: string
    Name_gu?: string | null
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

export type AdminOffer = {
  _id: string
  Title: string
  Title_gu?: string | null
  Description: string
  Description_gu?: string | null
  discountPercentage: number
  startDate: string
  endDate: string
  isActive: boolean
  Product_id: {
    _id: string
    Name: string
    Name_gu?: string | null
    Slug: string
    Price: number
    Images: { url: string; public_id: string }[]
    Unit: string
    Unit_gu?: string | null
    Stock: number
    isActive: boolean
  } | null
  createdAt: string
}

export type AdminUser = {
  _id: string
  fullName: string
  Email: string
  Phone: string
  Avatar?: { url: string; public_id: string }
  Role: "User" | "Admin"
  isVerified: boolean
  isBlocked: boolean
  orderCount: number
  totalSpent: number
  createdAt: string
}

export type AdminUsersResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: AdminUser[]
}

export type AdminContactMessage = {
  _id: string
  name: string
  email: string
  message: string
  status: "New" | "Resolved"
  createdAt: string
}

export type SalesReportParams = {
  startDate?: string
  endDate?: string
  status?: string
  paymentMethod?: "ALL" | "COD" | "ONLINE"
}

export type SalesReportOrderRow = {
  id: string
  orderNumber: string
  createdAt: string
  customerName: string
  customerEmail: string
  city: string
  state: string
  status: OrderStatus
  paymentMethod: "COD" | "ONLINE"
  paymentStatus: string
  itemCount: number
  subtotal: number
  deliveryFee: number
  totalAmount: number
}

export type SalesReportData = {
  summary: {
    totalOrders: number
    activeOrders: number
    deliveredOrders: number
    openOrders: number
    cancelledOrders: number
    grossRevenue: number
    deliveredRevenue: number
    pendingRevenue: number
    totalDeliveryFees: number
    averageOrderValue: number
    totalItemsSold: number
  }
  statusBreakdown: Array<{
    status: OrderStatus
    count: number
    revenue: number
  }>
  paymentBreakdown: {
    COD: { count: number; revenue: number }
    ONLINE: { count: number; revenue: number }
  }
  daily: Array<{ date: string; orders: number; revenue: number }>
  topProducts: Array<{
    productId: string
    name: string
    nameGu?: string
    unit: string
    unitGu?: string
    quantitySold: number
    revenue: number
    orderCount: number
  }>
  orders: SalesReportOrderRow[]
}

export type AdminReviewSort = "newest" | "oldest" | "rating_desc" | "rating_asc"

export type AdminReviewParams = {
  page?: number
  limit?: number
  rating?: number | "all"
  sort?: AdminReviewSort
  search?: string
}

export type AdminReview = {
  id: string
  rating: number
  comment: string
  verifiedBuyer: boolean
  createdAt: string
  updatedAt: string
  user: {
    id: string
    fullName: string
    email: string
    avatarUrl: string
  }
  product: {
    id: string
    name: string
    slug: string
    image: string
    price: number
    unit: string
  } | null
}

export type AdminReviewsResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  summary: {
    totalReviews: number
    averageRating: number
    positiveCount: number
    lowRatingCount: number
    breakdown: Record<1 | 2 | 3 | 4 | 5, number>
  }
  data: AdminReview[]
}
