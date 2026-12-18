import { useMemo, useState } from "react"
import {
  Calendar,
  Download,
  Eye,
  FileSpreadsheet,
  IndianRupee,
  Loader2,
  Package,
  Printer,
  ShoppingBag,
  TrendingUp,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import OrderStatusBadge from "@/components/order-status-badge"
import PdfViewerDialog from "@/components/pdf-viewer-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardSkeleton } from "@/components/ui/page-loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useSalesReport } from "@/features/admin/use-admin"
import { ORDER_STATUSES } from "@/features/orders/order-status"
import { formatDateTime, formatPrice } from "@/lib/format"
import {
  buildSalesReportPdfBlob,
  downloadSalesReportCsv,
  downloadSalesReportPdf,
} from "@/lib/invoice"

const chartConfig = {
  revenue: {
    label: "Sales (₹)",
    color: "#276132",
  },
  orders: {
    label: "Orders",
    color: "#D9A404",
  },
} satisfies ChartConfig

const toDateInput = (date: Date) => date.toISOString().slice(0, 10)

const PRESETS = [
  { key: "today", label: "Today" },
  { key: "7d", label: "Last 7 Days" },
  { key: "30d", label: "Last 30 Days" },
  { key: "month", label: "This Month" },
  { key: "all", label: "All Time" },
] as const

type PresetKey = (typeof PRESETS)[number]["key"] | "custom"

const getPresetDates = (preset: Exclude<PresetKey, "custom">) => {
  const now = new Date()
  const today = toDateInput(now)

  if (preset === "today") return { startDate: today, endDate: today }
  if (preset === "7d") {
    const start = new Date(now)
    start.setUTCDate(start.getUTCDate() - 6)
    return { startDate: toDateInput(start), endDate: today }
  }
  if (preset === "30d") {
    const start = new Date(now)
    start.setUTCDate(start.getUTCDate() - 29)
    return { startDate: toDateInput(start), endDate: today }
  }
  if (preset === "month") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    return { startDate: toDateInput(start), endDate: today }
  }
  return { startDate: "", endDate: "" }
}

const STATUS_FILTER_OPTIONS = [
  { value: "NON_CANCELLED", label: "All Sales (Excl. Cancelled)" },
  { value: "ALL", label: "All Orders (Incl. Cancelled)" },
  ...ORDER_STATUSES.map((s) => ({ value: s, label: `${s} Only` })),
]

