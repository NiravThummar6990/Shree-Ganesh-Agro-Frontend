import type { ApiProductImage } from "@/features/products/product.types"

import type { AdminProduct } from "./admin.types"

export type ProductFormValues = {
  name: string
  nameGu: string
  subcategoryId: string
  brandName: string
  offerId: string
  price: string
  stock: string
  unit: string
  unitGu: string
  weight: string
  gstPercentage: string
  lowStockLimit: string
  batchNumber: string
  description: string
  descriptionGu: string
  manufacturedDate: string
  expiryDate: string
  isFeatured: boolean
  isActive: boolean
}

export type ProductFormErrors = Partial<
  Record<keyof ProductFormValues | "images", string>
>

export const IMAGE_RULES = {
  maxFiles: 5,
  maxBytes: 5 * 1024 * 1024,
} as const

export const getTodayDateInput = (): string => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export const createEmptyProductForm = (): ProductFormValues => ({
  name: "",
  nameGu: "",
  subcategoryId: "",
  brandName: "",
  offerId: "",
  price: "",
  stock: "0",
  unit: "",
  unitGu: "",
  weight: "",
  gstPercentage: "5",
  lowStockLimit: "10",
  batchNumber: "",
  description: "",
  descriptionGu: "",
  manufacturedDate: getTodayDateInput(),
  expiryDate: "",
  isFeatured: false,
  isActive: true,
})

export const emptyProductForm: ProductFormValues = {
  name: "",
  nameGu: "",
  subcategoryId: "",
  brandName: "",
  offerId: "",
  price: "",
  stock: "0",
  unit: "",
  unitGu: "",
  weight: "",
  gstPercentage: "5",
  lowStockLimit: "10",
  batchNumber: "",
  description: "",
  descriptionGu: "",
  manufacturedDate: "",
  expiryDate: "",
  isFeatured: false,
  isActive: true,
}

const toDateInput = (value: string | null): string =>
  value ? value.slice(0, 10) : ""

export const toFormValues = (product: AdminProduct): ProductFormValues => ({
  name: product.Name ?? "",
  nameGu: product.Name_gu ?? "",
  subcategoryId: product.Subcategory_id?._id ?? "",
  brandName: product.Brand_id?.Name ?? "",
  offerId: product.Offer_id?._id ?? "",
  price: product.Price != null ? String(product.Price) : "",
  stock: product.Stock != null ? String(product.Stock) : "0",
  unit: product.Unit ?? "",
  unitGu: product.Unit_gu ?? "",
  weight: product.Weight != null ? String(product.Weight) : "",
  gstPercentage:
    product.gstPercentage != null ? String(product.gstPercentage) : "5",
  lowStockLimit:
    product.lowStockLimit != null ? String(product.lowStockLimit) : "10",
  batchNumber: product.batchNumber ?? "",
  description: product.Description ?? "",
  descriptionGu: product.Description_gu ?? "",
  manufacturedDate: toDateInput(product.manufacturedDate),
  expiryDate: toDateInput(product.expiryDate),
  isFeatured: Boolean(product.isFeatured),
  isActive: Boolean(product.isActive),
})

const isWholeNumber = (value: string): boolean => /^\d+$/.test(value.trim())

const isNumber = (value: string): boolean =>
  value.trim() !== "" && Number.isFinite(Number(value))

