import { Badge } from "@/components/ui/badge"
import { statusStyles } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"
import { useAppLanguage } from "@/i18n"

type OrderStatusBadgeProps = {
  status: OrderStatus
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const { t } = useAppLanguage()

  return (
    <Badge
      variant="outline"
      className={`rounded-full px-3 py-0.5 font-sans text-xs font-semibold whitespace-nowrap ${statusStyles[status]}`}
    >
      {t(`orders.statuses.${status}`)}
    </Badge>
  )
}
