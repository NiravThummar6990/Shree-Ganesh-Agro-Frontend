import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Pencil, Plus, Search } from "lucide-react"
import { toast } from "sonner"

import PaginationNav from "@/components/pagination-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TableRowsSkeleton } from "@/components/ui/page-loader"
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
  useUpdateProduct,
} from "@/features/admin/use-admin"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getErrorMessage } from "@/lib/errors"
import { formatPrice } from "@/lib/format"

const PAGE_SIZE = 10

type ProductFilter = "all" | "active" | "inactive" | "low"

const FILTERS: { value: ProductFilter; label: string }[] = [
  { value: "all", label: "All Products" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "low", label: "Low Stock" },
]

const isFilter = (value: string | null): value is ProductFilter =>
  FILTERS.some((filter) => filter.value === value)

const filterToParams = (
  filter: ProductFilter
): Pick<AdminProductParams, "active" | "lowStock"> => {
  if (filter === "active") return { active: true }
  if (filter === "inactive") return { active: false }
  if (filter === "low") return { lowStock: true }
  return {}
}

function StockControl({ product }: { product: AdminProduct }) {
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
        onSuccess: () => toast.success(`Updated stock for ${product.Name}`),
        onError: (err) =>
          toast.error(getErrorMessage(err, "Could not update stock.")),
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
        aria-label={`Stock of ${product.Name}`}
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
          {mutation.isPending ? "..." : "Save"}
        </Button>
      )}
    </div>
  )
}

export default function AdminProducts() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const filterParam = searchParams.get("filter")
  const filter: ProductFilter = isFilter(filterParam) ? filterParam : "all"

  const [searchText, setSearchText] = useState("")
  const [page, setPage] = useState(1)

  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useAdminProducts({
      page,
      limit: PAGE_SIZE,
      sort: "name",
      search: search || undefined,
      ...filterToParams(filter),
    })

  const toggleMutation = useUpdateProduct()

  const products = data?.data ?? []
  const notice = (location.state as { notice?: string } | null)?.notice

  const selectFilter = (next: string) => {
    setSearchParams(next === "all" ? {} : { filter: next })
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            Shop Products
          </h1>
          <p className="text-sm text-[#3A3229]/70">
            Update prices, adjust stock numbers, or turn items on and off.
          </p>
        </div>

        <Button
          render={<Link to="/admin/products/new" />}
          className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-lg bg-[#276132]/10 px-4 py-3 text-sm font-medium text-[#163B22]"
        >
          {notice}
        </p>
      )}

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={filter} onValueChange={selectFilter}>
          <TabsList className="h-auto flex-wrap bg-white p-1">
            {FILTERS.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="text-xs"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
          <Input
            type="search"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value)
              setPage(1)
            }}
            placeholder="Search products..."
            className="bg-white pl-9"
          />
        </div>
      </div>

      {/* Products Table */}
      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          {isError ? (
            <div role="alert" className="py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                Could not load products
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                Try again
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
                      Product
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Price
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Stock
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Visibility
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPending && (
                    <TableRowsSkeleton rows={5} columns={5} hasMedia />
                  )}

                  {!isPending && products.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-12 text-center text-sm text-[#3A3229]/60"
                      >
                        No products match your filters.
                      </TableCell>
                    </TableRow>
                  )}

                  {!isPending &&
                    products.map((product) => {
                      const stock = product.Stock ?? 0
                      const isOut = stock <= 0
                      const isLow = !isOut && stock <= product.lowStockLimit
                      const subcategory = product.Subcategory_id

                      return (
                        <TableRow
                          key={product._id}
                          className={product.isActive ? "" : "opacity-65"}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <img
                                src={product.Images[0]?.url}
                                alt={product.Name}
                                loading="lazy"
                                className="h-12 w-12 shrink-0 rounded-md border border-[#276132]/15 bg-[#F3F7F2] object-cover"
                              />
                              <div className="min-w-0">
                                <Link
                                  to={`/admin/products/${product._id}`}
                                  className="block truncate font-heading text-sm font-bold text-[#163B22] hover:underline"
                                >
                                  {product.Name}
                                </Link>
                                <p className="truncate text-xs text-[#3A3229]/60">
                                  {subcategory?.Category_id?.Name ?? "Uncategorized"}
                                  {subcategory ? ` › ${subcategory.Name}` : ""} ·{" "}
                                  {product.Unit}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="font-mono text-sm font-semibold text-[#276132]">
                            {formatPrice(product.Price ?? 0)}
                            {product.isFeatured && (
                              <div>
                                <Badge className="mt-0.5 bg-[#FAF3E4] text-[10px] text-[#B5651D]">
                                  Best Seller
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
                                {isOut ? "Out of stock" : "Low stock"}
                              </Badge>
                            )}
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={product.isActive}
                                disabled={toggleMutation.isPending}
                                aria-label={`Toggle ${product.Name} visibility`}
                                onCheckedChange={(checked) =>
                                  toggleMutation.mutate(
                                    {
                                      id: product._id,
                                      data: { isActive: checked },
                                    },
                                    {
                                      onSuccess: () =>
                                        toast.success(
                                          `${product.Name} is now ${checked ? "active" : "hidden"}`
                                        ),
                                      onError: (err) =>
                                        toast.error(
                                          getErrorMessage(
                                            err,
                                            "Could not update status."
                                          )
                                        ),
                                    }
                                  )
                                }
                              />
                              <span className="text-xs font-medium text-[#163B22]">
                                {product.isActive ? "Active" : "Hidden"}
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
                                Edit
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
    </div>
  )
}
