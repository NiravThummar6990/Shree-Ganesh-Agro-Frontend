import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  Clock,
  IndianRupee,
  Package,
  PackageX,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import OrderStatusBadge from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DashboardSkeleton } from "@/components/ui/page-loader"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useAdminOrders,
  useAdminStats,
  useLowStockProducts,
} from "@/features/admin/use-admin"
import { ORDER_STATUSES } from "@/features/orders/order-status"
import { formatDateTime, formatPrice } from "@/lib/format"

type AccentTone =
  | "green"
  | "gold"
  | "teal"
  | "blue"
  | "purple"
  | "emerald"
  | "terracotta"
  | "red"

type StatCardProps = {
  label: string
  value: string | number
  hint?: string
  to?: string
  icon: ReactNode
  accent: AccentTone
}

const accentStyles: Record<
  AccentTone,
  { border: string; iconBg: string; iconText: string; valueText: string }
> = {
  green: {
    border: "border-l-[#276132]",
    iconBg: "bg-[#276132]/12",
    iconText: "text-[#276132]",
    valueText: "text-[#276132]",
  },
  gold: {
    border: "border-l-[#D9A404]",
    iconBg: "bg-[#D9A404]/15",
    iconText: "text-[#B88600]",
    valueText: "text-[#B88600]",
  },
  teal: {
    border: "border-l-[#0D9488]",
    iconBg: "bg-[#0D9488]/12",
    iconText: "text-[#0F766E]",
    valueText: "text-[#0F766E]",
  },
  blue: {
    border: "border-l-[#2563EB]",
    iconBg: "bg-[#2563EB]/12",
    iconText: "text-[#1D4ED8]",
    valueText: "text-[#1D4ED8]",
  },
  purple: {
    border: "border-l-[#7C3AED]",
    iconBg: "bg-[#7C3AED]/12",
    iconText: "text-[#6D28D9]",
    valueText: "text-[#6D28D9]",
  },
  emerald: {
    border: "border-l-[#16A34A]",
    iconBg: "bg-[#16A34A]/12",
    iconText: "text-[#15803D]",
    valueText: "text-[#15803D]",
  },
  terracotta: {
    border: "border-l-[#B5651D]",
    iconBg: "bg-[#B5651D]/12",
    iconText: "text-[#B5651D]",
    valueText: "text-[#B5651D]",
  },
  red: {
    border: "border-l-[#C1440E]",
    iconBg: "bg-[#C1440E]/12",
    iconText: "text-[#C1440E]",
    valueText: "text-[#C1440E]",
  },
}

const chartConfig = {
  revenue: {
    label: "Revenue (₹)",
    color: "#276132",
  },
  orders: {
    label: "Orders",
    color: "#D9A404",
  },
} satisfies ChartConfig

