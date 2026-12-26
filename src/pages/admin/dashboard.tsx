import { useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  CalendarClock,
  Clock,
  IndianRupee,
  Package,
  PackageX,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import AdminPageHeader from "@/components/admin/admin-page-header"
import ExpiryStatusBadge from "@/components/admin/expiry-badge"
import StatCard from "@/components/admin/stat-card"
import OrderStatusBadge from "@/components/order-status-badge"
import LayoutDashboardIcon from "@/components/ui/layout-dashboard-icon"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useAdminOrders,
  useAdminStats,
  useExpiringProducts,
  useLowStockProducts,
} from "@/features/admin/use-admin"
import { ORDER_STATUSES } from "@/features/orders/order-status"
import { useAppLanguage } from "@/i18n"
import { formatDate, formatDateTime, formatPrice } from "@/lib/format"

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

type ExpiryFilterKey = "7" | "30" | "60" | "90" | "expired"

export default function AdminDashboard() {
  const { t, isGu, localizeText } = useAppLanguage()
  const [expiryFilter, setExpiryFilter] = useState<ExpiryFilterKey>("30")
  const expiryDays =
    expiryFilter === "expired" ? 30 : Number(expiryFilter) || 30
  const stats = useAdminStats()
  const recent = useAdminOrders({ limit: 5 })
  const lowStock = useLowStockProducts(5)
  const expiring = useExpiringProducts(
    6,
    expiryFilter === "expired" ? "expired" : "alerts",
    expiryDays
  )

  const expiryOptions: Array<{ value: ExpiryFilterKey; label: string }> = [
    { value: "7", label: isGu ? "આગામી 7 દિવસ" : "Next 7 Days" },
    { value: "30", label: isGu ? "આગામી 30 દિવસ" : "Next 30 Days" },
    { value: "60", label: isGu ? "આગામી 60 દિવસ" : "Next 60 Days" },
    { value: "90", label: isGu ? "આગામી 90 દિવસ" : "Next 90 Days" },
    { value: "expired", label: isGu ? "એક્સપાયર થયેલ" : "Expired Only" },
  ]

  if (stats.isError) {
    return (
      <div role="alert" className="py-12 text-center">
        <h2 className="font-heading text-xl font-semibold text-[#163B22]">
          {t("common.somethingWrong")}
        </h2>

        <Button
          type="button"
          onClick={() => void stats.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {t("common.reset")}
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
    day: new Date(item.date).toLocaleDateString(
      isGu ? "gu-IN-u-nu-latn" : "en-IN",
      {
        day: "numeric",
        month: "short",
      }
    ),
  }))

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={LayoutDashboardIcon}
        title={t("admin.dashboard.title")}
        subtitle={t("admin.dashboard.subtitle")}
        actions={
          <>
            <Button
              render={<Link to="/admin/orders?status=Pending" />}
              variant="outline"
              className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              {t("orders.statuses.Pending")} ({orders.byStatus.Pending})
            </Button>
            <Button
              render={<Link to="/admin/reports" />}
              variant="outline"
              className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              {t("admin.dashboard.openSalesReport")}
            </Button>
            <Button
              render={<Link to="/admin/products/new" />}
              className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              + {t("admin.dashboard.addNewProduct")}
            </Button>
          </>
        }
      />

      {/* Distinct Multi-Color KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("admin.dashboard.totalOrders")}
          value={orders.total}
          hint={t("admin.dashboard.last24h", { count: orders.last24Hours })}
          to="/admin/orders"
          accent="green"
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label={t("orders.statuses.Pending")}
          value={orders.byStatus.Pending}
          hint={t("admin.dashboard.manageOrders")}
          to="/admin/orders?status=Pending"
          accent="gold"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label={t("admin.dashboard.totalRevenue")}
          value={formatPrice(revenue.delivered)}
          hint={t("orders.statuses.Delivered")}
          accent="teal"
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <StatCard
          label={t("admin.dashboard.openPipeline")}
          value={formatPrice(revenue.open)}
          hint={t("invoice.pendingRevenue")}
          accent="blue"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label={t("admin.dashboard.totalCustomers")}
          value={customers}
          hint={t("admin.nav.customers")}
          to="/admin/customers"
          accent="purple"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label={t("admin.dashboard.activeProducts")}
          value={products.active}
          hint={`${products.total} ${t("admin.nav.products")}`}
          to="/admin/products"
          accent="emerald"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label={t("admin.products.lowStockOnly")}
          value={products.lowStock}
          hint={t("admin.dashboard.lowStockAlert", {
            low: products.lowStock,
            out: products.outOfStock,
          })}
          to="/admin/products?filter=low"
          accent="terracotta"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          label={t("common.outOfStock")}
          value={products.outOfStock}
          hint={t("admin.products.title")}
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
              {t("admin.dashboard.revenueTrend")}
            </CardTitle>
            <CardDescription>
              {t("admin.reports.dailyRevenueChart")}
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
              {t("admin.dashboard.orderStatusDist")}
            </CardTitle>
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
                {t("admin.dashboard.recentOrders")}
              </CardTitle>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-[#276132] hover:underline"
            >
              {t("admin.dashboard.viewAllOrders")}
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
              <p className="text-sm text-[#3A3229]/60">{t("common.noData")}</p>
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
                        {order.customer?.fullName ?? t("invoice.customerHeader")} ·{" "}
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
                {t("admin.products.lowStockOnly")}
              </CardTitle>
              <CardDescription>{t("admin.products.subtitle")}</CardDescription>
            </div>
            <Link
              to="/admin/products?filter=low"
              className="text-xs font-semibold text-[#276132] hover:underline"
            >
              {t("admin.nav.products")}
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
              <p className="text-sm text-[#3A3229]/60">{t("common.noData")}</p>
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
                          {localizeText(product.Name, product.Name_gu)}
                        </p>

                        <p className="text-xs text-[#3A3229]/60">
                          {t("admin.productForm.lowStockLimit")}:{" "}
                          {product.lowStockLimit}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          stock <= 0
                            ? "bg-[#C1440E]/15 text-[#C1440E]"
                            : "bg-[#D9A404]/20 text-[#8A6A00]"
                        }`}
                      >
                        {stock <= 0
                          ? t("common.outOfStock")
                          : `${stock} ${t("common.left")}`}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Soon & Expired Products Portion */}
      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D9A404]/15 text-[#8A6A00]">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="font-heading text-lg text-[#163B22]">
                {isGu
                  ? "એક્સપાયર થવા આવેલ પ્રોડક્ટ્સ"
                  : "Expiring Soon & Expired Products"}
              </CardTitle>
              <CardDescription>
                {isGu
                  ? "બેચ અને એક્સપાયરી તારીખ મુજબ ઝડપી તપાસ અને ફિલ્ટર"
                  : "Products approaching expiry or already past expiry date"}
              </CardDescription>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select
              value={expiryFilter}
              onValueChange={(val) =>
                setExpiryFilter((val as ExpiryFilterKey) ?? "30")
              }
            >
              <SelectTrigger className="h-9 w-44 bg-[#F3F7F2] text-xs font-semibold text-[#163B22]">
                <SelectValue>
                  {expiryOptions.find((opt) => opt.value === expiryFilter)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {expiryOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Link
              to={
                expiryFilter === "expired"
                  ? "/admin/products?filter=expired"
                  : `/admin/products?filter=expiring&days=${expiryDays}`
              }
              className="text-xs font-semibold text-[#276132] hover:underline"
            >
              {isGu ? "બધા જુઓ" : "View all"}
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          {expiring.isPending && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 3 }, (_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#276132]/10 p-3"
                >
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-36 bg-[#EAF2E7]" />
                    <Skeleton className="h-3 w-28 bg-[#F3F7F2]" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full bg-[#FAF3E4]" />
                </div>
              ))}
            </div>
          )}

          {!expiring.isPending && expiring.data?.data.length === 0 && (
            <p className="py-4 text-center text-sm text-[#3A3229]/60">
              {isGu
                ? "પસંદ કરેલ સમયમાં કોઈ પ્રોડક્ટ એક્સપાયર થતી નથી."
                : "No products matching this expiry filter."}
            </p>
          )}

          {!expiring.isPending && (expiring.data?.data.length ?? 0) > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {expiring.data?.data.map((product) => (
                <Link
                  key={product._id}
                  to={`/admin/products/${product._id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#276132]/12 bg-[#F7FAF6] p-3 transition hover:border-[#276132]/35 hover:bg-white hover:shadow-xs"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {product.Images[0]?.url ? (
                      <img
                        src={product.Images[0].url}
                        alt={localizeText(product.Name, product.Name_gu)}
                        className="h-11 w-11 shrink-0 rounded-lg border border-[#276132]/15 bg-white object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF7DD] font-heading text-sm font-bold text-[#163B22]">
                        {localizeText(product.Name, product.Name_gu).charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#163B22]">
                        {localizeText(product.Name, product.Name_gu)}
                      </p>
                      <p className="truncate text-xs text-[#3A3229]/65">
                        {product.batchNumber ? `${product.batchNumber} · ` : ""}
                        {product.expiryDate ? formatDate(product.expiryDate) : "—"}
                      </p>
                    </div>
                  </div>

                  <ExpiryStatusBadge
                    expiryDate={product.expiryDate}
                    windowDays={expiryDays}
                    className="shrink-0"
                  />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
