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
  state: string
  pincode: string
}

export type OrderItem = {
  id: string
  productId: string
  name: string
  image: string
  unit: string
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
}

export type OrderResponse = {
  success: boolean
  message?: string
  data: Order
}

export type OrderListResponse = {
  success: boolean
  count: number
  total: number
  page: number
  pages: number
  data: Order[]
}