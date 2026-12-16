import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"

import ImagePicker from "@/components/admin/image-picker"
import { Button } from "@/components/ui/button"
import type {
  AdminProduct,
  SubcategoryOption,
} from "@/features/admin/admin.types"
import {
  buildProductFormData,
  checkImageFiles,
  countImages,
  emptyProductForm,
  toFormValues,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from "@/features/admin/product-form"
import {
  useAdminProduct,
  useCreateProduct,
  useSubcategories,
  useUpdateProduct,
} from "@/features/admin/use-admin"
import { getErrorMessage, isNotFoundError } from "@/lib/errors"

const inputClass =
  "w-full rounded-lg border border-[#194023]/20 bg-white px-3 py-2.5 font-['Inter'] text-sm text-[#3A3229] outline-none transition-colors focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30 aria-[invalid=true]:border-red-400"

type FieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

function Field({ id, label, error, hint, className = "", children }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1 block font-['Inter'] text-sm font-semibold text-[#163B22]"
      >
        {label}
      </label>

      {children}

      {hint && !error && (
        <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/60">{hint}</p>
      )}

      {error && (
        <p id={`${id}-error`} className="mt-1 font-['Inter'] text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

type ProductFormProps = {
  product?: AdminProduct
  subcategories: SubcategoryOption[]
}

function ProductForm({ product, subcategories }: ProductFormProps) {
  const navigate = useNavigate()
  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()

  const [values, setValues] = useState<ProductFormValues>(() =>
    product ? toFormValues(product) : emptyProductForm
  )
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [removedIds, setRemovedIds] = useState<string[]>([])
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [serverError, setServerError] = useState("")

  const existingImages = product?.Images ?? []
  const isSaving = createMutation.isPending || updateMutation.isPending

  const setField = <K extends keyof ProductFormValues>(
    key: K,
    value: ProductFormValues[K]
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const setImagesError = (message?: string) => {
    setErrors((current) => {
      const next = { ...current }

      if (message) next.images = message
      else delete next.images

      return next
    })
  }

  const handleAddFiles = (files: File[]) => {
    const { accepted, error } = checkImageFiles(
      files,
      countImages(existingImages, removedIds, newFiles)
    )

    setNewFiles((current) => [...current, ...accepted])
    setImagesError(error)
  }

  const handleToggleRemove = (publicId: string) => {
    setRemovedIds((current) =>
      current.includes(publicId)
        ? current.filter((id) => id !== publicId)
        : [...current, publicId]
    )
    setImagesError()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setServerError("")

    const found = validateProductForm(
      values,
      countImages(existingImages, removedIds, newFiles)
    )
    setErrors(found)

    if (Object.keys(found).length > 0) return

    const formData = buildProductFormData(values, newFiles, removedIds)

    const options = {
      onSuccess: (saved: AdminProduct) =>
        navigate("/admin/products", {
          state: {
            notice: `${saved.Name} was ${product ? "updated" : "created"}.`,
          },
        }),
      onError: (error: unknown) =>
        setServerError(getErrorMessage(error, "Could not save the product.")),
    }

    if (product) {
      updateMutation.mutate({ id: product._id, data: formData }, options)
    } else {
      createMutation.mutate(formData, options)
    }
  }

  // Subcategories grouped under their category
  const groups = new Map<string, SubcategoryOption[]>()
  for (const subcategory of subcategories) {
    const key = subcategory.Category_id?.Name ?? "Other"
    groups.set(key, [...(groups.get(key) ?? []), subcategory])
  }

  const fieldProps = (id: keyof ProductFormValues) => ({
    id,
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  })

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-['Fraunces'] text-2xl font-bold text-[#163B22]">
          {product ? `Edit ${product.Name}` : "Add a product"}
        </h2>

        {product && (
          <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/60">
            Web address: /products/{product.Slug}
            {product.isActive && (
              <>
                {" "}
                ·{" "}
                <Link
                  to={`/products/${product.Slug}`}
                  className="font-semibold text-[#276132] underline"
                >
                  View in shop
                </Link>
              </>
            )}
          </p>
        )}
      </div>

      <section className="space-y-4 rounded-lg border border-[#276132]/10 bg-white p-5">
        <Field id="name" label="Name" error={errors.name}>
          <input
            {...fieldProps("name")}
            type="text"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="subcategoryId" label="Category" error={errors.subcategoryId}>
          <select
            {...fieldProps("subcategoryId")}
            value={values.subcategoryId}
            onChange={(event) => setField("subcategoryId", event.target.value)}
            className={inputClass}
          >
            <option value="">Choose a category</option>

            {[...groups].map(([categoryName, items]) => (
              <optgroup key={categoryName} label={categoryName}>
                {items.map((item) => (
                  <option key={item._id} value={item._id}>
                    {categoryName} › {item.Name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>

        <Field id="description" label="Description" error={errors.description}>
          <textarea
            {...fieldProps("description")}
            rows={4}
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
            className={inputClass}
          />
        </Field>
      </section>

      <section className="grid gap-4 rounded-lg border border-[#276132]/10 bg-white p-5 sm:grid-cols-2">
        <Field id="price" label="Price (₹)" error={errors.price} hint="Price including GST">
          <input
            {...fieldProps("price")}
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={values.price}
            onChange={(event) => setField("price", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="unit" label="Unit" error={errors.unit} hint="For example: 50kg bag">
          <input
            {...fieldProps("unit")}
            type="text"
            value={values.unit}
            onChange={(event) => setField("unit", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="stock" label="Stock" error={errors.stock}>
          <input
            {...fieldProps("stock")}
            type="number"
            min={0}
            inputMode="numeric"
            value={values.stock}
            onChange={(event) => setField("stock", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field
          id="lowStockLimit"
          label="Low stock alert at"
          error={errors.lowStockLimit}
          hint="Shown in 'Needs restocking' at or below this number"
        >
          <input
            {...fieldProps("lowStockLimit")}
            type="number"
            min={0}
            inputMode="numeric"
            value={values.lowStockLimit}
            onChange={(event) => setField("lowStockLimit", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="weight" label="Weight (kg)" error={errors.weight}>
          <input
            {...fieldProps("weight")}
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            value={values.weight}
            onChange={(event) => setField("weight", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="gstPercentage" label="GST (%)" error={errors.gstPercentage}>
          <input
            {...fieldProps("gstPercentage")}
            type="number"
            min={0}
            max={100}
            step="any"
            inputMode="decimal"
            value={values.gstPercentage}
            onChange={(event) => setField("gstPercentage", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="batchNumber" label="Batch number" error={errors.batchNumber}>
          <input
            {...fieldProps("batchNumber")}
            type="text"
            value={values.batchNumber}
            onChange={(event) => setField("batchNumber", event.target.value)}
            className={inputClass}
          />
        </Field>

        <div className="hidden sm:block" />

        <Field id="manufacturedDate" label="Manufactured on (optional)">
          <input
            {...fieldProps("manufacturedDate")}
            type="date"
            value={values.manufacturedDate}
            onChange={(event) => setField("manufacturedDate", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field id="expiryDate" label="Expires on (optional)" error={errors.expiryDate}>
          <input
            {...fieldProps("expiryDate")}
            type="date"
            value={values.expiryDate}
            onChange={(event) => setField("expiryDate", event.target.value)}
            className={inputClass}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded-lg border border-[#276132]/10 bg-white p-5">
        <h3 className="font-['Inter'] text-sm font-semibold text-[#163B22]">
          Photos
        </h3>

        <ImagePicker
          existing={existingImages}
          removedIds={removedIds}
          newFiles={newFiles}
          error={errors.images}
          onToggleRemove={handleToggleRemove}
          onAddFiles={handleAddFiles}
          onRemoveNew={(index) =>
            setNewFiles((current) => current.filter((_, i) => i !== index))
          }
        />
      </section>

      <section className="space-y-3 rounded-lg border border-[#276132]/10 bg-white p-5">
        <label className="flex items-start gap-3 font-['Inter'] text-sm text-[#163B22]">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => setField("isActive", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#276132]"
          />
          <span>
            <span className="font-semibold">Active</span>
            <span className="block text-xs text-[#3A3229]/60">
              Customers can see and buy this product.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 font-['Inter'] text-sm text-[#163B22]">
          <input
            type="checkbox"
            checked={values.isFeatured}
            onChange={(event) => setField("isFeatured", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#276132]"
          />
          <span>
            <span className="font-semibold">Best selling</span>
            <span className="block text-xs text-[#3A3229]/60">
              Show on the home page (the first 5 are shown).
            </span>
          </span>
        </label>
      </section>

      {hasErrors && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-['Inter'] text-sm text-red-700">
          Please fix the highlighted fields.
        </p>
      )}

      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-['Inter'] text-sm text-red-700">
          {serverError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className="rounded-full bg-[#D9A404] px-8 py-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {isSaving
            ? newFiles.length > 0
              ? "Saving and uploading photos..."
              : "Saving..."
            : product
              ? "Save changes"
              : "Create product"}
        </Button>

        <Link
          to="/admin/products"
          className="font-['Inter'] text-sm font-semibold text-[#276132] hover:underline"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

function FormMessage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="alert" className="py-12 text-center">
      <h2 className="text-xl font-semibold text-[#163B22]">{title}</h2>
      {children}
    </div>
  )
}

export default function AdminProductForm() {
  const { id } = useParams()
  const productQuery = useAdminProduct(id)
  const subcategoriesQuery = useSubcategories()

  if (id && productQuery.isPending) {
    return <div className="h-96 max-w-3xl animate-pulse rounded-lg bg-white" aria-busy="true" />
  }

  if (id && productQuery.isError) {
    return isNotFoundError(productQuery.error) ? (
      <FormMessage title="Product not found">
        <Link to="/admin/products" className="mt-4 inline-block font-semibold text-[#276132] underline">
          Back to products
        </Link>
      </FormMessage>
    ) : (
      <FormMessage title="Could not load this product">
        <Button
          type="button"
          onClick={() => void productQuery.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          Try again
        </Button>
      </FormMessage>
    )
  }

  if (subcategoriesQuery.isPending) {
    return <div className="h-96 max-w-3xl animate-pulse rounded-lg bg-white" aria-busy="true" />
  }

  if (subcategoriesQuery.isError) {
    return (
      <FormMessage title="Could not load categories">
        <Button
          type="button"
          onClick={() => void subcategoriesQuery.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          Try again
        </Button>
      </FormMessage>
    )
  }

  // `key` makes the form start fresh when another product is opened
  return (
    <ProductForm
      key={id ?? "new"}
      product={id ? productQuery.data : undefined}
      subcategories={subcategoriesQuery.data}
    />
  )
}