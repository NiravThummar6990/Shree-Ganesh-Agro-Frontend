import { useState, type FormEvent } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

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
import { getErrorMessage } from "@/lib/errors"

export default function AdminCategories() {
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
  const [catDesc, setCatDesc] = useState("")
  const [catActive, setCatActive] = useState(true)
  const [catFile, setCatFile] = useState<File | null>(null)
  const [catToDelete, setCatToDelete] = useState<AdminCategory | null>(null)

  // Subcategory dialog state
  const [subDialogOpen, setSubDialogOpen] = useState(false)
  const [editingSub, setEditingSub] = useState<SubcategoryOption | null>(null)
  const [subName, setSubName] = useState("")
  const [subParentId, setSubParentId] = useState("")
  const [subDesc, setSubDesc] = useState("")
  const [subActive, setSubActive] = useState(true)
  const [subToDelete, setSubToDelete] = useState<SubcategoryOption | null>(null)

  const categories = categoriesQuery.data ?? []
  const subcategories = subcategoriesQuery.data ?? []

  const openCatDialog = (cat?: AdminCategory) => {
    setEditingCat(cat ?? null)
    setCatName(cat?.Name ?? "")
    setCatDesc(cat?.Description ?? "")
    setCatActive(cat?.isActive ?? true)
    setCatFile(null)
    setCatDialogOpen(true)
  }

  const openSubDialog = (sub?: SubcategoryOption) => {
    setEditingSub(sub ?? null)
    setSubName(sub?.Name ?? "")
    setSubParentId(sub?.Category_id?._id ?? categories[0]?._id ?? "")
    setSubDesc(sub?.Description ?? "")
    setSubActive(sub?.isActive ?? true)
    setSubDialogOpen(true)
  }

  const handleSaveCategory = (e: FormEvent) => {
    e.preventDefault()
    if (catName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters.")
      return
    }

    const formData = new FormData()
    formData.append("Name", catName.trim())
    formData.append("Description", catDesc.trim())
    formData.append("isActive", String(catActive))
    if (catFile) formData.append("Image", catFile)

    if (editingCat) {
      updateCategory.mutate(
        { id: editingCat._id, data: formData },
        {
          onSuccess: () => {
            toast.success("Category updated")
            setCatDialogOpen(false)
          },
          onError: (err) =>
            toast.error(getErrorMessage(err, "Could not update category.")),
        }
      )
    } else {
      createCategory.mutate(formData, {
        onSuccess: () => {
          toast.success("Category created")
          setCatDialogOpen(false)
        },
        onError: (err) =>
          toast.error(getErrorMessage(err, "Could not create category.")),
      })
    }
  }

  const handleSaveSubcategory = (e: FormEvent) => {
    e.preventDefault()
    if (subName.trim().length < 2) {
      toast.error("Subcategory name must be at least 2 characters.")
      return
    }
    if (!subParentId) {
      toast.error("Please select a parent category.")
      return
    }

    const payload = {
      Name: subName.trim(),
      Category_id: subParentId,
      Description: subDesc.trim() || undefined,
      isActive: subActive,
    }

    if (editingSub) {
      updateSubcategory.mutate(
        {
          id: editingSub._id,
          data: { ...payload, Description: subDesc.trim() || null },
        },
        {
          onSuccess: () => {
            toast.success("Subcategory updated")
            setSubDialogOpen(false)
          },
          onError: (err) =>
            toast.error(getErrorMessage(err, "Could not update subcategory.")),
        }
      )
    } else {
      createSubcategory.mutate(payload, {
        onSuccess: () => {
          toast.success("Subcategory created")
          setSubDialogOpen(false)
        },
        onError: (err) =>
          toast.error(getErrorMessage(err, "Could not create subcategory.")),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
          Categories &amp; Subcategories
        </h1>
        <p className="text-sm text-[#3A3229]/70">
          Organize your products into easy-to-browse groups (like Grains, Seeds,
          Pulses, Fertilizers).
        </p>
      </div>

      <Tabs defaultValue="categories" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="bg-white p-1">
            <TabsTrigger value="categories">
              Categories ({categories.length})
            </TabsTrigger>
            <TabsTrigger value="subcategories">
              Subcategories ({subcategories.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => openCatDialog()}
              className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Category
            </Button>
          </div>

          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Category
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Subcategories
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Visible
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Actions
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
                        No categories found. Add your first category above.
                      </TableCell>
                    </TableRow>
                  )}

                  {categories.map((cat) => (
                    <TableRow key={cat._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {cat.Image?.url ? (
                            <img
                              src={cat.Image.url}
                              alt={cat.Name}
                              className="h-10 w-10 rounded-md border object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#EAF7DD] font-heading text-sm font-bold text-[#163B22]">
                              {cat.Name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-heading font-semibold text-[#163B22]">
                              {cat.Name}
                            </p>
                            {cat.Description && (
                              <p className="line-clamp-1 text-xs text-[#3A3229]/60">
                                {cat.Description}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {cat.subcategoryCount ?? 0} subcategories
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
                                    `${cat.Name} ${checked ? "activated" : "hidden"}`
                                  ),
                                onError: (err) =>
                                  toast.error(
                                    getErrorMessage(err, "Update failed")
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
                            Edit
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subcategories Tab */}
        <TabsContent value="subcategories" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              disabled={categories.length === 0}
              onClick={() => openSubDialog()}
              className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Subcategory
            </Button>
          </div>

          <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Subcategory
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Parent Category
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Products
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Visible
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Actions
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
                        No subcategories found.
                      </TableCell>
                    </TableRow>
                  )}

                  {subcategories.map((sub) => (
                    <TableRow key={sub._id}>
                      <TableCell className="font-heading font-semibold text-[#163B22]">
                        {sub.Name}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-[#EAF7DD] text-[#163B22]">
                          {sub.Category_id?.Name ?? "None"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {sub.productCount ?? 0} products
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
                                    `${sub.Name} ${checked ? "activated" : "hidden"}`
                                  ),
                                onError: (err) =>
                                  toast.error(
                                    getErrorMessage(err, "Update failed")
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
                            Edit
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Category Dialog */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editingCat ? `Edit ${editingCat.Name}` : "Add New Category"}
            </DialogTitle>
            <DialogDescription>
              Main product group shown in shop filters.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div>
              <Label htmlFor="cat-name">Category Name *</Label>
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
              <Label htmlFor="cat-desc">Description (optional)</Label>
              <Textarea
                id="cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                rows={3}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="cat-img">Category Photo (optional)</Label>
              <Input
                id="cat-img"
                type="file"
                accept="image/*"
                onChange={(e) => setCatFile(e.target.files?.[0] ?? null)}
                className="mt-1 text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="cat-active"
                checked={catActive}
                onCheckedChange={setCatActive}
              />
              <Label htmlFor="cat-active">Active (visible in store)</Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCatDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCategory.isPending || updateCategory.isPending}
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editingCat ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Subcategory Dialog */}
      <Dialog open={subDialogOpen} onOpenChange={setSubDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editingSub ? `Edit ${editingSub.Name}` : "Add New Subcategory"}
            </DialogTitle>
            <DialogDescription>
              Sub-group inside a category (for example: Rice inside Grain).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveSubcategory} className="space-y-4">
            <div>
              <Label htmlFor="sub-parent">Parent Category *</Label>
              <Select
                value={subParentId}
                onValueChange={(val) => setSubParentId(val ?? "")}
              >
                <SelectTrigger id="sub-parent" className="mt-1 w-full">
                  <SelectValue placeholder="Choose parent category">
                    {categories.find((c) => c._id === subParentId)?.Name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.Name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="sub-name">Subcategory Name *</Label>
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
              <Label htmlFor="sub-desc">Description (optional)</Label>
              <Textarea
                id="sub-desc"
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                rows={2}
                className="mt-1"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="sub-active"
                checked={subActive}
                onCheckedChange={setSubActive}
              />
              <Label htmlFor="sub-active">Active (visible in store)</Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  createSubcategory.isPending || updateSubcategory.isPending
                }
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editingSub ? "Save Changes" : "Create Subcategory"}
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
            <AlertDialogTitle>Delete {catToDelete?.Name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Categories with subcategories cannot be deleted. Remove or move
              its subcategories first, or simply turn off visibility.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (catToDelete) {
                  deleteCategory.mutate(catToDelete._id, {
                    onSuccess: () => toast.success("Category deleted"),
                    onError: (err) =>
                      toast.error(
                        getErrorMessage(err, "Could not delete category.")
                      ),
                  })
                  setCatToDelete(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              Delete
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
            <AlertDialogTitle>Delete {subToDelete?.Name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Subcategories that still have products cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (subToDelete) {
                  deleteSubcategory.mutate(subToDelete._id, {
                    onSuccess: () => toast.success("Subcategory deleted"),
                    onError: (err) =>
                      toast.error(
                        getErrorMessage(err, "Could not delete subcategory.")
                      ),
                  })
                  setSubToDelete(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
