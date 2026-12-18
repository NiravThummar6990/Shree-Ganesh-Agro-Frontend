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
  Pending: "border-[#D9A404]/40 bg-[#D9A404]/15 text-[#8A6A00]",
  Confirmed: "border-[#276132]/30 bg-[#EAF7DD] text-[#163B22]",
  Processing: "border-[#B5651D]/30 bg-[#FAF3E4] text-[#B5651D]",
  Shipped: "border-[#276132]/40 bg-[#276132]/15 text-[#163B22]",
  Delivered: "border-[#276132] bg-[#276132] text-white",
  Cancelled: "border-[#C1440E]/30 bg-[#C1440E]/10 text-[#C1440E]",
}

export const paymentLabels: Record<Order["paymentMethod"], string> = {
  COD: "Cash on Delivery",
  ONLINE: "Online Payment",
}
