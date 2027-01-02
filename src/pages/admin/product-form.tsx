import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ExternalLink, Loader2 } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
import ImagePicker from "@/components/admin/image-picker"
import { Button } from "@/components/ui/button"
import PenIcon from "@/components/ui/pen-icon"
import SparklesIcon from "@/components/ui/sparkles-icon"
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
  createEmptyProductForm,
  getTodayDateInput,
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
import { useAppLanguage } from "@/i18n"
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
  const { isGu, t, localizeText } = useAppLanguage()
  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const { data: brands = [] } = useBrands()

  const [values, setValues] = useState<ProductFormValues>(() =>
    product ? toFormValues(product) : createEmptyProductForm()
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

    const effectiveValues: ProductFormValues =
      !product && !values.manufacturedDate.trim()
        ? { ...values, manufacturedDate: getTodayDateInput() }
        : values

    const found = validateProductForm(
      effectiveValues,
      countImages(existingImages, removedIds, newFiles)
    )
    setErrors(found)

    if (Object.keys(found).length > 0) {
      toast.error(
        isGu
          ? "કૃપા કરીને હાઇલાઇટ કરેલ વિગતો તપાસો."
          : "Please check the highlighted fields."
      )
      return
    }

    const formData = buildProductFormData(
      effectiveValues,
      newFiles,
      removedIds
    )

    const options = {
      onSuccess: (saved: AdminProduct) => {
        const displayName = localizeText(saved.Name, saved.Name_gu)
        const msg = isGu
          ? `${displayName} ${product ? "અપડેટ થયું" : "ઉમેરાયું"}.`
          : `${displayName} was ${product ? "updated" : "created"}.`
        toast.success(msg)
        navigate("/admin/products", { state: { notice: msg } })
      },
      onError: (error: unknown) => {
        const msg = getErrorMessage(
          error,
          isGu ? "પ્રોડક્ટ સેવ થઈ શક્યું નથી." : "Could not save the product."
        )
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
    const key = subcategory.Category_id
      ? localizeText(
          subcategory.Category_id.Name,
          subcategory.Category_id.Name_gu
        )
      : isGu
        ? "અન્ય"
        : "Other"
    groups.set(key, [...(groups.get(key) ?? []), subcategory])
  }

  const selectedSubcategory = subcategories.find(
    (item) => item._id === values.subcategoryId
  )
  const selectedCategoryLabel = selectedSubcategory
    ? `${
        selectedSubcategory.Category_id
          ? localizeText(
              selectedSubcategory.Category_id.Name,
              selectedSubcategory.Category_id.Name_gu
            )
          : isGu
            ? "અન્ય"
            : "Other"
      } › ${localizeText(selectedSubcategory.Name, selectedSubcategory.Name_gu)}`
    : undefined

  const selectedOffer = offers.find((offer) => offer._id === values.offerId)
  const selectedOfferLabel = selectedOffer
    ? `${localizeText(selectedOffer.Title, selectedOffer.Title_gu)} (${selectedOffer.discountPercentage}% ${isGu ? "છૂટ" : "OFF"})`
    : isGu
      ? "કોઈ ઓફર નહીં"
      : "No offer"

  const fieldProps = (id: keyof ProductFormValues) => ({
    id,
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  })

  const hasErrors = Object.keys(errors).length > 0

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={product ? PenIcon : SparklesIcon}
        title={
          product
            ? `${t("admin.productForm.editTitle")}: ${localizeText(product.Name, product.Name_gu)}`
            : t("admin.productForm.addTitle")
        }
        subtitle={
          product
            ? `${isGu ? "સ્ટોર લિંક" : "Store link"}: /products/${product.Slug}`
            : t("admin.productForm.subtitle")
        }
        actions={
          <>
            {product?.isActive && (
              <Button
                render={<Link to={`/products/${product.Slug}`} />}
                variant="outline"
                className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
              >
                <ExternalLink className="mr-1.5 h-4 w-4" />
                {isGu ? "દુકાનમાં જુઓ" : "View in shop"}
              </Button>
            )}
            <Button
              render={<Link to="/admin/products" />}
              variant="outline"
              className="border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              {isGu ? "પ્રોડક્ટ્સ" : "All Products"}
            </Button>
          </>
        }
      />

      <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            {isGu ? "મૂળભૂત માહિતી" : "Basic Information"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="name"
              label={`${t("admin.productForm.nameEn")} *`}
              error={errors.name}
            >
              <Input
                {...fieldProps("name")}
                type="text"
                placeholder="e.g. Premium Basmati Rice"
                value={values.name}
                onChange={(event) => setField("name", event.target.value)}
              />
            </Field>

            <Field
              id="nameGu"
              label={t("admin.productForm.nameGu")}
              error={errors.nameGu}
            >
              <Input
                {...fieldProps("nameGu")}
                type="text"
                placeholder="દા.ત. પ્રીમિયમ બાસમતી ચોખા"
                value={values.nameGu}
                onChange={(event) => setField("nameGu", event.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="subcategoryId"
              label={`${t("admin.productForm.category")} *`}
              error={errors.subcategoryId}
            >
              <Select
                value={values.subcategoryId}
                onValueChange={(val) => setField("subcategoryId", val ?? "")}
              >
                <SelectTrigger id="subcategoryId" className="w-full">
                  <SelectValue
                    placeholder={
                      isGu ? "કેટેગરી પસંદ કરો" : "Choose a category"
                    }
                  >
                    {selectedCategoryLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[...groups].map(([categoryName, items]) => (
                    <SelectGroup key={categoryName}>
                      <SelectLabel>{categoryName}</SelectLabel>
                      {items.map((item) => (
                        <SelectItem key={item._id} value={item._id}>
                          {categoryName} ›{" "}
                          {localizeText(item.Name, item.Name_gu)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="brandName"
              label={t("admin.productForm.brand")}
              hint={
                isGu
                  ? "હાલની બ્રાન્ડ પસંદ કરો અથવા નવી બ્રાન્ડ લખો"
                  : "Pick an existing brand or type a new brand name"
              }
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
              label={
                isGu
                  ? "ઓફર / ડિસ્કાઉન્ટ (વૈકલ્પિક)"
                  : "Offer / Discount (optional)"
              }
              hint={
                isGu
                  ? "સ્ટોર પર આપમેળે ડિસ્કાઉન્ટ લાગુ થશે"
                  : "Automatically applies discount on store"
              }
            >
              <Select
                value={values.offerId || "NONE"}
                onValueChange={(val) =>
                  setField("offerId", val === "NONE" || !val ? "" : val)
                }
              >
                <SelectTrigger id="offerId" className="w-full">
                  <SelectValue placeholder={isGu ? "કોઈ ઓફર નહીં" : "No offer"}>
                    {selectedOfferLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">
                    {isGu ? "કોઈ ઓફર નહીં" : "No offer"}
                  </SelectItem>
                  {offers.map((offer) => (
                    <SelectItem key={offer._id} value={offer._id}>
                      {localizeText(offer.Title, offer.Title_gu)} (
                      {offer.discountPercentage}% {isGu ? "છૂટ" : "OFF"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="description"
              label={t("admin.productForm.descEn")}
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

            <Field
              id="descriptionGu"
              label={t("admin.productForm.descGu")}
              error={errors.descriptionGu}
            >
              <Textarea
                {...fieldProps("descriptionGu")}
                rows={4}
                placeholder="ગુણવત્તા, ઉપયોગ અને ફાયદાઓ ગુજરાતીમાં લખો..."
                value={values.descriptionGu}
                onChange={(event) =>
                  setField("descriptionGu", event.target.value)
                }
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#276132]/15 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-[#163B22]">
            {isGu ? "કિંમત, સ્ટોક અને પેકેજિંગ" : "Price, Stock & Packaging"}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            id="price"
            label={`${t("admin.productForm.price")} *`}
            error={errors.price}
            hint={isGu ? "GST સહિત કિંમત" : "Price including GST"}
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
            label={`${t("admin.productForm.unitEn")} *`}
            error={errors.unit}
            hint={
              isGu
                ? "દા.ત.: 50kg bag, 1 kg pack, 5L can"
                : "For example: 50kg bag, 1 kg pack, 5L can"
            }
          >
            <Input
              {...fieldProps("unit")}
              type="text"
              value={values.unit}
              onChange={(event) => setField("unit", event.target.value)}
            />
          </Field>

          <Field
            id="unitGu"
            label={t("admin.productForm.unitGu")}
            error={errors.unitGu}
            hint="દા.ત. 50 કિગ્રા થેલી, 1 કિગ્રા પેક"
          >
            <Input
              {...fieldProps("unitGu")}
              type="text"
              placeholder="50 કિગ્રા થેલી"
              value={values.unitGu}
              onChange={(event) => setField("unitGu", event.target.value)}
            />
          </Field>

          <Field
            id="stock"
            label={`${t("admin.productForm.stock")} *`}
            error={errors.stock}
          >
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
            label={`${t("admin.productForm.lowStockLimit")} *`}
            error={errors.lowStockLimit}
            hint={
              isGu
                ? "આ સંખ્યા સુધી સ્ટોક પહોંચે ત્યારે ચેતવણી બતાવશે"
                : "Shows warning when stock reaches this number"
            }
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

          <Field
            id="weight"
            label={`${t("admin.productForm.weight")} *`}
            error={errors.weight}
          >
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
            label={`${t("admin.productForm.gst")} *`}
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
            label={`${t("admin.productForm.batchNumber")} *`}
            error={errors.batchNumber}
          >
            <Input
              {...fieldProps("batchNumber")}
              type="text"
              value={values.batchNumber}
              onChange={(event) => setField("batchNumber", event.target.value)}
            />
          </Field>

          <Field
            id="manufacturedDate"
            label={`${t("admin.productForm.manufacturedDate")} (${isGu ? "વૈકલ્પિક" : "optional"})`}
          >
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
            label={`${t("admin.productForm.expiryDate")} (${isGu ? "વૈકલ્પિક" : "optional"})`}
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
            {t("admin.productForm.images")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ImagePicker
            existing={existingImages}
            removedIds={removedIds}
            newFiles={newFiles}
            error={errors.images}
            isUploading={isSaving}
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
            {isGu ? "સ્ટોર દૃશ્યતા" : "Store Visibility"}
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
                {t("admin.productForm.isActive")}
              </Label>
              <p className="text-xs text-[#3A3229]/60">
                {isGu
                  ? "ગ્રાહકો આ પ્રોડક્ટ વેબસાઇટ પર જોઈ અને ખરીદી શકે છે."
                  : "Customers can see and buy this product on the website."}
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
                {t("admin.productForm.isFeatured")}
              </Label>
              <p className="text-xs text-[#3A3229]/60">
                {isGu
                  ? 'હોમ પેજ પર "સૌથી વધુ વેચાતા પ્રોડક્ટ્સ" વિભાગમાં દર્શાવો.'
                  : 'Display this product in the "Best Selling Products" section on the home page.'}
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
          {isGu
            ? "કૃપા કરીને ઉપર હાઇલાઇટ કરેલી ભૂલો સુધારો."
            : "Please fix the highlighted fields above."}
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

      {isSaving && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-lg border border-[#276132]/25 bg-[#EAF7DD] px-4 py-3 text-sm font-semibold text-[#163B22]"
        >
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#276132]" />
          <span>
            {newFiles.length > 0
              ? isGu
                ? "ફોટા અપલોડ અને પ્રોડક્ટ સેવ થઈ રહ્યું છે... કૃપા કરીને પેજ બંધ ન કરશો."
                : "Uploading photos & saving product... Please wait."
              : isGu
                ? "પ્રોડક્ટ સેવ થઈ રહ્યું છે... કૃપા કરીને રાહ જુઓ."
                : "Saving product... Please wait."}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className="h-11 rounded-full bg-[#D9A404] px-8 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving
            ? newFiles.length > 0
              ? isGu
                ? "સેવ અને ફોટા અપલોડ થઈ રહ્યા છે..."
                : "Saving & uploading photos..."
              : t("common.saving")
            : product
              ? t("admin.productForm.saveProduct")
              : t("admin.productForm.createProduct")}
        </Button>

        <Button
          render={<Link to="/admin/products" />}
          variant="outline"
          className="h-11 rounded-full"
        >
          {t("common.cancel")}
        </Button>
      </div>
    </form>
    </div>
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
  const { isGu } = useAppLanguage()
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
      <FormMessage title={isGu ? "પ્રોડક્ટ મળ્યું નથી" : "Product not found"}>
        <Link
          to="/admin/products"
          className="mt-4 inline-block font-semibold text-[#276132] underline"
        >
          {isGu ? "પ્રોડક્ટ્સ પર પાછા જાઓ" : "Back to products"}
        </Link>
      </FormMessage>
    ) : (
      <FormMessage
        title={
          isGu ? "આ પ્રોડક્ટ લોડ થઈ શક્યું નથી" : "Could not load this product"
        }
      >
        <Button
          type="button"
          onClick={() => void productQuery.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {isGu ? "ફરી પ્રયાસ કરો" : "Try again"}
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
      <FormMessage
        title={isGu ? "કેટેગરી લોડ થઈ શકી નથી" : "Could not load categories"}
      >
        <Button
          type="button"
          onClick={() => void subcategoriesQuery.refetch()}
          className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          {isGu ? "ફરી પ્રયાસ કરો" : "Try again"}
        </Button>
      </FormMessage>
    )
  }

  return (
    <ProductForm
      key={productQuery.data?._id ?? id ?? "new"}
      product={id ? productQuery.data : undefined}
      subcategories={subcategoriesQuery.data}
      offers={offersQuery.data ?? []}
    />
  )
}
