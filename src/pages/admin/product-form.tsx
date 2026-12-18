import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"

import ImagePicker from "@/components/admin/image-picker"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type {
  AdminOffer,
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
  useAdminOffers,
  useAdminProduct,
  useCreateProduct,
  useSubcategories,
  useUpdateProduct,
} from "@/features/admin/use-admin"
import { useBrands } from "@/features/products/use-products"
import { getErrorMessage, isNotFoundError } from "@/lib/errors"

type FieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

function Field({
  id,
  label,
  error,
  hint,
  className = "",
  children,
}: FieldProps) {
  return (
    <div className={className}>
      <Label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-[#163B22]"
      >
        {label}
      </Label>

      {children}

      {hint && !error && (
        <p className="mt-1 text-xs text-[#3A3229]/60">{hint}</p>
      )}

      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-[#C1440E]">
          {error}
        </p>
      )}
    </div>
  )
}

type ProductFormProps = {
  product?: AdminProduct
  subcategories: SubcategoryOption[]
  offers: AdminOffer[]
}

function ProductForm({ product, subcategories, offers }: ProductFormProps) {
  const navigate = useNavigate()
  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const { data: brands = [] } = useBrands()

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

    if (Object.keys(found).length > 0) {
      toast.error("Please check the highlighted fields.")
      return
    }

    const formData = buildProductFormData(values, newFiles, removedIds)

    const options = {
      onSuccess: (saved: AdminProduct) => {
        const msg = `${saved.Name} was ${product ? "updated" : "created"}.`
        toast.success(msg)
        navigate("/admin/products", { state: { notice: msg } })
      },
      onError: (error: unknown) => {
        const msg = getErrorMessage(error, "Could not save the product.")
        setServerError(msg)
        toast.error(msg)
      },
    }

    if (product) {
      updateMutation.mutate({ id: product._id, data: formData }, options)
    } else {
      createMutation.mutate(formData, options)
    }
  }

  const groups = new Map<string, SubcategoryOption[]>()
  for (const subcategory of subcategories) {
    const key = subcategory.Category_id?.Name ?? "Other"
    groups.set(key, [...(groups.get(key) ?? []), subcategory])
  }

  const selectedSubcategory = subcategories.find(
    (item) => item._id === values.subcategoryId
  )
  const selectedCategoryLabel = selectedSubcategory
    ? `${selectedSubcategory.Category_id?.Name ?? "Other"} › ${selectedSubcategory.Name}`
    : undefined

  const selectedOffer = offers.find((offer) => offer._id === values.offerId)
  const selectedOfferLabel = selectedOffer
    ? `${selectedOffer.Title} (${selectedOffer.discountPercentage}% OFF)`
    : "No offer"

  const fieldProps = (id: keyof ProductFormValues) => ({
    id,
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  })

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
          {product ? `Edit ${product.Name}` : "Add a New Product"}
        </h1>

        {product ? (
          <p className="mt-1 text-xs text-[#3A3229]/65">
            Store link: /products/{product.Slug}
            {product.isActive && (
              <>
                {" · "}
                <Link
                  to={`/products/${product.Slug}`}
                  className="font-semibold text-[#276132] underline"
                >
                  View in shop
                </Link>
              </>
            )}
          </p>
        ) : (
          <p className="mt-1 text-sm text-[#3A3229]/70">
            Fill in the details below to list a product in your store.
          </p>
        )}
      </div>

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field id="name" label="Product Name *" error={errors.name}>
            <Input
              {...fieldProps("name")}
              type="text"
              placeholder="e.g. Premium Basmati Rice"
              value={values.name}
              onChange={(event) => setField("name", event.target.value)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="subcategoryId"
              label="Category *"
              error={errors.subcategoryId}
            >
              <Select
                value={values.subcategoryId}
                onValueChange={(val) => setField("subcategoryId", val ?? "")}
              >
                <SelectTrigger id="subcategoryId" className="w-full">
                  <SelectValue placeholder="Choose a category">
                    {selectedCategoryLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[...groups].map(([categoryName, items]) => (
                    <SelectGroup key={categoryName}>
                      <SelectLabel>{categoryName}</SelectLabel>
                      {items.map((item) => (
                        <SelectItem key={item._id} value={item._id}>
                          {categoryName} › {item.Name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="brandName"
              label="Brand (optional)"
              hint="Pick an existing brand or type a new brand name"
            >
              <Input
                id="brandName"
                type="text"
                list="admin-brand-suggestions"
                placeholder="e.g. Shree Ganesh Agro, UPL, Bayer"
                value={values.brandName}
                onChange={(event) => setField("brandName", event.target.value)}
              />
              <datalist id="admin-brand-suggestions">
                {brands.map((brand) => (
                  <option key={brand._id} value={brand.Name} />
                ))}
              </datalist>
            </Field>

            <Field
              id="offerId"
              label="Offer / Discount (optional)"
              hint="Automatically applies discount on store"
            >
              <Select
                value={values.offerId || "NONE"}
                onValueChange={(val) =>
                  setField("offerId", val === "NONE" || !val ? "" : val)
                }
              >
                <SelectTrigger id="offerId" className="w-full">
                  <SelectValue placeholder="No offer">
                    {selectedOfferLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">No offer</SelectItem>
                  {offers.map((offer) => (
                    <SelectItem key={offer._id} value={offer._id}>
                      {offer.Title} ({offer.discountPercentage}% OFF)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field
            id="description"
            label="Description"
            error={errors.description}
          >
            <Textarea
              {...fieldProps("description")}
              rows={4}
              placeholder="Describe the quality, uses, and benefits..."
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
            />
          </Field>
        </CardContent>
      </Card>

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            Price, Stock &amp; Packaging
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            id="price"
            label="Price (₹) *"
            error={errors.price}
            hint="Price including GST"
          >
            <Input
              {...fieldProps("price")}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={values.price}
              onChange={(event) => setField("price", event.target.value)}
            />
          </Field>

          <Field
            id="unit"
            label="Unit *"
            error={errors.unit}
            hint="For example: 50kg bag, 1 kg pack, 5L can"
          >
            <Input
              {...fieldProps("unit")}
              type="text"
              value={values.unit}
              onChange={(event) => setField("unit", event.target.value)}
            />
          </Field>

          <Field id="stock" label="Stock Quantity *" error={errors.stock}>
            <Input
              {...fieldProps("stock")}
              type="number"
              min={0}
              inputMode="numeric"
              value={values.stock}
              onChange={(event) => setField("stock", event.target.value)}
            />
          </Field>

          <Field
            id="lowStockLimit"
            label="Low Stock Alert At *"
            error={errors.lowStockLimit}
            hint="Shows warning when stock reaches this number"
          >
            <Input
              {...fieldProps("lowStockLimit")}
              type="number"
              min={0}
              inputMode="numeric"
              value={values.lowStockLimit}
              onChange={(event) =>
                setField("lowStockLimit", event.target.value)
              }
            />
          </Field>

          <Field id="weight" label="Weight (kg) *" error={errors.weight}>
            <Input
              {...fieldProps("weight")}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={values.weight}
              onChange={(event) => setField("weight", event.target.value)}
            />
          </Field>

          <Field
            id="gstPercentage"
            label="GST (%) *"
            error={errors.gstPercentage}
          >
            <Input
              {...fieldProps("gstPercentage")}
              type="number"
              min={0}
              max={100}
              step="any"
              inputMode="decimal"
              value={values.gstPercentage}
              onChange={(event) =>
                setField("gstPercentage", event.target.value)
              }
            />
          </Field>

          <Field
            id="batchNumber"
            label="Batch Number *"
            error={errors.batchNumber}
          >
            <Input
              {...fieldProps("batchNumber")}
              type="text"
              value={values.batchNumber}
              onChange={(event) => setField("batchNumber", event.target.value)}
            />
          </Field>

          <div className="hidden sm:block" />

          <Field id="manufacturedDate" label="Manufactured Date (optional)">
            <Input
              {...fieldProps("manufacturedDate")}
              type="date"
              value={values.manufacturedDate}
              onChange={(event) =>
                setField("manufacturedDate", event.target.value)
              }
            />
          </Field>

          <Field
            id="expiryDate"
            label="Expiry Date (optional)"
            error={errors.expiryDate}
          >
            <Input
              {...fieldProps("expiryDate")}
              type="date"
              value={values.expiryDate}
              onChange={(event) => setField("expiryDate", event.target.value)}
            />
          </Field>
        </CardContent>
      </Card>

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            Product Photos
          </CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            Store Visibility
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id="isActive"
              checked={values.isActive}
              onCheckedChange={(checked) =>
                setField("isActive", Boolean(checked))
              }
              className="mt-0.5"
            />
            <div>
              <Label
                htmlFor="isActive"
                className="cursor-pointer font-semibold text-[#163B22]"
              >
                Active (Visible in Store)
              </Label>
              <p className="text-xs text-[#3A3229]/60">
                Customers can see and buy this product on the website.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Checkbox
              id="isFeatured"
              checked={values.isFeatured}
              onCheckedChange={(checked) =>
                setField("isFeatured", Boolean(checked))
              }
              className="mt-0.5"
            />
            <div>
              <Label
                htmlFor="isFeatured"
                className="cursor-pointer font-semibold text-[#163B22]"
              >
                Best Selling (Featured on Home Page)
              </Label>
              <p className="text-xs text-[#3A3229]/60">
                Display this product in the &ldquo;Best Selling Products&rdquo;
                section on the home page.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {hasErrors && (
        <p
          role="alert"
          className="rounded-lg border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-sm text-[#C1440E]"
        >
          Please fix the highlighted fields above.
        </p>
      )}

      {serverError && (
        <p
          role="alert"
          className="rounded-lg border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-sm text-[#C1440E]"
        >
          {serverError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className="h-11 rounded-full bg-[#D9A404] px-8 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {isSaving
            ? newFiles.length > 0
              ? "Saving & uploading photos..."
              : "Saving..."
            : product
              ? "Save Changes"
              : "Create Product"}
        </Button>

        <Button
          render={<Link to="/admin/products" />}
          variant="outline"
          className="h-11 rounded-full"
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}

function FormMessage({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  return (
    <div role="alert" className="py-12 text-center">
      <h2 className="font-heading text-xl font-semibold text-[#163B22]">
        {title}
      </h2>
      {children}
    </div>
  )
}

export default function AdminProductForm() {
  const { id } = useParams()
  const productQuery = useAdminProduct(id)
  const subcategoriesQuery = useSubcategories()
  const offersQuery = useAdminOffers()

  if (id && productQuery.isPending) {
    return (
      <div
        className="h-96 max-w-3xl animate-pulse rounded-lg bg-white"
        aria-busy="true"
      />
    )
  }

  if (id && productQuery.isError) {
    return isNotFoundError(productQuery.error) ? (
      <FormMessage title="Product not found">
        <Link
          to="/admin/products"
          className="mt-4 inline-block font-semibold text-[#276132] underline"
        >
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
    return (
      <div
        className="h-96 max-w-3xl animate-pulse rounded-lg bg-white"
        aria-busy="true"
      />
    )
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

  return (
    <ProductForm
      key={id ?? "new"}
      product={id ? productQuery.data : undefined}
      subcategories={subcategoriesQuery.data}
      offers={offersQuery.data ?? []}
    />
  )
}
