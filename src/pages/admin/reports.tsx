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

import AdminPageHeader from "@/components/admin/admin-page-header"
import OrderStatusBadge from "@/components/order-status-badge"
import PdfViewerDialog from "@/components/pdf-viewer-dialog"
import ChartBarIcon from "@/components/ui/chart-bar-icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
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
import { useAppLanguage } from "@/i18n"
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

type PresetKey = "today" | "7d" | "30d" | "month" | "all" | "custom"

const PRESET_KEYS: Exclude<PresetKey, "custom">[] = [
  "today",
  "7d",
  "30d",
  "month",
  "all",
]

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

export default function AdminSalesReport() {
  const { t, lang, isGu, localizeText, localizeUnit } = useAppLanguage()
  const initialRange = getPresetDates("30d")
  const [preset, setPreset] = useState<PresetKey>("30d")
  const [startDate, setStartDate] = useState(initialRange.startDate)
  const [endDate, setEndDate] = useState(initialRange.endDate)
  const [status, setStatus] = useState("NON_CANCELLED")
  const [paymentMethod, setPaymentMethod] = useState<"ALL" | "COD" | "ONLINE">(
    "ALL"
  )
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false)

  const presets: Array<{ key: Exclude<PresetKey, "custom">; label: string }> =
    PRESET_KEYS.map((key) => ({
      key,
      label:
        key === "today"
          ? isGu
            ? "આજે"
            : "Today"
          : key === "7d"
            ? isGu
              ? "છેલ્લા 7 દિવસ"
              : "Last 7 Days"
            : key === "30d"
              ? isGu
                ? "છેલ્લા 30 દિવસ"
                : "Last 30 Days"
              : key === "month"
                ? isGu
                  ? "આ મહિનો"
                  : "This Month"
                : t("invoice.allDates"),
    }))

  const statusFilterOptions = [
    {
      value: "NON_CANCELLED",
      label: isGu
        ? "બધું વેચાણ (રદ સિવાય)"
        : "All Sales (Excl. Cancelled)",
    },
    {
      value: "ALL",
      label: isGu ? "બધા ઓર્ડર" : "All Orders (Incl. Cancelled)",
    },
    ...ORDER_STATUSES.map((s) => ({
      value: s,
      label: t(`orders.statuses.${s}`),
    })),
  ]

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
      ? `${startDate} — ${endDate}`
      : startDate
        ? `${startDate}+`
        : endDate
          ? `<= ${endDate}`
          : t("invoice.allDates")

  const chartData = (report?.daily ?? []).map((item) => ({
    ...item,
    day: new Date(`${item.date}T00:00:00Z`).toLocaleDateString(
      isGu ? "gu-IN-u-nu-latn" : "en-IN",
      {
        day: "numeric",
        month: "short",
      }
    ),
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pdfPreviewOpen, exportPayload, lang]
  )

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <AdminPageHeader
        className="no-print"
        icon={ChartBarIcon}
        title={t("admin.reports.title")}
        subtitle={t("admin.reports.subtitle")}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={!exportPayload}
              onClick={() => window.print()}
              className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Printer className="h-4 w-4" />
              {t("common.printBill")}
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
              {t("admin.reports.exportCsv")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!exportPayload}
              onClick={() => setPdfPreviewOpen(true)}
              className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Eye className="h-4 w-4 text-[#276132]" />
              {t("admin.reports.viewPdf")}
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
              {t("admin.reports.downloadPdf")}
            </Button>
          </>
        }
      />

      {/* Filters */}
      <Card className="no-print border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163B22]">
              <Calendar className="h-3.5 w-3.5 text-[#276132]" />
              {t("invoice.reportPeriod")}:
            </span>
            {presets.map((item) => (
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
                {t("common.loading")}
              </span>
            )}
          </div>

          <div className="grid gap-3 border-t border-[#276132]/10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="report-start" className="text-xs text-[#163B22]">
                {t("admin.reports.startDate")}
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
                {t("admin.reports.endDate")}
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
                {t("admin.reports.statusFilter")}
              </Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v ?? "NON_CANCELLED")}
              >
                <SelectTrigger id="report-status" className="mt-1 w-full bg-[#F3F7F2]">
                  <SelectValue>
                    {statusFilterOptions.find((opt) => opt.value === status)
                      ?.label ?? t("common.all")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {statusFilterOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="report-payment" className="text-xs text-[#163B22]">
                {t("admin.reports.paymentFilter")}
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
                      ? t("orders.paymentLabels.COD")
                      : paymentMethod === "ONLINE"
                        ? t("orders.paymentLabels.ONLINE")
                        : t("admin.reports.allMethods")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    {t("admin.reports.allMethods")}
                  </SelectItem>
                  <SelectItem value="COD">
                    {t("orders.paymentLabels.COD")}
                  </SelectItem>
                  <SelectItem value="ONLINE">
                    {t("orders.paymentLabels.ONLINE")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {invalidDateOrder && (
            <p role="alert" className="text-xs font-medium text-[#C1440E]">
              {isGu
                ? "શરૂઆતની તારીખ અંતિમ તારીખ પછી ન હોઈ શકે."
                : "From Date cannot be after To Date. Please select a valid range."}
            </p>
          )}
        </CardContent>
      </Card>

      {reportQuery.isPending ? (
        <DashboardSkeleton />
      ) : reportQuery.isError || !report ? (
        <Card className="border-[#276132]/15 bg-white py-12 text-center">
          <p className="font-semibold text-[#163B22]">
            {t("common.somethingWrong")}
          </p>
          <Button
            type="button"
            onClick={() => void reportQuery.refetch()}
            className="mt-4 rounded-full bg-[#D9A404] text-[#163B22]"
          >
            {t("common.reset")}
          </Button>
        </Card>
      ) : (
        <div className="print-order-slip space-y-6">
          {/* Print Header (visible when printing) */}
          <div className="hidden border-b border-[#163B22]/20 pb-3 print:block">
            <h2 className="font-heading text-2xl font-bold text-[#163B22]">
              {t("brand.name")} — {t("admin.reports.title")}
            </h2>
            <p className="text-xs text-[#3A3229]/75">
              {t("invoice.reportPeriod")}: {periodLabel} ·{" "}
              {t("invoice.generatedOn")}:{" "}
              {formatDateTime(new Date().toISOString())}
            </p>
          </div>

          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Card className="border-l-4 border-l-[#276132] bg-white">
              <CardContent className="flex items-center gap-2.5 p-3 sm:gap-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#276132]/12 text-[#276132] sm:h-11 sm:w-11">
                  <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#3A3229]/70 uppercase sm:text-[11px]">
                    {t("admin.reports.grossRevenue")}
                  </p>
                  <p className="truncate font-heading text-lg font-bold text-[#276132] sm:text-2xl">
                    {formatPrice(report.summary.grossRevenue)}
                  </p>
                  <p className="truncate text-[10px] text-[#3A3229]/60 sm:text-[11px]">
                    {report.summary.activeOrders} {t("admin.reports.totalOrders")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#0D9488] bg-white">
              <CardContent className="flex items-center gap-2.5 p-3 sm:gap-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#0D9488]/12 text-[#0F766E] sm:h-11 sm:w-11">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#3A3229]/70 uppercase sm:text-[11px]">
                    {t("admin.reports.deliveredRevenue")}
                  </p>
                  <p className="truncate font-heading text-lg font-bold text-[#0F766E] sm:text-2xl">
                    {formatPrice(report.summary.deliveredRevenue)}
                  </p>
                  <p className="truncate text-[10px] text-[#3A3229]/60 sm:text-[11px]">
                    {report.summary.deliveredOrders}{" "}
                    {t("orders.statuses.Delivered")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#D9A404] bg-white">
              <CardContent className="flex items-center gap-2.5 p-3 sm:gap-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#D9A404]/15 text-[#B88600] sm:h-11 sm:w-11">
                  <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#3A3229]/70 uppercase sm:text-[11px]">
                    {t("admin.reports.avgOrderValue")}
                  </p>
                  <p className="truncate font-heading text-lg font-bold text-[#B88600] sm:text-2xl">
                    {formatPrice(report.summary.averageOrderValue)}
                  </p>
                  <p className="truncate text-[10px] text-[#3A3229]/60 sm:text-[11px]">
                    {report.summary.cancelledOrders}{" "}
                    {t("orders.statuses.Cancelled")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#7C3AED] bg-white">
              <CardContent className="flex items-center gap-2.5 p-3 sm:gap-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#7C3AED]/12 text-[#6D28D9] sm:h-11 sm:w-11">
                  <Package className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#3A3229]/70 uppercase sm:text-[11px]">
                    {t("admin.reports.itemsSold")}
                  </p>
                  <p className="truncate font-heading text-lg font-bold text-[#6D28D9] sm:text-2xl">
                    {report.summary.totalItemsSold}
                  </p>
                  <p className="truncate text-[10px] text-[#3A3229]/60 sm:text-[11px]">
                    COD: {report.paymentBreakdown.COD.count} ·{" "}
                    {t("orders.paymentLabels.ONLINE")}:{" "}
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
                  {t("admin.reports.dailyRevenueChart")} ({periodLabel})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#3A3229]/60">
                    {t("common.noData")}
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
                  {t("admin.reports.paymentBreakdown")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-2 rounded-lg bg-[#F3F7F2] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#163B22]">
                      {t("orders.paymentLabels.COD")} (
                      {report.paymentBreakdown.COD.count})
                    </span>
                    <span className="font-mono font-bold text-[#276132]">
                      {formatPrice(report.paymentBreakdown.COD.revenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#163B22]">
                      {t("orders.paymentLabels.ONLINE")} (
                      {report.paymentBreakdown.ONLINE.count})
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
                {t("admin.reports.topProducts")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.products.productCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("invoice.countHeader")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("invoice.qtyHeader")}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("invoice.revenueHeader")}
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
                        {t("common.noData")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    report.topProducts.map((item) => (
                      <TableRow key={item.productId}>
                        <TableCell>
                          <p className="font-semibold text-[#163B22]">
                            {localizeText(item.name, item.nameGu)}
                          </p>
                          <p className="text-xs text-[#3A3229]/60">
                            {localizeUnit(item.unit, item.unitGu)}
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
                {t("admin.reports.orderLedger")} ({report.orders.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.orderCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.customerCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.dateCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.paymentCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.statusCol")}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("admin.orders.totalCol")}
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
                        {t("common.noData")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    report.orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-semibold text-[#163B22]">
                          {order.orderNumber}
                          <div className="font-sans text-[11px] font-normal text-[#3A3229]/60">
                            {order.itemCount} {t("common.qty")}
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium text-[#163B22]">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-[#3A3229]/60">
                            {[order.city, localizeText(order.state)]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs text-[#3A3229]/75">
                          {formatDateTime(order.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {order.paymentMethod === "COD" ||
                            order.paymentMethod === "ONLINE"
                              ? t(`orders.paymentLabels.${order.paymentMethod}`)
                              : order.paymentMethod}{" "}
                            ·{" "}
                            {order.paymentStatus === "Pending" ||
                            order.paymentStatus === "Paid" ||
                            order.paymentStatus === "Failed"
                              ? t(`orders.paymentStatuses.${order.paymentStatus}`)
                              : order.paymentStatus}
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
        title={`${t("admin.reports.title")} — ${periodLabel}`}
        filename={`SGA-Sales-Report-${new Date().toISOString().slice(0, 10)}.pdf`}
        pdfBlob={previewPdfBlob}
      />
    </div>
  )
}