export default function AdminSalesReport() {
  const initialRange = getPresetDates("30d")
  const [preset, setPreset] = useState<PresetKey>("30d")
  const [startDate, setStartDate] = useState(initialRange.startDate)
  const [endDate, setEndDate] = useState(initialRange.endDate)
  const [status, setStatus] = useState("NON_CANCELLED")
  const [paymentMethod, setPaymentMethod] = useState<"ALL" | "COD" | "ONLINE">(
    "ALL"
  )
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false)

  const invalidDateOrder = Boolean(
    startDate && endDate && startDate > endDate
  )

  const reportQuery = useSalesReport(
    invalidDateOrder
      ? {}
      : {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          status,
          paymentMethod,
        }
  )

  const applyPreset = (key: Exclude<PresetKey, "custom">) => {
    const next = getPresetDates(key)
    setPreset(key)
    setStartDate(next.startDate)
    setEndDate(next.endDate)
  }

  const report = reportQuery.data
  const periodLabel =
    startDate && endDate
      ? `${startDate} to ${endDate}`
      : startDate
        ? `From ${startDate}`
        : endDate
          ? `Up to ${endDate}`
          : "All Time"

  const chartData = (report?.daily ?? []).map((item) => ({
    ...item,
    day: new Date(`${item.date}T00:00:00Z`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  }))

  const exportPayload = useMemo(
    () =>
      report
        ? {
            periodLabel,
            summary: report.summary,
            topProducts: report.topProducts,
            orders: report.orders,
          }
        : null,
    [report, periodLabel]
  )

  const previewPdfBlob = useMemo(
    () =>
      pdfPreviewOpen && exportPayload
        ? buildSalesReportPdfBlob(exportPayload)
        : null,
    [pdfPreviewOpen, exportPayload]
  )

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            Sales Report
          </h1>
          <p className="text-sm text-[#3A3229]/70">
            Generate, filter, print, or download your store sales report in PDF
            or CSV format.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!exportPayload}
            onClick={() => window.print()}
            className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!exportPayload}
            onClick={() =>
              exportPayload && downloadSalesReportCsv(exportPayload)
            }
            className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#276132]" />
            Export CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!exportPayload}
            onClick={() => setPdfPreviewOpen(true)}
            className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
          >
            <Eye className="h-4 w-4 text-[#276132]" />
            View PDF
          </Button>
          <Button
            type="button"
            disabled={!exportPayload}
            onClick={() =>
              exportPayload && downloadSalesReportPdf(exportPayload)
            }
            className="gap-1.5 bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="no-print border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163B22]">
              <Calendar className="h-3.5 w-3.5 text-[#276132]" />
              Quick Range:
            </span>
            {PRESETS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => applyPreset(item.key)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  preset === item.key
                    ? "border-[#163B22] bg-[#163B22] text-white"
                    : "border-[#276132]/20 bg-[#F3F7F2] text-[#163B22] hover:bg-[#EAF7DD]"
                }`}
              >
                {item.label}
              </button>
            ))}
            {reportQuery.isFetching && (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#276132]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            )}
          </div>

          <div className="grid gap-3 border-t border-[#276132]/10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="report-start" className="text-xs text-[#163B22]">
                From Date
              </Label>
              <Input
                id="report-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setPreset("custom")
                  setStartDate(e.target.value)
                }}
                className="mt-1 bg-[#F3F7F2]"
              />
            </div>

            <div>
              <Label htmlFor="report-end" className="text-xs text-[#163B22]">
                To Date
              </Label>
              <Input
                id="report-end"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setPreset("custom")
                  setEndDate(e.target.value)
                }}
                className="mt-1 bg-[#F3F7F2]"
              />
            </div>

            <div>
              <Label htmlFor="report-status" className="text-xs text-[#163B22]">
                Order Status
              </Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v ?? "NON_CANCELLED")}
              >
                <SelectTrigger id="report-status" className="mt-1 w-full bg-[#F3F7F2]">
                  <SelectValue>
                    {STATUS_FILTER_OPTIONS.find((opt) => opt.value === status)
                      ?.label ?? "All Sales"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {STATUS_FILTER_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="report-payment" className="text-xs text-[#163B22]">
                Payment Method
              </Label>
              <Select
                value={paymentMethod}
                onValueChange={(v) =>
                  setPaymentMethod((v as "ALL" | "COD" | "ONLINE") ?? "ALL")
                }
              >
                <SelectTrigger id="report-payment" className="mt-1 w-full bg-[#F3F7F2]">
                  <SelectValue>
                    {paymentMethod === "COD"
                      ? "Cash on Delivery"
                      : paymentMethod === "ONLINE"
                        ? "Online (Razorpay)"
                        : "All Methods"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Methods</SelectItem>
                  <SelectItem value="COD">Cash on Delivery</SelectItem>
                  <SelectItem value="ONLINE">Online (Razorpay)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {invalidDateOrder && (
            <p role="alert" className="text-xs font-medium text-[#C1440E]">
              From Date cannot be after To Date. Please select a valid range.
            </p>
          )}
        </CardContent>
      </Card>

      {reportQuery.isPending ? (
        <DashboardSkeleton />
      ) : reportQuery.isError || !report ? (
        <Card className="border-[#276132]/15 bg-white py-12 text-center">
          <p className="font-semibold text-[#163B22]">
            Could not generate sales report
          </p>
          <Button
            type="button"
            onClick={() => void reportQuery.refetch()}
            className="mt-4 rounded-full bg-[#D9A404] text-[#163B22]"
          >
            Try again
          </Button>
        </Card>
      ) : (
        <div className="print-order-slip space-y-6">
          {/* Print Header (visible when printing) */}
          <div className="hidden border-b border-[#163B22]/20 pb-3 print:block">
            <h2 className="font-heading text-2xl font-bold text-[#163B22]">
              Shree Ganesh Agro — Sales Report
            </h2>
            <p className="text-xs text-[#3A3229]/75">
              Period: {periodLabel} · Generated:{" "}
              {formatDateTime(new Date().toISOString())}
            </p>
          </div>

          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-[#276132] bg-white">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#276132]/12 text-[#276132]">
                  <IndianRupee className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                    Gross Sales
                  </p>
                  <p className="truncate font-heading text-2xl font-bold text-[#276132]">
                    {formatPrice(report.summary.grossRevenue)}
                  </p>
                  <p className="text-[11px] text-[#3A3229]/60">
                    {report.summary.activeOrders} active order
                    {report.summary.activeOrders === 1 ? "" : "s"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#0D9488] bg-white">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#0D9488]/12 text-[#0F766E]">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                    Delivered Revenue
                  </p>
                  <p className="truncate font-heading text-2xl font-bold text-[#0F766E]">
                    {formatPrice(report.summary.deliveredRevenue)}
                  </p>
                  <p className="text-[11px] text-[#3A3229]/60">
                    {report.summary.deliveredOrders} completed deliveries
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#D9A404] bg-white">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D9A404]/15 text-[#B88600]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                    Avg Order Value
                  </p>
                  <p className="truncate font-heading text-2xl font-bold text-[#B88600]">
                    {formatPrice(report.summary.averageOrderValue)}
                  </p>
                  <p className="text-[11px] text-[#3A3229]/60">
                    {report.summary.cancelledOrders} cancelled in range
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#7C3AED] bg-white">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#7C3AED]/12 text-[#6D28D9]">
                  <Package className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                    Units Sold
                  </p>
                  <p className="truncate font-heading text-2xl font-bold text-[#6D28D9]">
                    {report.summary.totalItemsSold}
                  </p>
                  <p className="text-[11px] text-[#3A3229]/60">
                    COD: {report.paymentBreakdown.COD.count} · Online:{" "}
                    {report.paymentBreakdown.ONLINE.count}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chart + Payment Breakdown */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="min-w-0 border-[#276132]/15 bg-white shadow-sm lg:col-span-2">
              <CardHeader>
                <CardTitle className="font-heading text-lg text-[#163B22]">
                  Daily Sales Trend ({periodLabel})
                </CardTitle>
                <CardDescription>
                  Order revenue by date (excluding cancelled orders)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#3A3229]/60">
                    No sales recorded in the selected date range.
                  </p>
                ) : (
                  <ChartContainer
                    config={chartConfig}
                    className="h-[240px] w-full"
                  >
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
                        tickFormatter={(v) => `₹${v}`}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar
                        dataKey="revenue"
                        fill="var(--color-revenue)"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card className="border-[#276132]/15 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="font-heading text-lg text-[#163B22]">
                  Payment &amp; Status Split
                </CardTitle>
                <CardDescription>
                  Breakdown for the selected period
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-2 rounded-lg bg-[#F3F7F2] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#163B22]">
                      Cash on Delivery ({report.paymentBreakdown.COD.count})
                    </span>
                    <span className="font-mono font-bold text-[#276132]">
                      {formatPrice(report.paymentBreakdown.COD.revenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#163B22]">
                      Online / Razorpay ({report.paymentBreakdown.ONLINE.count})
                    </span>
                    <span className="font-mono font-bold text-[#276132]">
                      {formatPrice(report.paymentBreakdown.ONLINE.revenue)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {report.statusBreakdown.map((row) => (
                    <div
                      key={row.status}
                      className="flex items-center justify-between text-xs"
                    >
                      <OrderStatusBadge status={row.status} />
                      <span className="font-mono text-[#163B22]">
                        {row.count} · {formatPrice(row.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Selling Products */}
          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-[#163B22]">
                Top Selling Products
              </CardTitle>
              <CardDescription>
                Ranked by revenue generated in the selected period
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Product
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Orders
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Qty Sold
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Revenue
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.topProducts.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-8 text-center text-sm text-[#3A3229]/60"
                      >
                        No product sales in this period.
                      </TableCell>
                    </TableRow>
                  ) : (
                    report.topProducts.map((item) => (
                      <TableRow key={item.productId}>
                        <TableCell>
                          <p className="font-semibold text-[#163B22]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#3A3229]/60">
                            {item.unit}
                          </p>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {item.orderCount}
                        </TableCell>
                        <TableCell className="font-mono text-sm font-semibold text-[#163B22]">
                          {item.quantitySold}
                        </TableCell>
                        <TableCell className="text-right font-mono font-bold text-[#276132]">
                          {formatPrice(item.revenue)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Matching Orders Ledger */}
          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-[#163B22]">
                Order Sales Ledger ({report.orders.length})
              </CardTitle>
              <CardDescription>
                Detailed order breakdown included in your PDF &amp; CSV export
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Order #
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Customer
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Date
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Payment
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Status
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.orders.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-sm text-[#3A3229]/60"
                      >
                        No orders match the selected report filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    report.orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-semibold text-[#163B22]">
                          {order.orderNumber}
                          <div className="font-sans text-[11px] font-normal text-[#3A3229]/60">
                            {order.itemCount} item
                            {order.itemCount === 1 ? "" : "s"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium text-[#163B22]">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-[#3A3229]/60">
                            {[order.city, order.state].filter(Boolean).join(", ")}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs text-[#3A3229]/75">
                          {formatDateTime(order.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {order.paymentMethod} · {order.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell className="text-right font-mono font-bold text-[#276132]">
                          {formatPrice(order.totalAmount)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      <PdfViewerDialog
        open={pdfPreviewOpen}
        onOpenChange={setPdfPreviewOpen}
        title={`Sales Report — ${periodLabel}`}
        filename={`SGA-Sales-Report-${new Date().toISOString().slice(0, 10)}.pdf`}
        pdfBlob={previewPdfBlob}
      />
    </div>
  )
}
