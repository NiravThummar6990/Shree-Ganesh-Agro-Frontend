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
import { Textarea } from "@/components/ui/textarea"
import type { AdminOffer } from "@/features/admin/admin.types"
import {
  useAdminOffers,
  useAdminProducts,
  useCreateOffer,
  useDeleteOffer,
  useUpdateOffer,
} from "@/features/admin/use-admin"
import { getErrorMessage } from "@/lib/errors"
import { formatDate } from "@/lib/format"

const getOfferStatus = (offer: AdminOffer) => {
  if (!offer.isActive) {
    return { label: "Paused", cls: "bg-[#FAF3E4] text-[#8A6A00]" }
  }
  const now = Date.now()
  const start = new Date(offer.startDate).getTime()
  const end = new Date(offer.endDate).getTime()
  if (now < start) {
    return { label: "Scheduled", cls: "bg-[#D9A404]/20 text-[#8A6A00]" }
  }
  if (now > end) {
    return { label: "Expired", cls: "bg-[#C1440E]/15 text-[#C1440E]" }
  }
  return { label: "Live", cls: "bg-[#276132] text-white" }
}

type ProductOptionBadgeProps = {
  name: string
  imageUrl?: string
  price?: number | null
  compact?: boolean
}

const ProductOptionBadge = ({
  name,
  imageUrl,
  price,
  compact = false,
}: ProductOptionBadgeProps) => (
  <span className="flex min-w-0 items-center gap-2.5">
    {imageUrl ? (
      <img
        src={imageUrl}
        alt={name}
        className={`${
          compact ? "h-7 w-7" : "h-8 w-8"
        } shrink-0 rounded border border-[#276132]/15 object-cover`}
      />
    ) : (
      <span
        className={`${
          compact ? "h-7 w-7" : "h-8 w-8"
        } flex shrink-0 items-center justify-center rounded border border-[#276132]/15 bg-[#EAF7DD] text-[10px] font-bold text-[#163B22]`}
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    )}
    <span className="truncate font-medium text-[#163B22]">{name}</span>
    {price !== null && price !== undefined && (
      <span className="shrink-0 font-mono text-xs text-[#276132]">
        (₹{price})
      </span>
    )}
  </span>
)

