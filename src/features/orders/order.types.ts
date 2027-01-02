export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"

export type PaymentStatus = "Pending" | "Paid" | "Failed"

export type PaymentMethod = "COD" | "ONLINE"

export type ShippingAddress = {
  fullName: string
  phone: string
  addressLine: string
  city: string
  taluka?: string
  district?: string
  state: string
  pincode: string
}

export type OrderItem = {
  id: string
  productId: string
  name: string
  nameGu?: string
  image: string
  unit: string
  unitGu?: string
  price: number
  quantity: number
  subTotal: number
}

export type Order = {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod
  orderDate: string
  subtotal: number
  deliveryFee: number
  totalAmount: number
  shippingAddress: ShippingAddress
  items: OrderItem[]
  deliveryOtp?: string
  courierName?: string
  trackingNumber?: string
  confirmedAt?: string | null
  processingAt?: string | null
  shippedAt?: string | null
  deliveredAt?: string | null
  createdAt: string
}

export type CreateOrderInput = {
  items: { productId: string; quantity: number }[]
  shippingAddress: ShippingAddress
  paymentMethod: PaymentMethod
}

export type OrderListParams = {
  page?: number
  limit?: number
  status?: OrderStatus
  q?: string
}

export type RazorpayOrderPayload = {
  keyId: string
  orderId: string
  amount: number
  currency: string
}

export type VerifyPaymentInput = {
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

export type OrderResponse = {
  success: boolean
  message?: string
  data: Order
  razorpay?: RazorpayOrderPayload
}

export type DriverOrderView = {
  orderNumber: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  totalAmount: number
  courierName: string
  trackingNumber: string
  shippedAt: string | null
  deliveredAt: string | null
  requiresOtp: boolean
  shippingAddress: ShippingAddress
  items: Array<{
    id: string
    name: string
    nameGu?: string
    image: string
    unit: string
    unitGu?: string
    quantity: number
    subTotal: number
  }>
}

export type OrderListResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: Order[]
}