import { useEffect, useMemo, useState, type FormEvent } from "react"
import { ImageOff, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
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
import LayersIcon from "@/components/ui/layers-icon"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import type {
  AdminCategory,
  SubcategoryOption,
} from "@/features/admin/admin.types"
import {
  useAdminCategories,
  useCreateCategory,
  useCreateSubcategory,
  useDeleteCategory,
  useDeleteSubcategory,
  useSubcategories,
  useUpdateCategory,
  useUpdateSubcategory,
} from "@/features/admin/use-admin"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"

export default function AdminCategories() {
  const { isGu, t, localizeText } = useAppLanguage()
  const [activeTab, setActiveTab] = useState<"categories" | "subcategories">(
    "categories"
  )
  const categoriesQuery = useAdminCategories()
  const subcategoriesQuery = useSubcategories()

  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const createSubcategory = useCreateSubcategory()
  const updateSubcategory = useUpdateSubcategory()
  const deleteSubcategory = useDeleteSubcategory()

  // Category dialog state
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<AdminCategory | null>(null)
  const [catName, setCatName] = useState("")
  const [catNameGu, setCatNameGu] = useState("")
  const [catSlug, setCatSlug] = useState("")
  const [catDesc, setCatDesc] = useState("")
  const [catDescGu, setCatDescGu] = useState("")
  const [catActive, setCatActive] = useState(true)
  const [catFile, setCatFile] = useState<File | null>(null)
  const [catRemoveImage, setCatRemoveImage] = useState(false)
  const [catToDelete, setCatToDelete] = useState<AdminCategory | null>(null)

  // Subcategory dialog state
  const [subDialogOpen, setSubDialogOpen] = useState(false)
  const [editingSub, setEditingSub] = useState<SubcategoryOption | null>(null)
  const [subName, setSubName] = useState("")
  const [subNameGu, setSubNameGu] = useState("")
  const [subSlug, setSubSlug] = useState("")
  const [subParentId, setSubParentId] = useState("")
  const [subDesc, setSubDesc] = useState("")
  const [subDescGu, setSubDescGu] = useState("")
  const [subActive, setSubActive] = useState(true)
  const [subToDelete, setSubToDelete] = useState<SubcategoryOption | null>(null)

  const categories = categoriesQuery.data ?? []
  const subcategories = subcategoriesQuery.data ?? []

  const catFilePreview = useMemo(
    () => (catFile ? URL.createObjectURL(catFile) : null),
    [catFile]
  )

  useEffect(() => {
    if (!catFilePreview) return
    return () => URL.revokeObjectURL(catFilePreview)
  }, [catFilePreview])

  const getCategoryId = (
    categoryRef: SubcategoryOption["Category_id"] | string | undefined
  ) => (typeof categoryRef === "string" ? categoryRef : (categoryRef?._id ?? ""))

  const openCatDialog = (cat?: AdminCategory) => {
    setEditingCat(cat ?? null)
    setCatName(cat?.Name ?? "")
    setCatNameGu(cat?.Name_gu ?? "")
    setCatSlug(cat?.Slug ?? "")
    setCatDesc(cat?.Description ?? "")
    setCatDescGu(cat?.Description_gu ?? "")
    setCatActive(cat?.isActive ?? true)
    setCatFile(null)
    setCatRemoveImage(false)
    setCatDialogOpen(true)
  }

  const openSubDialog = (sub?: SubcategoryOption) => {
    setEditingSub(sub ?? null)
    setSubName(sub?.Name ?? "")
    setSubNameGu(sub?.Name_gu ?? "")
    setSubSlug(sub?.Slug ?? "")
    setSubParentId(
      getCategoryId(sub?.Category_id) || categories[0]?._id || ""
    )
    setSubDesc(sub?.Description ?? "")
    setSubDescGu(sub?.Description_gu ?? "")
    setSubActive(sub?.isActive ?? true)
    setSubDialogOpen(true)
  }

  const handleSaveCategory = (e: FormEvent) => {
    e.preventDefault()
    if (catName.trim().length < 2) {
      toast.error(
        isGu
          ? "કેટેગરીનું નામ ઓછામાં ઓછું ૨ અક્ષરોનું હોવું જોઈએ."
          : "Category name must be at least 2 characters."
      )
      return
    }

    const formData = new FormData()
    formData.append("Name", catName.trim())
    formData.append("Name_gu", catNameGu.trim())
    if (catSlug.trim()) formData.append("Slug", catSlug.trim())
    formData.append("Description", catDesc.trim())
    formData.append("Description_gu", catDescGu.trim())
    formData.append("isActive", String(catActive))
    if (catFile) {
      formData.append("Image", catFile)
    } else if (catRemoveImage && editingCat?.Image?.url) {
      formData.append("removeImage", "true")
    }

    if (editingCat) {
      updateCategory.mutate(
        { id: editingCat._id, data: formData },
        {
          onSuccess: () => {
            toast.success(isGu ? "કેટેગરી અપડેટ થઈ" : "Category updated")
            setCatDialogOpen(false)
          },
          onError: (err) =>
            toast.error(
              getErrorMessage(
                err,
                isGu
                  ? "કેટેગરી અપડેટ થઈ શકી નહીં."
                  : "Could not update category."
              )
            ),
        }
      )
    } else {
      createCategory.mutate(formData, {
        onSuccess: () => {
          toast.success(isGu ? "કેટેગરી ઉમેરાઈ" : "Category created")
          setCatDialogOpen(false)
        },
        onError: (err) =>
          toast.error(
            getErrorMessage(
              err,
              isGu ? "કેટેગરી બની શકી નહીં." : "Could not create category."
            )
          ),
      })
    }
  }

  const handleSaveSubcategory = (e: FormEvent) => {
    e.preventDefault()
    if (subName.trim().length < 2) {
      toast.error(
        isGu
          ? "સબકેટેગરીનું નામ ઓછામાં ઓછું ૨ અક્ષરોનું હોવું જોઈએ."
          : "Subcategory name must be at least 2 characters."
      )
      return
    }
    if (!subParentId) {
      toast.error(
        isGu
          ? "કૃપા કરીને મુખ્ય કેટેગરી પસંદ કરો."
          : "Please select a parent category."
      )
      return
    }

    if (editingSub) {
      updateSubcategory.mutate(
        {
          id: editingSub._id,
          data: {
            Name: subName.trim(),
            Name_gu: subNameGu.trim() || null,
            ...(subSlug.trim() ? { Slug: subSlug.trim() } : {}),
            Category_id: subParentId,
            Description: subDesc.trim() || null,
            Description_gu: subDescGu.trim() || null,
            isActive: subActive,
          },
        },
        {
          onSuccess: () => {
            toast.success(isGu ? "સબકેટેગરી અપડેટ થઈ" : "Subcategory updated")
            setSubDialogOpen(false)
          },
          onError: (err) =>
            toast.error(
              getErrorMessage(
                err,
                isGu
                  ? "સબકેટેગરી અપડેટ થઈ શકી નહીં."
                  : "Could not update subcategory."
              )
            ),
        }
      )
    } else {
      createSubcategory.mutate(
        {
          Name: subName.trim(),
          Name_gu: subNameGu.trim() || undefined,
          Slug: subSlug.trim() || undefined,
          Category_id: subParentId,
          Description: subDesc.trim() || undefined,
          Description_gu: subDescGu.trim() || undefined,
          isActive: subActive,
        },
        {
          onSuccess: () => {
            toast.success(isGu ? "સબકેટેગરી ઉમેરાઈ" : "Subcategory created")
            setSubDialogOpen(false)
          },
          onError: (err) =>
            toast.error(
              getErrorMessage(
                err,
                isGu
                  ? "સબકેટેગરી બની શકી નહીં."
                  : "Could not create subcategory."
              )
            ),
        }
      )
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={LayersIcon}
        title={t("admin.categories.title")}
        subtitle={t("admin.categories.subtitle")}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) =>
          setActiveTab(value as "categories" | "subcategories")
        }
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="bg-white p-1">
            <TabsTrigger value="categories">
              {t("admin.categories.categoriesTab")} ({categories.length})
            </TabsTrigger>
            <TabsTrigger value="subcategories">
              {t("admin.categories.subcategoriesTab")} ({subcategories.length})
            </TabsTrigger>
          </TabsList>

          {activeTab === "categories" ? (
            <Button
              type="button"
              onClick={() => openCatDialog()}
              className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {t("admin.categories.addCategory")}
            </Button>
          ) : (
            <Button
              type="button"
              disabled={categories.length === 0}
              onClick={() => openSubDialog()}
              className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {t("admin.categories.addSubcategory")}
            </Button>
          )}
        </div>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.productForm.category")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.categories.subcategoriesTab")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {isGu ? "દૃશ્યમાન" : "Visible"}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("admin.orders.actionsCol")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categoriesQuery.isPending && (
                    <TableRowsSkeleton rows={4} columns={4} hasMedia />
                  )}

                  {!categoriesQuery.isPending && categories.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-10 text-center text-sm text-[#3A3229]/60"
                      >
                        {isGu
                          ? "કોઈ કેટેગરી મળી નથી. ઉપરથી તમારી પ્રથમ કેટેગરી ઉમેરો."
                          : "No categories found. Add your first category above."}
                      </TableCell>
                    </TableRow>
                  )}

                  {categories.map((cat) => {
                    const catDisplayName = localizeText(cat.Name, cat.Name_gu)
                    const catDisplayDesc = localizeText(
                      cat.Description,
                      cat.Description_gu
                    )
                    return (
                      <TableRow key={cat._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {cat.Image?.url ? (
                              <img
                                src={cat.Image.url}
                                alt={catDisplayName}
                                className="h-10 w-10 rounded-md border object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#EAF7DD] font-heading text-sm font-bold text-[#163B22]">
                                {catDisplayName.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-heading font-semibold text-[#163B22]">
                                {catDisplayName}
                              </p>
                              {catDisplayDesc && (
                                <p className="line-clamp-1 text-xs text-[#3A3229]/60">
                                  {catDisplayDesc}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {t("admin.categories.subCount", {
                              count: cat.subcategoryCount ?? 0,
                            })}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={cat.isActive}
                            onCheckedChange={(checked) =>
                              updateCategory.mutate(
                                { id: cat._id, data: { isActive: checked } },
                                {
                                  onSuccess: () =>
                                    toast.success(
                                      isGu
                                        ? `${catDisplayName} ${checked ? "સક્રિય થયું" : "છુપાવ્યું"}`
                                        : `${catDisplayName} ${checked ? "activated" : "hidden"}`
                                    ),
                                  onError: (err) =>
                                    toast.error(
                                      getErrorMessage(
                                        err,
                                        isGu
                                          ? "અપડેટ નિષ્ફળ ગયું"
                                          : "Update failed"
                                      )
                                    ),
                                }
                              )
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openCatDialog(cat)}
                            >
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              {t("common.edit")}
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              onClick={() => setCatToDelete(cat)}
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subcategories Tab */}
        <TabsContent value="subcategories" className="space-y-4">
          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.productForm.subcategory")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.categories.parentCategory")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.nav.products")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {isGu ? "દૃશ્યમાન" : "Visible"}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("admin.orders.actionsCol")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subcategoriesQuery.isPending && (
                    <TableRowsSkeleton rows={4} columns={5} />
                  )}

                  {!subcategoriesQuery.isPending &&
                    subcategories.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="py-10 text-center text-sm text-[#3A3229]/60"
                        >
                          {isGu
                            ? "કોઈ સબકેટેગરી મળી નથી."
                            : "No subcategories found."}
                        </TableCell>
                      </TableRow>
                    )}

                  {subcategories.map((sub) => {
                    const subDisplayName = localizeText(sub.Name, sub.Name_gu)
                    const subDisplayDesc = localizeText(
                      sub.Description,
                      sub.Description_gu
                    )
                    const parentDisplayName =
                      sub.Category_id && typeof sub.Category_id === "object"
                        ? localizeText(
                            sub.Category_id.Name,
                            sub.Category_id.Name_gu
                          )
                        : isGu
                          ? "કોઈ નહીં"
                          : "None"
                    return (
                      <TableRow key={sub._id}>
                        <TableCell>
                          <div>
                            <p className="font-heading font-semibold text-[#163B22]">
                              {subDisplayName}
                            </p>
                            {subDisplayDesc && (
                              <p className="line-clamp-1 text-xs text-[#3A3229]/60">
                                {subDisplayDesc}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-[#EAF7DD] text-[#163B22]">
                            {parentDisplayName}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {t("admin.categories.productCount", {
                              count: sub.productCount ?? 0,
                            })}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={sub.isActive ?? true}
                            onCheckedChange={(checked) =>
                              updateSubcategory.mutate(
                                { id: sub._id, data: { isActive: checked } },
                                {
                                  onSuccess: () =>
                                    toast.success(
                                      isGu
                                        ? `${subDisplayName} ${checked ? "સક્રિય થયું" : "છુપાવ્યું"}`
                                        : `${subDisplayName} ${checked ? "activated" : "hidden"}`
                                    ),
                                  onError: (err) =>
                                    toast.error(
                                      getErrorMessage(
                                        err,
                                        isGu
                                          ? "અપડેટ નિષ્ફળ ગયું"
                                          : "Update failed"
                                      )
                                    ),
                                }
                              )
                            }
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openSubDialog(sub)}
                            >
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              {t("common.edit")}
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              onClick={() => setSubToDelete(sub)}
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Category Dialog */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editingCat
                ? `${t("admin.categories.editCategory")}: ${localizeText(editingCat.Name, editingCat.Name_gu)}`
                : t("admin.categories.addCategory")}
            </DialogTitle>
            <DialogDescription>
              {isGu
                ? "દુકાનના ફિલ્ટર્સમાં દેખાતો મુખ્ય પ્રોડક્ટ સમૂહ."
                : "Main product group shown in shop filters."}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingCat?._id ?? "new-cat"}
            onSubmit={handleSaveCategory}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="cat-name">
                  {t("admin.categories.nameEn")} *
                </Label>
                <Input
                  id="cat-name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Seeds"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cat-name-gu">
                  {t("admin.categories.nameGu")}
                </Label>
                <Input
                  id="cat-name-gu"
                  value={catNameGu}
                  onChange={(e) => setCatNameGu(e.target.value)}
                  placeholder="દા.ત. બિયારણ"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="cat-slug">
                {isGu ? "URL સ્લગ (વૈકલ્પિક)" : "URL Slug (optional)"}
              </Label>
              <Input
                id="cat-slug"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder={isGu ? "દા.ત. seed (ખાલી રાખો તો આપમેળે બનશે)" : "e.g. seed (auto-generated if blank)"}
                className="mt-1 font-mono text-xs"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="cat-desc">
                  {t("admin.categories.descEn")}
                </Label>
                <Textarea
                  id="cat-desc"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Describe this category in English..."
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cat-desc-gu">
                  {t("admin.categories.descGu")}
                </Label>
                <Textarea
                  id="cat-desc-gu"
                  value={catDescGu}
                  onChange={(e) => setCatDescGu(e.target.value)}
                  rows={2}
                  placeholder="ગુજરાતી વર્ણન..."
                  className="mt-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cat-img">
                {isGu
                  ? "કેટેગરી ફોટો (વૈકલ્પિક)"
                  : "Category Photo (optional)"}
              </Label>

              {(catFilePreview ||
                (!catRemoveImage && editingCat?.Image?.url)) && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#276132]/15 bg-[#F6FAF5] p-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={catFilePreview ?? editingCat?.Image?.url}
                      alt={catName || "Category preview"}
                      className="h-14 w-14 shrink-0 rounded-md border bg-white object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#163B22]">
                        {catFile
                          ? catFile.name
                          : isGu
                            ? "હાલનો કેટેગરી ફોટો"
                            : "Current category photo"}
                      </p>
                      <p className="text-[11px] text-[#3A3229]/65">
                        {catFile
                          ? isGu
                            ? "નવો પસંદ કરેલો ફોટો"
                            : "New photo selected"
                          : isGu
                            ? "બદલવા માટે નીચેથી નવો ફોટો પસંદ કરો"
                            : "Choose a new file below to replace"}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (catFile) {
                        setCatFile(null)
                      } else {
                        setCatRemoveImage(true)
                      }
                    }}
                    className="shrink-0 gap-1 border-[#C1440E]/30 text-xs text-[#C1440E] hover:bg-[#C1440E]/10"
                  >
                    <ImageOff className="h-3.5 w-3.5" />
                    {isGu ? "દૂર કરો" : "Remove"}
                  </Button>
                </div>
              )}

              <Input
                id="cat-img"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null
                  setCatFile(file)
                  if (file) setCatRemoveImage(false)
                }}
                className="mt-1 text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="cat-active"
                checked={catActive}
                onCheckedChange={setCatActive}
              />
              <Label htmlFor="cat-active">
                {t("admin.productForm.isActive")}
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCatDialogOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={createCategory.isPending || updateCategory.isPending}
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editingCat
                  ? t("common.save")
                  : t("admin.categories.addCategory")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Subcategory Dialog */}
      <Dialog open={subDialogOpen} onOpenChange={setSubDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editingSub
                ? `${t("admin.categories.editSubcategory")}: ${localizeText(editingSub.Name, editingSub.Name_gu)}`
                : t("admin.categories.addSubcategory")}
            </DialogTitle>
            <DialogDescription>
              {isGu
                ? "કેટેગરીની અંદરનો પેટા-સમૂહ (દા.ત. અનાજમાં ચોખા)."
                : "Sub-group inside a category (for example: Rice inside Grain)."}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingSub?._id ?? "new-sub"}
            onSubmit={handleSaveSubcategory}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="sub-parent">
                {t("admin.categories.parentCategory")} *
              </Label>
              <Select
                key={`${editingSub?._id ?? "new-sub"}-${subParentId}`}
                value={subParentId}
                onValueChange={(val) => setSubParentId(val ?? "")}
              >
                <SelectTrigger id="sub-parent" className="mt-1 w-full">
                  <SelectValue
                    placeholder={t("admin.categories.selectCategory")}
                  >
                    {(() => {
                      const found = categories.find(
                        (c) => c._id === subParentId
                      )
                      if (found) return localizeText(found.Name, found.Name_gu)
                      if (
                        editingSub?.Category_id &&
                        typeof editingSub.Category_id === "object" &&
                        editingSub.Category_id._id === subParentId
                      ) {
                        return localizeText(
                          editingSub.Category_id.Name,
                          editingSub.Category_id.Name_gu
                        )
                      }
                      return undefined
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {localizeText(c.Name, c.Name_gu)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="sub-name">
                  {t("admin.categories.nameEn")} *
                </Label>
                <Input
                  id="sub-name"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. Groundnut Seeds"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="sub-name-gu">
                  {t("admin.categories.nameGu")}
                </Label>
                <Input
                  id="sub-name-gu"
                  value={subNameGu}
                  onChange={(e) => setSubNameGu(e.target.value)}
                  placeholder="દા.ત. મગફળી બિયારણ"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="sub-slug">
                {isGu ? "URL સ્લગ (વૈકલ્પિક)" : "URL Slug (optional)"}
              </Label>
              <Input
                id="sub-slug"
                value={subSlug}
                onChange={(e) => setSubSlug(e.target.value)}
                placeholder={isGu ? "દા.ત. groundnut-seeds (ખાલી રાખો તો આપમેળે બનશે)" : "e.g. groundnut-seeds (auto-generated if blank)"}
                className="mt-1 font-mono text-xs"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="sub-desc">
                  {t("admin.categories.descEn")}
                </Label>
                <Textarea
                  id="sub-desc"
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                  placeholder="Describe this subcategory in English..."
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="sub-desc-gu">
                  {t("admin.categories.descGu")}
                </Label>
                <Textarea
                  id="sub-desc-gu"
                  value={subDescGu}
                  onChange={(e) => setSubDescGu(e.target.value)}
                  rows={2}
                  placeholder="ગુજરાતી વર્ણન..."
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="sub-active"
                checked={subActive}
                onCheckedChange={setSubActive}
              />
              <Label htmlFor="sub-active">
                {t("admin.productForm.isActive")}
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubDialogOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={
                  createSubcategory.isPending || updateSubcategory.isPending
                }
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editingSub
                  ? t("common.save")
                  : t("admin.categories.addSubcategory")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Category Alert */}
      <AlertDialog
        open={Boolean(catToDelete)}
        onOpenChange={(open) => {
          if (!open) setCatToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isGu
                ? `${catToDelete ? localizeText(catToDelete.Name, catToDelete.Name_gu) : ""} કાઢી નાખવું છે?`
                : `Delete ${catToDelete?.Name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu
                ? "જે કેટેગરીમાં સબકેટેગરી હોય તેને કાઢી શકાતી નથી. પહેલા સબકેટેગરી દૂર કરો અથવા ફક્ત દૃશ્યતા બંધ કરો."
                : "Categories with subcategories cannot be deleted. Remove or move its subcategories first, or simply turn off visibility."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (catToDelete) {
                  deleteCategory.mutate(catToDelete._id, {
                    onSuccess: () =>
                      toast.success(
                        isGu ? "કેટેગરી કાઢી નાખી" : "Category deleted"
                      ),
                    onError: (err) =>
                      toast.error(
                        getErrorMessage(
                          err,
                          isGu
                            ? "કેટેગરી કાઢી શકાઈ નહીં."
                            : "Could not delete category."
                        )
                      ),
                  })
                  setCatToDelete(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Subcategory Alert */}
      <AlertDialog
        open={Boolean(subToDelete)}
        onOpenChange={(open) => {
          if (!open) setSubToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isGu
                ? `${subToDelete ? localizeText(subToDelete.Name, subToDelete.Name_gu) : ""} કાઢી નાખવું છે?`
                : `Delete ${subToDelete?.Name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu
                ? "જે સબકેટેગરીમાં પ્રોડક્ટ્સ હશે તે કાઢી શકાતી નથી."
                : "Subcategories that still have products cannot be deleted."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (subToDelete) {
                  deleteSubcategory.mutate(subToDelete._id, {
                    onSuccess: () =>
                      toast.success(
                        isGu ? "સબકેટેગરી કાઢી નાખી" : "Subcategory deleted"
                      ),
                    onError: (err) =>
                      toast.error(
                        getErrorMessage(
                          err,
                          isGu
                            ? "સબકેટેગરી કાઢી શકાઈ નહીં."
                            : "Could not delete subcategory."
                        )
                      ),
                  })
                  setSubToDelete(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
