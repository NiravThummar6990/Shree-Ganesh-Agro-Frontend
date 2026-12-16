import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import OrderStatusBadge from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import {
  useAdminOrders,
  useAdminStats,
  useLowStockProducts,
} from "@/features/admin/use-admin"
import { ORDER_STATUSES } from "@/features/orders/order-status"
import { formatDateTime, formatPrice } from "@/lib/format"

type StatCardProps = {
  label: string
  value: string | number
  hint?: string
  to?: string
  tone?: "default" | "warning" | "danger"
}

const toneStyles = {
  default: "text-[#163B22]",
  warning: "text-[#8A6A00]",
  danger: "text-red-700",
}

function StatCard({ label, value, hint, to, tone = "default" }: StatCardProps) {
  const body = (
    <div className="h-full rounded-lg border border-[#276132]/10 bg-white p-4 shadow-[0_4px_20px_rgba(22,59,34,0.05)] transition-shadow hover:shadow-md">
      <p className="font-['Inter'] text-xs font-semibold tracking-wide text-[#3A3229]/60 uppercase">
        {label}
      </p>

      <p
        className={`mt-2 font-['Fraunces'] text-2xl font-bold sm:text-3xl ${toneStyles[tone]}`}
      >
        {value}
      </p>

      {hint && (
        <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/60">{hint}</p>
      )}
    </div>
  )

  return to ? (
    <Link to={to} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A404]">
      {body}
    </Link>
  ) : (
    body
  )
}

type PanelProps = {
  title: string
  children: ReactNode
}

function Panel({ title, children }: PanelProps) {
  return (
    <section className="rounded-lg border border-[#276132]/10 bg-white p-5 shadow-[0_4px_20px_rgba(22,59,34,0.05)]">
      <h2 className="mb-4 font-['Fraunces'] text-lg font-bold text-[#163B22]">
        {title}
      </h2>

      {children}
    </section>
  )
}

export default function AdminDashboard() {
  const stats = useAdminStats()
  const recent = useAdminOrders({ limit: 5 })
  const lowStock = useLowStockProducts(5)

  if (stats.isError) {
    return (
      <div role="alert" className="py-12 text-center">
        <h2 className="text-xl font-semibold text-[#163B22]">
          Could not load the dashboard
        </h2>

        <Button
          type="button"
          onClick={() => void stats.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          Try again
        </Button>
      </div>
    )
  }

  if (!stats.data) {
    return (
      <div
        className="grid animate-pulse grid-cols-2 gap-4 lg:grid-cols-4"
        aria-busy="true"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-28 rounded-lg bg-white" />
        ))}
      </div>
    )
  }

  const { orders, revenue, products, customers } = stats.data
  const toNeedsAction = "/admin/orders?status=Pending"

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Orders"
          value={orders.total}
          hint={`${orders.last24Hours} in the last 24 hours`}
          to="/admin/orders"
        />
        <StatCard
          label="Waiting for you"
          value={orders.byStatus.Pending}
          hint="Pending orders"
          to={toNeedsAction}
          tone={orders.byStatus.Pending > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Revenue (delivered)"
          value={formatPrice(revenue.delivered)}
          hint="Cancelled orders excluded"
        />
        <StatCard
          label="Open orders value"
          value={formatPrice(revenue.open)}
          hint="Placed, not delivered yet"
        />
        <StatCard label="Customers" value={customers} />
        <StatCard
          label="Active products"
          value={products.active}
          hint={`${products.total} in total`}
          to="/admin/products"
        />
        <StatCard
          label="Low stock"
          value={products.lowStock}
          to="/admin/products?filter=low"
          tone={products.lowStock > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Out of stock"
          value={products.outOfStock}
          to="/admin/products?filter=low"
          tone={products.outOfStock > 0 ? "danger" : "default"}
        />
      </div>

      <Panel title="Orders by status">
        <div className="flex flex-wrap gap-3">
          {ORDER_STATUSES.map((status) => (
            <Link
              key={status}
              to={`/admin/orders?status=${status}`}
              className="flex items-center gap-2 rounded-full border border-[#276132]/15 px-3 py-1.5 transition-colors hover:bg-[#F3F7F2]"
            >
              <OrderStatusBadge status={status} />
              <span className="font-['Inter'] text-sm font-bold text-[#163B22]">
                {orders.byStatus[status]}
              </span>
            </Link>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Latest orders">
          {recent.isPending && (
            <div className="h-32 animate-pulse rounded bg-[#F3F7F2]" aria-busy="true" />
          )}

          {recent.data?.data.length === 0 && (
            <p className="text-sm text-gray-600">No orders yet.</p>
          )}

          <ul className="divide-y divide-[#276132]/10">
            {recent.data?.data.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/admin/orders?q=${encodeURIComponent(order.orderNumber)}`}
                  className="flex items-center justify-between gap-3 py-3 hover:bg-[#F3F7F2]/60"
                >
                  <div className="min-w-0">
                    <p className="truncate font-['Inter'] text-sm font-semibold text-[#163B22]">
                      {order.orderNumber}
                    </p>

                    <p className="truncate font-['Inter'] text-xs text-[#3A3229]/60">
                      {order.customer?.fullName ?? "Customer"} ·{" "}
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-['Inter'] text-sm font-semibold text-[#276132]">
                      {formatPrice(order.totalAmount)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Needs restocking">
          {lowStock.isPending && (
            <div className="h-32 animate-pulse rounded bg-[#F3F7F2]" aria-busy="true" />
          )}

          {lowStock.data?.data.length === 0 && (
            <p className="text-sm text-gray-600">
              All products have enough stock.
            </p>
          )}

          <ul className="divide-y divide-[#276132]/10">
            {lowStock.data?.data.map((product) => {
              const stock = product.Stock ?? 0

              return (
                <li key={product._id}>
                  <Link
                    to={`/admin/products/${product._id}`}
                    className="flex items-center justify-between gap-3 py-3 hover:bg-[#F3F7F2]/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-['Inter'] text-sm font-semibold text-[#163B22]">
                        {product.Name}
                      </p>

                      <p className="font-['Inter'] text-xs text-[#3A3229]/60">
                        Alert when {product.lowStockLimit} or fewer
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 font-['Inter'] text-xs font-semibold ${
                        stock <= 0
                          ? "bg-red-100 text-red-700"
                          : "bg-[#D9A404]/15 text-[#8A6A00]"
                      }`}
                    >
                      {stock <= 0 ? "Out of stock" : `${stock} left`}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </div>
  )
}