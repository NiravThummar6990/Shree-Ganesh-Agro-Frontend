import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Pencil, Plus, Search, Trash2 } from "lucide-react"

import PaginationNav from "@/components/pagination-nav"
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
import { Button } from "@/components/ui/button"
import type {
  AdminProduct,
  AdminProductParams,
} from "@/features/admin/admin.types"
import {
  useAdminProducts,
  useDeleteProduct,
  useUpdateProduct,
} from "@/features/admin/use-admin"
import { getErrorMessage } from "@/lib/errors"
import { formatPrice } from "@/lib/format"
import { useDebouncedValue } from "@/hook/use-debounced-value"

const PAGE_SIZE = 10

type ProductFilter = "all" | "active" | "inactive" | "low"

const FILTERS: { value: ProductFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "low", label: "Low stock" },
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

type StockControlProps = {
  product: AdminProduct
}

// Change the stock without opening the edit form.
function StockControl({ product }: StockControlProps) {
  const stock = product.Stock ?? 0
  const [draft, setDraft] = useState(String(stock))
  const mutation = useUpdateProduct()

  const isValid = /^\d+$/.test(draft)
  const isDirty = draft !== String(stock)

  const save = () => {
    if (!isValid) return
    mutation.mutate({ id: product._id, data: { Stock: Number(draft) } })
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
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
          className="w-20 rounded-lg border border-[#194023]/20 bg-white px-2 py-1.5 font-['Inter'] text-sm text-[#3A3229] outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"
        />

        {isDirty && (
          <Button
            type="button"
            size="sm"
            disabled={!isValid || mutation.isPending}
            onClick={save}
            aria-label={`Save stock of ${product.Name}`}
            className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            {mutation.isPending ? "Saving..." : "Save"}
          </Button>
        )}
      </div>

      {mutation.isError && (
        <p role="alert" className="mt-1 font-['Inter'] text-xs text-red-700">
          {getErrorMessage(mutation.error, "Could not save the stock.")}
        </p>
      )}
    </div>
  )
}

type ProductRowProps = {
  product: AdminProduct
}

