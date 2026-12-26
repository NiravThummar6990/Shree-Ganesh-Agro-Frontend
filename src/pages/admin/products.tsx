import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
import ExpiryStatusBadge from "@/components/admin/expiry-badge"
import PaginationNav from "@/components/pagination-nav"
import Stack3Icon from "@/components/ui/stack-3-icon"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TableRowsSkeleton } from "@/components/ui/page-loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type {
  AdminProduct,
  AdminProductParams,
} from "@/features/admin/admin.types"
import {
  useAdminProducts,
  useDeleteProduct,
  useExpiringProducts,
  useUpdateProduct,
} from "@/features/admin/use-admin"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDate, formatPrice, getExpiryMeta } from "@/lib/format"

const PAGE_SIZE = 10

type ProductFilter =
  | "all"
  | "active"
  | "inactive"
  | "low"
  | "expiring"
  | "expired"

const FILTER_VALUES: ProductFilter[] = [
  "all",
  "active",
  "inactive",
  "low",
  "expiring",
  "expired",
]

const EXPIRY_WINDOWS = [7, 15, 30, 60, 90] as const

const isFilter = (value: string | null): value is ProductFilter =>
  FILTER_VALUES.includes(value as ProductFilter)

const filterToParams = (
  filter: ProductFilter,
  expiryDays: number
): Pick<AdminProductParams, "active" | "lowStock" | "expiry" | "expiryDays" | "sort"> => {
  if (filter === "active") return { active: true, sort: "name" }
  if (filter === "inactive") return { active: false, sort: "name" }
  if (filter === "low") return { lowStock: true, sort: "name" }
  if (filter === "expiring") {
    return { expiry: "soon", expiryDays, sort: "expiry_asc" }
  }
  if (filter === "expired") {
    return { expiry: "expired", sort: "expiry_asc" }
  }
  return { sort: "name" }
}

function StockControl({ product }: { product: AdminProduct }) {
  const { t, localizeText } = useAppLanguage()
  const stock = product.Stock ?? 0
  const [draft, setDraft] = useState(String(stock))
  const mutation = useUpdateProduct()

  const isValid = /^\d+$/.test(draft)
  const isDirty = draft !== String(stock)

  const save = () => {
    if (!isValid) return
    mutation.mutate(
      { id: product._id, data: { Stock: Number(draft) } },
      {
        onSuccess: () => toast.success(t("admin.products.stockUpdated")),
        onError: (err) =>
          toast.error(getErrorMessage(err, t("common.somethingWrong"))),
      }
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") save()
        }}
        aria-label={localizeText(product.Name, product.Name_gu)}
        aria-invalid={!isValid}
        className="h-8 w-20 bg-white text-center font-mono text-sm"
      />

      {isDirty && (
        <Button
          type="button"
          size="xs"
          disabled={!isValid || mutation.isPending}
          onClick={save}
          className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {mutation.isPending ? "..." : t("common.save")}
        </Button>
      )}
    </div>
  )
}

