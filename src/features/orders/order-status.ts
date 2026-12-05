import type { Order, OrderStatus } from "./order.types"

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
]

export const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-[#D9A404]/15 text-[#8A6A00]",
  Confirmed: "bg-[#276132]/10 text-[#276132]",
  Processing: "bg-[#276132]/10 text-[#276132]",
  Shipped: "bg-blue-100 text-blue-800",
  Delivered: "bg-[#276132] text-white",
  Cancelled: "bg-red-100 text-red-700",
}

export const paymentLabels: Record<Order["paymentMethod"], string> = {
  COD: "Cash on Delivery",
  ONLINE: "Online Payment",
}