export default function AdminOffers() {
  const offersQuery = useAdminOffers()
  const productsQuery = useAdminProducts({ limit: 50, sort: "name" })

  const createOffer = useCreateOffer()
  const updateOffer = useUpdateOffer()
  const deleteOffer = useDeleteOffer()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminOffer | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [discount, setDiscount] = useState("15")
  const [productId, setProductId] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [offerToDelete, setOfferToDelete] = useState<AdminOffer | null>(null)

  const offers = offersQuery.data ?? []
  const products = productsQuery.data?.data ?? []
  const selectedProduct = products.find((p) => p._id === productId)

  const openDialog = (offer?: AdminOffer) => {
    const today = new Date().toISOString().slice(0, 10)
    const nextMonth = new Date(Date.now() + 30 * 86400_000)
      .toISOString()
      .slice(0, 10)

    setEditing(offer ?? null)
    setTitle(offer?.Title ?? "")
    setDescription(offer?.Description ?? "")
    setDiscount(String(offer?.discountPercentage ?? 15))
    setProductId(offer?.Product_id?._id ?? products[0]?._id ?? "")
    setStartDate(offer ? offer.startDate.slice(0, 10) : today)
    setEndDate(offer ? offer.endDate.slice(0, 10) : nextMonth)
    setIsActive(offer?.isActive ?? true)
    setDialogOpen(true)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const payload = {
      Title: title.trim(),
      Description: description.trim(),
      discountPercentage: Number(discount),
      Product_id: productId,
      startDate,
      endDate,
      isActive,
    }

    if (editing) {
      updateOffer.mutate(
        { id: editing._id, data: payload },
        {
          onSuccess: () => {
            toast.success("Offer updated")
            setDialogOpen(false)
          },
          onError: (err) =>
            toast.error(getErrorMessage(err, "Could not update offer.")),
        }
      )
    } else {
      createOffer.mutate(payload, {
        onSuccess: () => {
          toast.success("Offer created and applied to product!")
          setDialogOpen(false)
        },
        onError: (err) =>
          toast.error(getErrorMessage(err, "Could not create offer.")),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            Offers &amp; Discounts
          </h1>
          <p className="text-sm text-[#3A3229]/70">
            Active offers automatically discount the product price and appear on
            the home page slider.
          </p>
        </div>

        <Button
          type="button"
          disabled={products.length === 0}
          onClick={() => openDialog()}
          className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Create Offer
        </Button>
      </div>

      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-[#F3F7F2]">
              <TableRow>
                <TableHead className="font-semibold text-[#163B22]">
                  Offer Title
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  Product
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  Discount
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  Dates
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  Status
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  Active
                </TableHead>
                <TableHead className="text-right font-semibold text-[#163B22]">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offersQuery.isPending && <TableRowsSkeleton rows={4} columns={7} />}

              {!offersQuery.isPending && offers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-sm text-[#3A3229]/60"
                  >
                    No offers created yet. Click &ldquo;Create Offer&rdquo; to
                    run a discount promotion.
                  </TableCell>
                </TableRow>
              )}

              {offers.map((offer) => {
                const status = getOfferStatus(offer)
                return (
                  <TableRow key={offer._id}>
                    <TableCell>
                      <p className="font-heading font-semibold text-[#163B22]">
                        {offer.Title}
                      </p>
                      <p className="line-clamp-1 text-xs text-[#3A3229]/60">
                        {offer.Description}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm text-[#163B22]">
                      {offer.Product_id?.Name ?? "Product removed"}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-[#C1440E] font-mono text-white">
                        {offer.discountPercentage}% OFF
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#3A3229]/75">
                      {formatDate(offer.startDate)} –{" "}
                      {formatDate(offer.endDate)}
                    </TableCell>
                    <TableCell>
                      <Badge className={status.cls}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={offer.isActive}
                        onCheckedChange={(checked) =>
                          updateOffer.mutate(
                            { id: offer._id, data: { isActive: checked } },
                            {
                              onSuccess: () =>
                                toast.success(
                                  `${offer.Title} ${checked ? "enabled" : "paused"}`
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
                          onClick={() => openDialog(offer)}
                        >
                          <Pencil className="mr-1 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setOfferToDelete(offer)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editing ? `Edit ${editing.Title}` : "Create New Offer"}
            </DialogTitle>
            <DialogDescription>
              Set a percentage discount on any active product.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="offer-title">Offer Title *</Label>
              <Input
                id="offer-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Kharif Season Seed Offer"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="offer-product">Product *</Label>
              <Select
                value={productId}
                onValueChange={(val) => setProductId(val ?? "")}
              >
                <SelectTrigger
                  id="offer-product"
                  className="mt-1 w-full data-[size=default]:h-12"
                >
                  <SelectValue placeholder="Choose a product">
                    {selectedProduct ? (
                      <ProductOptionBadge
                        name={selectedProduct.Name}
                        imageUrl={selectedProduct.Images?.[0]?.url}
                        price={selectedProduct.Price}
                        compact
                      />
                    ) : editing?.Product_id?._id === productId &&
                      editing.Product_id ? (
                      <ProductOptionBadge
                        name={editing.Product_id.Name}
                        price={editing.Product_id.Price}
                        compact
                      />
                    ) : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {products.map((p) => (
                    <SelectItem key={p._id} value={p._id} className="py-2">
                      <ProductOptionBadge
                        name={p.Name}
                        imageUrl={p.Images?.[0]?.url}
                        price={p.Price}
                      />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="offer-discount">Discount (%) *</Label>
                <Input
                  id="offer-discount"
                  type="number"
                  min={1}
                  max={95}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="offer-start">Start Date *</Label>
                <Input
                  id="offer-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="offer-end">End Date *</Label>
                <Input
                  id="offer-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="offer-desc">Description *</Label>
              <Textarea
                id="offer-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short message shown for this deal"
                rows={2}
                required
                className="mt-1"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="offer-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label htmlFor="offer-active">Offer is active</Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createOffer.isPending || updateOffer.isPending}
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editing ? "Save Changes" : "Create Offer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(offerToDelete)}
        onOpenChange={(open) => {
          if (!open) setOfferToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {offerToDelete?.Title}?</AlertDialogTitle>
            <AlertDialogDescription>
              The product will return to its regular price immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep offer</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (offerToDelete) {
                  deleteOffer.mutate(offerToDelete._id, {
                    onSuccess: () => toast.success("Offer deleted"),
                    onError: (err) =>
                      toast.error(getErrorMessage(err, "Could not delete offer.")),
                  })
                  setOfferToDelete(null)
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
