import { Badge } from "@/components/ui/badge"
import { statusStyles } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"

type OrderStatusBadgeProps = {
  status: OrderStatus
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={`rounded-full px-3 py-0.5 font-sans text-xs font-semibold whitespace-nowrap ${statusStyles[status]}`}
    >
      {status}
    </Badge>
  )
}