export default function AdminProducts() {
  const { isGu, t, localizeText, localizeUnit } = useAppLanguage()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const filterParam = searchParams.get("filter")
  const filter: ProductFilter = isFilter(filterParam) ? filterParam : "all"
  const rawDays = Number(searchParams.get("days"))
  const expiryDays = EXPIRY_WINDOWS.includes(
    rawDays as (typeof EXPIRY_WINDOWS)[number]
  )
    ? rawDays
    : 30

  const [searchText, setSearchText] = useState("")
  const [page, setPage] = useState(1)
  const [alertsExpanded, setAlertsExpanded] = useState(true)
  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(
    null
  )

  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useAdminProducts({
      page,
      limit: PAGE_SIZE,
      search: search || undefined,
      ...filterToParams(filter, expiryDays),
    })

  const expiryAlertsQuery = useExpiringProducts(6, "alerts", expiryDays)
  const toggleMutation = useUpdateProduct()
  const deleteMutation = useDeleteProduct()

  const handleDeleteProduct = () => {
    if (!productToDelete) return
    const displayName = localizeText(
      productToDelete.Name,
      productToDelete.Name_gu
    )
    deleteMutation.mutate(productToDelete._id, {
      onSuccess: () => {
        toast.success(
          isGu
            ? `${displayName} કાઢી નાખવામાં આવ્યું.`
            : `${displayName} deleted.`
        )
        setProductToDelete(null)
      },
      onError: (err) => {
        toast.error(
          getErrorMessage(
            err,
            isGu ? "પ્રોડક્ટ કાઢી શકાયું નહીં." : "Could not delete product."
          )
        )
        setProductToDelete(null)
      },
    })
  }

  const products = data?.data ?? []
  const expiryAlerts = expiryAlertsQuery.data?.data ?? []
  const expiryAlertsTotal = expiryAlertsQuery.data?.total ?? 0
  const notice = (location.state as { notice?: string } | null)?.notice

  const selectFilter = (next: string) => {
    if (next === "all") {
      setSearchParams({})
    } else if (next === "expiring") {
      setSearchParams({ filter: next, days: String(expiryDays) })
    } else {
      setSearchParams({ filter: next })
    }
    setPage(1)
  }

  const selectExpiryDays = (daysValue: string | null) => {
    const nextDays = Number(daysValue) || 30
    setSearchParams({ filter: "expiring", days: String(nextDays) })
    setPage(1)
  }

  const filters: { value: ProductFilter; label: string }[] = [
    { value: "all", label: t("admin.products.allStock") },
    { value: "active", label: t("common.active") },
    { value: "inactive", label: t("common.inactive") },
    { value: "low", label: t("admin.products.lowStockOnly") },
    {
      value: "expiring",
      label: isGu
        ? `એક્સપાયર થવા આવેલ (${expiryDays} દિવસ)`
        : `Expiring (${expiryDays}d)`,
    },
    {
      value: "expired",
      label: isGu ? "એક્સપાયર થયેલ" : "Expired",
    },
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={Stack3Icon}
        title={t("admin.products.title")}
        subtitle={t("admin.products.subtitle")}
        actions={
          <Button
            render={<Link to="/admin/products/new" />}
            className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t("admin.products.addProduct")}
          </Button>
        }
      />

      {notice && (
        <p
          role="status"
          className="rounded-lg bg-[#276132]/10 px-4 py-3 text-sm font-medium text-[#163B22]"
        >
          {notice}
        </p>
      )}

      {/* Admin-Friendly Expiry & Shelf-Life Monitor */}
      {(expiryAlertsTotal > 0 || filter === "expiring" || filter === "expired") && (
        <Card className="overflow-hidden border-[#276132]/15 border-l-4 border-l-[#D9A404] bg-white shadow-sm">
          <CardContent className="p-0">
            <div className="flex flex-col gap-3 bg-[#FAFDF9] px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF3E4] text-[#B5651D] ring-1 ring-[#D9A404]/30">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-sm font-bold text-[#163B22] sm:text-base">
                      {isGu
                        ? "એક્સપાયરી અને બેચ એલર્ટ્સ"
                        : "Expiry & Shelf-Life Alerts"}
                    </h2>
                    <Badge className="bg-[#C1440E]/12 font-mono text-[11px] font-semibold text-[#C1440E]">
                      {expiryAlertsTotal}{" "}
                      {isGu
                        ? "ધ્યાન આપવા જેવું"
                        : expiryAlertsTotal === 1
                          ? "product"
                          : "products"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A3229]/70">
                    {isGu
                      ? `આગામી ${expiryDays} દિવસમાં એક્સપાયર થતી અથવા એક્સપાયર થયેલ પ્રોડક્ટ્સ અહીંથી તરત હાઇડ કે અપડેટ કરો.`
                      : `Review products expired or expiring within ${expiryDays} days — hide expired stock or update batch details in one click.`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={String(expiryDays)}
                  onValueChange={selectExpiryDays}
                >
                  <SelectTrigger className="h-8 w-36 bg-white text-xs font-semibold text-[#163B22]">
                    <SelectValue>
                      {isGu
                        ? `${expiryDays} દિવસની અંદર`
                        : `Within ${expiryDays} days`}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {EXPIRY_WINDOWS.map((days) => (
                      <SelectItem key={days} value={String(days)}>
                        {isGu ? `${days} દિવસની અંદર` : `Within ${days} days`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  size="sm"
                  variant={filter === "expiring" ? "default" : "outline"}
                  onClick={() => selectFilter("expiring")}
                  className={
                    filter === "expiring"
                      ? "h-8 bg-[#163B22] text-xs text-white hover:bg-[#276132]"
                      : "h-8 border-[#276132]/25 bg-white text-xs text-[#163B22] hover:bg-[#EAF7DD]"
                  }
                >
                  {isGu ? "નજીકમાં એક્સપાયર" : "Expiring Soon"}
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant={filter === "expired" ? "default" : "outline"}
                  onClick={() => selectFilter("expired")}
                  className={
                    filter === "expired"
                      ? "h-8 bg-[#C1440E] text-xs text-white hover:bg-[#a53311]"
                      : "h-8 border-[#C1440E]/30 bg-white text-xs text-[#C1440E] hover:bg-[#C1440E]/10"
                  }
                >
                  {isGu ? "એક્સપાયર થયેલ" : "Expired"}
                </Button>

                {(filter === "expiring" || filter === "expired") && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => selectFilter("all")}
                    className="h-8 px-2.5 text-xs text-[#3A3229]/75 hover:bg-[#EAF7DD] hover:text-[#163B22]"
                  >
                    <RotateCcw className="mr-1 h-3.5 w-3.5" />
                    {isGu ? "બધી પ્રોડક્ટ્સ" : "Show All"}
                  </Button>
                )}

                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={
                    alertsExpanded
                      ? isGu
                        ? "એલર્ટ્સ સંકોચો"
                        : "Collapse alerts"
                      : isGu
                        ? "એલર્ટ્સ ખોલો"
                        : "Expand alerts"
                  }
                  onClick={() => setAlertsExpanded((prev) => !prev)}
                  className="text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  {alertsExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {alertsExpanded && (
              <div className="border-t border-[#276132]/10 p-4 sm:px-5">
                {expiryAlerts.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F3F7F2] px-4 py-3 text-xs text-[#3A3229]/75">
                    <span>
                      {isGu
                        ? `આગામી ${expiryDays} દિવસમાં કોઈ પ્રોડક્ટ એક્સપાયર થતી નથી.`
                        : `No products are expired or expiring within ${expiryDays} days.`}
                    </span>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() => selectFilter("all")}
                      className="border-[#276132]/25 bg-white text-[#163B22]"
                    >
                      {isGu ? "બધી પ્રોડક્ટ્સ જુઓ" : "Back to all products"}
                    </Button>
                  </div>
                ) : (
                  <>
                    <div
                      className={`grid gap-3 ${
                        expiryAlerts.length === 1
                          ? "grid-cols-1"
                          : expiryAlerts.length === 2
                            ? "grid-cols-1 md:grid-cols-2"
                            : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                      }`}
                    >
                      {expiryAlerts.map((item) => {
                        const itemName = localizeText(item.Name, item.Name_gu)
                        const meta = getExpiryMeta(item.expiryDate, expiryDays)
                        const isExpiredItem = meta.status === "expired"
                        const stock = item.Stock ?? 0

                        return (
                          <div
                            key={item._id}
                            className={`flex flex-col justify-between gap-3 rounded-xl border bg-white p-3.5 transition hover:shadow-xs sm:flex-row sm:items-center ${
                              isExpiredItem
                                ? "border-[#C1440E]/25 bg-[#C1440E]/[0.02]"
                                : "border-[#D9A404]/30 bg-[#FAF3E4]/25"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              {item.Images[0]?.url ? (
                                <img
                                  src={item.Images[0].url}
                                  alt={itemName}
                                  loading="lazy"
                                  className="h-12 w-12 shrink-0 rounded-lg border border-[#276132]/15 bg-[#F3F7F2] object-cover"
                                />
                              ) : (
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#276132]/15 bg-[#EAF7DD] text-xs font-bold text-[#163B22]">
                                  {itemName.slice(0, 2).toUpperCase()}
                                </span>
                              )}

                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Link
                                    to={`/admin/products/${item._id}`}
                                    className="truncate font-heading text-sm font-bold text-[#163B22] hover:underline"
                                  >
                                    {itemName}
                                  </Link>
                                  <ExpiryStatusBadge
                                    expiryDate={item.expiryDate}
                                    windowDays={expiryDays}
                                  />
                                  {!item.isActive && (
                                    <Badge className="bg-[#3A3229]/10 text-[10px] text-[#3A3229]/75">
                                      {isGu ? "સ્ટોરથી છુપાયેલ" : "Hidden"}
                                    </Badge>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#3A3229]/70">
                                  <span>
                                    {isGu ? "એક્સપાયરી" : "Expiry"}:{" "}
                                    <strong className="font-medium text-[#163B22]">
                                      {item.expiryDate
                                        ? formatDate(item.expiryDate)
                                        : "—"}
                                    </strong>
                                  </span>
                                  <span>
                                    {isGu ? "સ્ટોક" : "Stock"}:{" "}
                                    <strong
                                      className={`font-mono ${
                                        stock <= 0
                                          ? "text-[#C1440E]"
                                          : "text-[#163B22]"
                                      }`}
                                    >
                                      {stock}
                                    </strong>
                                  </span>
                                  {item.batchNumber && (
                                    <span>
                                      {isGu ? "બેચ" : "Batch"}:{" "}
                                      <strong className="font-mono text-[#163B22]">
                                        {item.batchNumber}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                              {item.isActive && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={toggleMutation.isPending}
                                  onClick={() =>
                                    toggleMutation.mutate(
                                      {
                                        id: item._id,
                                        data: { isActive: false },
                                      },
                                      {
                                        onSuccess: () =>
                                          toast.success(
                                            isGu
                                              ? `${itemName} સ્ટોર પરથી હાઇડ થયું.`
                                              : `${itemName} hidden from storefront.`
                                          ),
                                        onError: (err) =>
                                          toast.error(
                                            getErrorMessage(
                                              err,
                                              t("common.somethingWrong")
                                            )
                                          ),
                                      }
                                    )
                                  }
                                  className="h-8 border-[#C1440E]/30 bg-white text-xs text-[#C1440E] hover:bg-[#C1440E]/10"
                                >
                                  <EyeOff className="mr-1 h-3.5 w-3.5" />
                                  {isGu ? "હાઇડ કરો" : "Hide"}
                                </Button>
                              )}

                              <Button
                                render={
                                  <Link to={`/admin/products/${item._id}`} />
                                }
                                size="sm"
                                variant="outline"
                                className="h-8 border-[#276132]/25 bg-white text-xs text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <Pencil className="mr-1 h-3.5 w-3.5" />
                                {isGu ? "બેચ અપડેટ" : "Update Expiry"}
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {expiryAlertsTotal > expiryAlerts.length && (
                      <div className="mt-3 flex justify-end">
                        <Button
                          type="button"
                          size="xs"
                          variant="link"
                          onClick={() =>
                            selectFilter(
                              expiryAlerts.some(
                                (item) =>
                                  getExpiryMeta(item.expiryDate, expiryDays)
                                    .status === "expired"
                              )
                                ? "expired"
                                : "expiring"
                            )
                          }
                          className="h-auto p-0 text-xs font-semibold text-[#276132]"
                        >
                          {isGu
                            ? `બધા ${expiryAlertsTotal} એલર્ટ્સ નીચે જુઓ →`
                            : `View all ${expiryAlertsTotal} alerts in table →`}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={filter} onValueChange={selectFilter} className="overflow-x-auto pb-1 lg:pb-0">
          <TabsList className="inline-flex h-auto w-max flex-nowrap gap-1 bg-white p-1">
            {filters.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="shrink-0 whitespace-nowrap text-xs"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          {filter === "expiring" && (
            <Select
              value={String(expiryDays)}
              onValueChange={selectExpiryDays}
            >
              <SelectTrigger className="h-9 w-36 shrink-0 bg-white text-xs font-semibold text-[#163B22]">
                <SelectValue>
                  {isGu ? `${expiryDays} દિવસ` : `${expiryDays} days`}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EXPIRY_WINDOWS.map((days) => (
                  <SelectItem key={days} value={String(days)}>
                    {isGu ? `${days} દિવસની અંદર` : `Within ${days} days`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
            <Input
              type="search"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setPage(1)
              }}
              placeholder={t("admin.products.searchPlaceholder")}
              className="bg-white pl-9"
            />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          {isError ? (
            <div role="alert" className="py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                {t("common.somethingWrong")}
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {t("common.reset")}
              </Button>
            </div>
          ) : (
            <div
              className={`overflow-x-auto transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.products.productCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.products.priceCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.products.stockCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {isGu ? "એક્સપાયરી" : "Expiry"}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.products.statusCol")}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("common.actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPending && (
                    <TableRowsSkeleton rows={5} columns={6} hasMedia />
                  )}

                  {!isPending && products.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-sm text-[#3A3229]/60"
                      >
                        {t("common.noData")}
                      </TableCell>
                    </TableRow>
                  )}

                  {!isPending &&
                    products.map((product) => {
                      const stock = product.Stock ?? 0
                      const isOut = stock <= 0
                      const isLow = !isOut && stock <= product.lowStockLimit
                      const subcategory = product.Subcategory_id
                      const displayProductName = localizeText(
                        product.Name,
                        product.Name_gu
                      )
                      const displayUnit = localizeUnit(
                        product.Unit,
                        product.Unit_gu
                      )

                      return (
                        <TableRow
                          key={product._id}
                          className={product.isActive ? "" : "opacity-65"}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img
                                src={product.Images[0]?.url}
                                alt={displayProductName}
                                loading="lazy"
                                className="h-12 w-12 shrink-0 rounded-md border border-[#276132]/15 bg-[#F3F7F2] object-cover"
                              />
                              <div className="min-w-0">
                                <Link
                                  to={`/admin/products/${product._id}`}
                                  className="block truncate font-heading text-sm font-bold text-[#163B22] hover:underline"
                                >
                                  {displayProductName}
                                </Link>
                                <p className="truncate text-xs text-[#3A3229]/60">
                                  {localizeText(
                                    subcategory?.Category_id?.Name,
                                    subcategory?.Category_id?.Name_gu
                                  ) || t("common.category")}
                                  {subcategory
                                    ? ` › ${localizeText(subcategory.Name, subcategory.Name_gu)}`
                                    : ""}{" "}
                                  · {displayUnit}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="font-mono text-sm font-semibold text-[#276132]">
                            {formatPrice(product.Price ?? 0)}
                            {product.isFeatured && (
                              <div>
                                <Badge className="mt-0.5 bg-[#FAF3E4] text-[10px] text-[#B5651D]">
                                  {t("admin.products.featuredCol")}
                                </Badge>
                              </div>
                            )}
                          </TableCell>

                          <TableCell>
                            <StockControl
                              key={`${product._id}-${stock}`}
                              product={product}
                            />
                            {(isOut || isLow) && (
                              <Badge
                                className={`mt-1 text-[10px] ${
                                  isOut
                                    ? "bg-[#C1440E]/15 text-[#C1440E]"
                                    : "bg-[#D9A404]/20 text-[#8A6A00]"
                                }`}
                              >
                                {isOut
                                  ? t("common.outOfStock")
                                  : t("admin.products.lowStockOnly")}
                              </Badge>
                            )}
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-xs">
                            {product.expiryDate ? (
                              <div className="space-y-1">
                                <p className="font-medium text-[#163B22]">
                                  {formatDate(product.expiryDate)}
                                </p>
                                <ExpiryStatusBadge
                                  expiryDate={product.expiryDate}
                                  windowDays={expiryDays}
                                />
                              </div>
                            ) : (
                              <span className="text-[#3A3229]/45">
                                {product.manufacturedDate
                                  ? `${isGu ? "ઉત્પા." : "Mfg"}: ${formatDate(product.manufacturedDate)}`
                                  : "—"}
                              </span>
                            )}
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={product.isActive}
                                disabled={toggleMutation.isPending}
                                aria-label={displayProductName}
                                onCheckedChange={(checked) =>
                                  toggleMutation.mutate(
                                    {
                                      id: product._id,
                                      data: { isActive: checked },
                                    },
                                    {
                                      onSuccess: () =>
                                        toast.success(
                                          t("admin.products.statusUpdated")
                                        ),
                                      onError: (err) =>
                                        toast.error(
                                          getErrorMessage(
                                            err,
                                            t("common.somethingWrong")
                                          )
                                        ),
                                    }
                                  )
                                }
                              />
                              <span className="text-xs font-medium text-[#163B22]">
                                {product.isActive
                                  ? t("common.active")
                                  : t("common.inactive")}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                render={
                                  <Link to={`/admin/products/${product._id}`} />
                                }
                                size="sm"
                                variant="outline"
                                className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <Pencil className="mr-1 h-3.5 w-3.5" />
                                {t("admin.products.editProduct")}
                              </Button>
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                aria-label={`${t("common.delete")} ${displayProductName}`}
                                title={t("common.delete")}
                                onClick={() => setProductToDelete(product)}
                                className="border-[#C1440E]/30 text-[#C1440E] hover:bg-[#C1440E]/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label="Products pages"
      />

      <AlertDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setProductToDelete(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isGu
                ? `"${productToDelete ? localizeText(productToDelete.Name, productToDelete.Name_gu) : ""}" કાઢી નાખવી છે?`
                : `Delete "${productToDelete ? localizeText(productToDelete.Name, productToDelete.Name_gu) : ""}"?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu
                ? "આ પ્રોડક્ટ અને તેના ફોટા કાયમ માટે દૂર થશે. જો આ પ્રોડક્ટ કોઈ ઓર્ડરમાં હશે તો તે ડિલીટ થશે નહીં — તેને નિષ્ક્રિય રાખો."
                : "This product and its images will be permanently deleted. Products included in past orders cannot be deleted."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={handleDeleteProduct}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {deleteMutation.isPending
                ? t("common.deleting")
                : t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
