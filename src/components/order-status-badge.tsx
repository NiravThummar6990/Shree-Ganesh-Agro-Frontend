import { statusStyles } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"

type OrderStatusBadgeProps = {
  status: OrderStatus
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={`rounded-full px-3 py-1 font-['Inter'] text-xs font-semibold whitespace-nowrap ${statusStyles[status]}`}
    >
      {status}
    </span>
  )
}