function ProductRow({ product }: ProductRowProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const toggleMutation = useUpdateProduct()
  const deleteMutation = useDeleteProduct()

  const stock = product.Stock ?? 0
  const isOut = stock <= 0
  const isLow = !isOut && stock <= product.lowStockLimit
  const subcategory = product.Subcategory_id

  return (
    <article
      className={`rounded-lg border border-[#276132]/10 bg-white p-4 shadow-[0_4px_20px_rgba(22,59,34,0.05)] ${
        product.isActive ? "" : "opacity-70"
      }`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <img
          src={product.Images[0]?.url}
          alt=""
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded border border-[#276132]/10 bg-[#F3F7F2] object-cover"
        />

        <div className="min-w-0 flex-1 basis-48">
          <Link
            to={`/admin/products/${product._id}`}
            className="block truncate font-['Fraunces'] text-base font-bold text-[#163B22] hover:underline"
          >
            {product.Name}
          </Link>

          <p className="truncate font-['Inter'] text-xs text-[#3A3229]/60">
            {subcategory?.Category_id?.Name ?? "No category"}
            {subcategory ? ` · ${subcategory.Name}` : ""} · {product.Unit}
          </p>

          <p className="font-['Inter'] text-sm font-semibold text-[#276132]">
            {formatPrice(product.Price ?? 0)}
          </p>
        </div>

        <div>
          <StockControl key={`${product._id}-${stock}`} product={product} />

          {(isOut || isLow) && (
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 font-['Inter'] text-[11px] font-semibold ${
                isOut
                  ? "bg-red-100 text-red-700"
                  : "bg-[#D9A404]/15 text-[#8A6A00]"
              }`}
            >
              {isOut ? "Out of stock" : "Low stock"}
            </span>
          )}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={product.isActive}
          aria-label={`${product.Name} is ${product.isActive ? "active" : "inactive"}`}
          disabled={toggleMutation.isPending}
          onClick={() =>
            toggleMutation.mutate({
              id: product._id,
              data: { isActive: !product.isActive },
            })
          }
          className="flex items-center gap-2 font-['Inter'] text-xs font-semibold text-[#163B22] disabled:opacity-50"
        >
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${
              product.isActive ? "bg-[#276132]" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                product.isActive ? "left-[18px]" : "left-0.5"
              }`}
            />
          </span>
          {product.isActive ? "Active" : "Inactive"}
        </button>

        <div className="flex items-center gap-2">
          <Link
            to={`/admin/products/${product._id}`}
            aria-label={`Edit ${product.Name}`}
            className="inline-flex items-center gap-1 rounded-md border border-[#276132]/25 px-3 py-1.5 font-['Inter'] text-xs font-semibold text-[#163B22] transition-colors hover:bg-[#F3F7F2]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsDeleteOpen(true)}
            aria-label={`Delete ${product.Name}`}
            className="border-red-300 text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {(toggleMutation.isError || deleteMutation.isError) && (
        <p role="alert" className="mt-3 font-['Inter'] text-xs text-red-700">
          {getErrorMessage(
            deleteMutation.error ?? toggleMutation.error,
            "Something went wrong."
          )}
        </p>
      )}

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {product.Name}?</AlertDialogTitle>

            <AlertDialogDescription>
              The product and its photos are removed for good. A product that
              was already ordered cannot be deleted; set it to inactive
              instead.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Keep product</AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                deleteMutation.mutate(product._id)
                setIsDeleteOpen(false)
              }}
            >
              Yes, delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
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

  const products = data?.data ?? []
  const notice = (location.state as { notice?: string } | null)?.notice

  const selectFilter = (next: ProductFilter) => {
    setSearchParams(next === "all" ? {} : { filter: next })
    setPage(1)
  }

  return (
    <div>
      {notice && (
        <p
          role="status"
          className="mb-6 rounded-lg bg-[#276132]/10 px-4 py-3 font-['Inter'] text-sm font-medium text-[#163B22]"
        >
          {notice}
        </p>
      )}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter products"
        >
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => selectFilter(item.value)}
              className={`rounded-full border px-3 py-1.5 font-['Inter'] text-xs font-semibold transition-colors ${
                filter === item.value
                  ? "border-[#163B22] bg-[#163B22] text-white"
                  : "border-[#276132]/20 bg-white text-[#163B22] hover:bg-[#F3F7F2]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block sm:w-64">
            <span className="sr-only">Search products</span>

            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />

            <input
              type="search"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value)
                setPage(1)
              }}
              placeholder="Search products"
              className="w-full rounded-lg border border-[#194023]/20 bg-white py-2 pr-3 pl-9 font-['Inter'] text-sm text-[#3A3229] outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"
            />
          </label>

          <Link
            to="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D9A404] px-5 py-2.5 font-['Inter'] text-sm font-bold text-[#163B22] transition-colors hover:bg-[#276132] hover:text-white"
          >
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </div>
      </div>

      <div
        className={`space-y-4 transition-opacity ${
          isPlaceholderData ? "opacity-60" : ""
        }`}
        aria-busy={isPending || isPlaceholderData}
      >
        {isPending &&
          Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-lg bg-white"
              aria-hidden="true"
            />
          ))}

        {isError && (
          <div role="alert" className="py-12 text-center">
            <h2 className="text-xl font-semibold text-[#163B22]">
              Could not load products
            </h2>

            <Button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              Try again
            </Button>
          </div>
        )}

        {!isPending && !isError && products.length === 0 && (
          <p className="rounded-lg border border-dashed border-[#276132]/25 bg-white py-12 text-center text-sm text-gray-600">
            No products match your filters.
          </p>
        )}

        {!isError &&
          products.map((product) => (
            <ProductRow key={product._id} product={product} />
          ))}
      </div>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label="Products pages"
      />
    </div>
  )
}