function StatCard({ label, value, hint, to, icon, accent }: StatCardProps) {
  const styles = accentStyles[accent]

  const card = (
    <div
      className={`flex h-full items-center gap-4 rounded-lg border border-[#276132]/12 border-l-4 ${styles.border} bg-white px-4 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md ${styles.iconBg} ${styles.iconText}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
          {label}
        </p>

        <p
          className={`mt-0.5 truncate font-heading text-2xl font-bold sm:text-[26px] ${styles.valueText}`}
        >
          {value}
        </p>

        {hint && (
          <p className="mt-0.5 truncate text-[11px] text-[#3A3229]/55">
            {hint}
          </p>
        )}
      </div>
    </div>
  )

  return to ? (
    <Link
      to={to}
      className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276132]"
    >
      {card}
    </Link>
  ) : (
    card
  )
}

export default function AdminDashboard() {
  const stats = useAdminStats()
  const recent = useAdminOrders({ limit: 5 })
  const lowStock = useLowStockProducts(5)

  if (stats.isError) {
    return (
      <div role="alert" className="py-12 text-center">
        <h2 className="font-heading text-xl font-semibold text-[#163B22]">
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
    return <DashboardSkeleton />
  }

  const { orders, revenue, products, customers, daily = [] } = stats.data
  const chartData = daily.map((item) => ({
    ...item,
    day: new Date(item.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            Store Overview
          </h1>
          <p className="text-sm text-[#3A3229]/70">
            Quick summary of today&apos;s orders, sales, and product stock.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link to="/admin/orders?status=Pending" />}
            variant="outline"
            className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
          >
            View Pending Orders ({orders.byStatus.Pending})
          </Button>
          <Button
            render={<Link to="/admin/reports" />}
            variant="outline"
            className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
          >
            Sales Report
          </Button>
          <Button
            render={<Link to="/admin/products/new" />}
            className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            + Add Product
          </Button>
        </div>
      </div>

      {/* Distinct Multi-Color KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={orders.total}
          hint={`${orders.last24Hours} in the last 24 hours`}
          to="/admin/orders"
          accent="green"
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="Needs Confirmation"
          value={orders.byStatus.Pending}
          hint="Pending orders waiting"
          to="/admin/orders?status=Pending"
          accent="gold"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Delivered Sales"
          value={formatPrice(revenue.delivered)}
          hint="Completed deliveries"
          accent="teal"
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <StatCard
          label="In-Progress Value"
          value={formatPrice(revenue.open)}
          hint="Placed, not delivered yet"
          accent="blue"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label="Customers"
          value={customers}
          hint="Registered buyers"
          to="/admin/customers"
          accent="purple"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Active Products"
          value={products.active}
          hint={`${products.total} products total`}
          to="/admin/products"
          accent="emerald"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Low Stock"
          value={products.lowStock}
          hint="Time to restock soon"
          to="/admin/products?filter=low"
          accent="terracotta"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          label="Out of Stock"
          value={products.outOfStock}
          hint="Unavailable to buy"
          to="/admin/products?filter=low"
          accent="red"
          icon={<PackageX className="h-5 w-5" />}
        />
      </div>

      {/* Chart + Order Status */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 border-[#276132]/15 bg-white shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-heading text-lg text-[#163B22]">
              Last 7 Days Sales
            </CardTitle>
            <CardDescription>
              Daily order total (excluding cancelled orders)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[240px] w-full">
              <BarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(val) => `₹${val}`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatPrice(Number(value))}
                    />
                  }
                />
                <Bar
                  dataKey="revenue"
                  fill="var(--color-revenue)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-[#276132]/15 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-lg text-[#163B22]">
              Orders by Status
            </CardTitle>
            <CardDescription>
              Click any status to filter orders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {ORDER_STATUSES.map((status) => (
              <Link
                key={status}
                to={`/admin/orders?status=${status}`}
                className="flex items-center justify-between rounded-lg border border-[#276132]/10 px-3 py-2 transition-colors hover:bg-[#F3F7F2]"
              >
                <OrderStatusBadge status={status} />
                <span className="font-mono text-sm font-bold text-[#163B22]">
                  {orders.byStatus[status]}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Latest Orders + Needs Restocking */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#276132]/15 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-lg text-[#163B22]">
                Latest Orders
              </CardTitle>
              <CardDescription>Most recent customer purchases</CardDescription>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-[#276132] hover:underline"
            >
              See all
            </Link>
          </CardHeader>
          <CardContent>
            {recent.isPending && (
              <div className="space-y-3 py-1" aria-busy="true">
                {Array.from({ length: 3 }, (_, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36 bg-[#EAF2E7]" />
                      <Skeleton className="h-3 w-44 bg-[#F3F7F2]" />
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <Skeleton className="h-4 w-16 bg-[#EAF2E7]" />
                      <Skeleton className="h-5 w-20 rounded-full bg-[#F3F7F2]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {recent.data?.data.length === 0 && (
              <p className="text-sm text-[#3A3229]/60">No orders yet.</p>
            )}

            <ul className="divide-y divide-[#276132]/10">
              {recent.data?.data.map((order) => (
                <li key={order.id}>
                  <Link
                    to={`/admin/orders?q=${encodeURIComponent(order.orderNumber)}`}
                    className="flex items-center justify-between gap-3 rounded px-1 py-3 hover:bg-[#F3F7F2]/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#163B22]">
                        {order.orderNumber}
                      </p>

                      <p className="truncate text-xs text-[#3A3229]/60">
                        {order.customer?.fullName ?? "Customer"} ·{" "}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-mono text-sm font-semibold text-[#276132]">
                        {formatPrice(order.totalAmount)}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-[#276132]/15 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-heading text-lg text-[#163B22]">
                Needs Restocking
              </CardTitle>
              <CardDescription>
                Products running low or out of stock
              </CardDescription>
            </div>
            <Link
              to="/admin/products?filter=low"
              className="text-xs font-semibold text-[#276132] hover:underline"
            >
              Manage stock
            </Link>
          </CardHeader>
          <CardContent>
            {lowStock.isPending && (
              <div className="space-y-3 py-1" aria-busy="true">
                {Array.from({ length: 3 }, (_, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-40 bg-[#EAF2E7]" />
                      <Skeleton className="h-3 w-28 bg-[#F3F7F2]" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full bg-[#FAF3E4]" />
                  </div>
                ))}
              </div>
            )}

            {lowStock.data?.data.length === 0 && (
              <p className="text-sm text-[#3A3229]/60">
                All products have plenty of stock.
              </p>
            )}

            <ul className="divide-y divide-[#276132]/10">
              {lowStock.data?.data.map((product) => {
                const stock = product.Stock ?? 0

                return (
                  <li key={product._id}>
                    <Link
                      to={`/admin/products/${product._id}`}
                      className="flex items-center justify-between gap-3 rounded px-1 py-3 hover:bg-[#F3F7F2]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#163B22]">
                          {product.Name}
                        </p>

                        <p className="text-xs text-[#3A3229]/60">
                          Low stock alert at {product.lowStockLimit}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          stock <= 0
                            ? "bg-[#C1440E]/15 text-[#C1440E]"
                            : "bg-[#D9A404]/20 text-[#8A6A00]"
                        }`}
                      >
                        {stock <= 0 ? "Out of stock" : `${stock} left`}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