// Same rules as the backend, so mistakes are caught before sending.
export const validateProductForm = (
  values: ProductFormValues,
  imageCount: number
): ProductFormErrors => {
  const errors: ProductFormErrors = {}
  const name = values.name.trim()

  if (name.length < 2 || name.length > 150) {
    errors.name = "Name must be between 2 and 150 characters."
  }

  if (values.nameGu.trim().length > 150) {
    errors.nameGu = "Gujarati name must be 150 characters or less."
  }

  if (!values.subcategoryId) {
    errors.subcategoryId = "Choose a category."
  }

  // Orders cannot be placed for a product that costs 0.
  if (!isNumber(values.price) || Number(values.price) <= 0) {
    errors.price = "Price must be more than 0."
  }

  if (!isWholeNumber(values.stock)) {
    errors.stock = "Stock must be a whole number (0 or more)."
  }

  if (!values.unit.trim()) {
    errors.unit = "Enter the unit, for example: 50kg bag."
  }

  if (!isNumber(values.weight) || Number(values.weight) < 0) {
    errors.weight = "Weight must be a number (0 or more)."
  }

  if (
    !isNumber(values.gstPercentage) ||
    Number(values.gstPercentage) < 0 ||
    Number(values.gstPercentage) > 100
  ) {
    errors.gstPercentage = "GST must be between 0 and 100."
  }

  if (!isWholeNumber(values.lowStockLimit)) {
    errors.lowStockLimit = "Enter a whole number (0 or more)."
  }

  if (!values.batchNumber.trim()) {
    errors.batchNumber = "Enter the batch number."
  }

  if (values.description.length > 2000) {
    errors.description = "Description must be 2000 characters or less."
  }

  if (values.descriptionGu.length > 2000) {
    errors.descriptionGu =
      "Gujarati description must be 2000 characters or less."
  }

  if (
    values.manufacturedDate &&
    values.expiryDate &&
    values.expiryDate < values.manufacturedDate
  ) {
    errors.expiryDate = "Expiry date cannot be before the manufactured date."
  }

  if (imageCount > IMAGE_RULES.maxFiles) {
    errors.images = `A product can have at most ${IMAGE_RULES.maxFiles} images.`
  }

  return errors
}

// Checks files chosen in the file picker. Returns the files that may be
// added and, if some were refused, one message that says why.
export const checkImageFiles = (
  files: File[],
  currentCount: number
): { accepted: File[]; error?: string } => {
  const accepted: File[] = []
  let error: string | undefined

  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      error = "Only image files are allowed."
    } else if (file.size > IMAGE_RULES.maxBytes) {
      error = "Each image must be 5 MB or smaller."
    } else if (currentCount + accepted.length >= IMAGE_RULES.maxFiles) {
      error = `A product can have at most ${IMAGE_RULES.maxFiles} images.`
    } else {
      accepted.push(file)
    }
  }

  return { accepted, error }
}

export const countImages = (
  existing: ApiProductImage[],
  removedIds: string[],
  newFiles: File[]
): number =>
  existing.filter((image) => !removedIds.includes(image.public_id)).length +
  newFiles.length

// multipart/form-data, because photos travel with the fields.
export const buildProductFormData = (
  values: ProductFormValues,
  newFiles: File[],
  removedIds: string[]
): FormData => {
  const formData = new FormData()

  formData.append("Name", values.name.trim())
  formData.append("Name_gu", values.nameGu.trim())
  formData.append("Subcategory_id", values.subcategoryId)
  formData.append("BrandName", values.brandName.trim())
  formData.append("Offer_id", values.offerId)
  formData.append("Price", values.price.trim())
  formData.append("Stock", values.stock.trim())
  formData.append("Unit", values.unit.trim())
  formData.append("Unit_gu", values.unitGu.trim())
  formData.append("Weight", values.weight.trim())
  formData.append("gstPercentage", values.gstPercentage.trim())
  formData.append("lowStockLimit", values.lowStockLimit.trim())
  formData.append("batchNumber", values.batchNumber.trim())
  formData.append("Description", values.description.trim())
  formData.append("Description_gu", values.descriptionGu.trim())
  formData.append("manufacturedDate", values.manufacturedDate)
  formData.append("expiryDate", values.expiryDate)
  formData.append("isFeatured", String(values.isFeatured))
  formData.append("isActive", String(values.isActive))

  for (const file of newFiles) {
    formData.append("Images", file)
  }

  if (removedIds.length > 0) {
    formData.append("removeImages", JSON.stringify(removedIds))
  }

  return formData
}