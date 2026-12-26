import { useState, type FormEvent } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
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
import RosetteDiscountIcon from "@/components/ui/rosette-discount-icon"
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
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDate, formatPrice } from "@/lib/format"

const getOfferStatus = (offer: AdminOffer, isGu: boolean) => {
  if (!offer.isActive) {
    return {
      label: isGu ? "અટકાવેલ" : "Paused",
      cls: "bg-[#FAF3E4] text-[#8A6A00]",
    }
  }
  const now = Date.now()
  const start = new Date(offer.startDate).getTime()
  const end = new Date(offer.endDate).getTime()
  if (now < start) {
    return {
      label: isGu ? "આગામી" : "Scheduled",
      cls: "bg-[#D9A404]/20 text-[#8A6A00]",
    }
  }
  if (now > end) {
    return {
      label: isGu ? "સમાપ્ત" : "Expired",
      cls: "bg-[#C1440E]/15 text-[#C1440E]",
    }
  }
  return {
    label: isGu ? "લાઇવ" : "Live",
    cls: "bg-[#276132] text-white",
  }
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
  const { isGu, t, localizeText, localizeUnit } = useAppLanguage()
  const offersQuery = useAdminOffers()
  const productsQuery = useAdminProducts({ limit: 50, sort: "name" })

  const createOffer = useCreateOffer()
  const updateOffer = useUpdateOffer()
  const deleteOffer = useDeleteOffer()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminOffer | null>(null)
  const [title, setTitle] = useState("")
  const [titleGu, setTitleGu] = useState("")
  const [description, setDescription] = useState("")
  const [descriptionGu, setDescriptionGu] = useState("")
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
    setTitleGu(offer?.Title_gu ?? "")
    setDescription(offer?.Description ?? "")
    setDescriptionGu(offer?.Description_gu ?? "")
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
      Title_gu: titleGu.trim() || (editing ? null : undefined),
      Description: description.trim(),
      Description_gu: descriptionGu.trim() || (editing ? null : undefined),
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
            toast.success(isGu ? "ઓફર અપડેટ થઈ" : "Offer updated")
            setDialogOpen(false)
          },
          onError: (err) =>
            toast.error(
              getErrorMessage(
                err,
                isGu ? "ઓફર અપડેટ થઈ શકી નહીં." : "Could not update offer."
              )
            ),
        }
      )
    } else {
      createOffer.mutate(
        {
          Title: payload.Title,
          Title_gu: titleGu.trim() || undefined,
          Description: payload.Description,
          Description_gu: descriptionGu.trim() || undefined,
          discountPercentage: payload.discountPercentage,
          Product_id: payload.Product_id,
          startDate: payload.startDate,
          endDate: payload.endDate,
          isActive: payload.isActive,
        },
        {
          onSuccess: () => {
            toast.success(
              isGu
                ? "ઓફર બની ગઈ અને પ્રોડક્ટ પર લાગુ થઈ!"
                : "Offer created and applied to product!"
            )
            setDialogOpen(false)
          },
          onError: (err) =>
            toast.error(
              getErrorMessage(
                err,
                isGu ? "ઓફર બની શકી નહીં." : "Could not create offer."
              )
            ),
        }
      )
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={RosetteDiscountIcon}
        title={t("admin.offers.title")}
        subtitle={t("admin.offers.subtitle")}
        actions={
          <Button
            type="button"
            disabled={products.length === 0}
            onClick={() => openDialog()}
            className="rounded-full bg-[#D9A404] px-5 font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t("admin.offers.addOffer")}
          </Button>
        }
      />

      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-[#F3F7F2]">
              <TableRow>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("admin.offers.titleEn")}
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("admin.products.productCol")}
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("admin.offers.discountPercent")}
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("admin.orders.dateCol")}
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("admin.orders.statusCol")}
                </TableHead>
                <TableHead className="font-semibold text-[#163B22]">
                  {t("common.active")}
                </TableHead>
                <TableHead className="text-right font-semibold text-[#163B22]">
                  {t("admin.orders.actionsCol")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offersQuery.isPending && (
                <TableRowsSkeleton rows={4} columns={7} hasMedia />
              )}

              {!offersQuery.isPending && offers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-sm text-[#3A3229]/60"
                  >
                    {isGu
                      ? 'હજી સુધી કોઈ ઓફર બનાવી નથી. ડિસ્કાઉન્ટ ચલાવવા માટે "ઓફર બનાવો" પર ક્લિક કરો.'
                      : 'No offers created yet. Click "Create Offer" to run a discount promotion.'}
                  </TableCell>
                </TableRow>
              )}

              {offers.map((offer) => {
                const status = getOfferStatus(offer, isGu)
                const offerTitle = localizeText(offer.Title, offer.Title_gu)
                const offerDesc = localizeText(
                  offer.Description,
                  offer.Description_gu
                )
                const offerProdName = offer.Product_id
                  ? localizeText(
                      offer.Product_id.Name,
                      offer.Product_id.Name_gu
                    )
                  : isGu
                    ? "પ્રોડક્ટ દૂર થયું"
                    : "Product removed"
                return (
                  <TableRow key={offer._id}>
                    <TableCell>
                      <p className="font-heading font-semibold text-[#163B22]">
                        {offerTitle}
                      </p>
                      <p className="line-clamp-1 text-xs text-[#3A3229]/60">
                        {offerDesc}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {offer.Product_id?.Images?.[0]?.url ? (
                          <img
                            src={offer.Product_id.Images[0].url}
                            alt={offerProdName}
                            loading="lazy"
                            className="h-10 w-10 shrink-0 rounded-md border border-[#276132]/15 bg-[#F3F7F2] object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#276132]/15 bg-[#EAF7DD] text-xs font-bold text-[#163B22]">
                            {offerProdName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#163B22]">
                            {offerProdName}
                          </p>
                          {offer.Product_id && (
                            <p className="font-mono text-xs text-[#276132]">
                              {formatPrice(offer.Product_id.Price)}
                              {offer.Product_id.Unit
                                ? ` · ${localizeUnit(
                                    offer.Product_id.Unit,
                                    offer.Product_id.Unit_gu
                                  )}`
                                : ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-[#C1440E] font-mono text-white">
                        {offer.discountPercentage}% {isGu ? "છૂટ" : "OFF"}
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
                                  isGu
                                    ? `${offerTitle} ${checked ? "ચાલુ થઈ" : "અટકાવાઈ"}`
                                    : `${offerTitle} ${checked ? "enabled" : "paused"}`
                                ),
                              onError: (err) =>
                                toast.error(
                                  getErrorMessage(
                                    err,
                                    isGu ? "અપડેટ નિષ્ફળ ગયું" : "Update failed"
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
                          onClick={() => openDialog(offer)}
                        >
                          <Pencil className="mr-1 h-3.5 w-3.5" />
                          {t("common.edit")}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {editing
                ? `${t("admin.offers.editOffer")}: ${localizeText(editing.Title, editing.Title_gu)}`
                : t("admin.offers.addOffer")}
            </DialogTitle>
            <DialogDescription>
              {isGu
                ? "કોઈપણ સક્રિય પ્રોડક્ટ પર ટકાવારી ડિસ્કાઉન્ટ સેટ કરો."
                : "Set a percentage discount on any active product."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="offer-title">
                  {t("admin.offers.titleEn")} *
                </Label>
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
                <Label htmlFor="offer-title-gu">
                  {t("admin.offers.titleGu")}
                </Label>
                <Input
                  id="offer-title-gu"
                  value={titleGu}
                  onChange={(e) => setTitleGu(e.target.value)}
                  placeholder="દા.ત. ખરીફ સીઝન બિયારણ ઓફર"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="offer-product">
                {t("admin.offers.selectProduct")} *
              </Label>
              <Select
                value={productId}
                onValueChange={(val) => setProductId(val ?? "")}
              >
                <SelectTrigger
                  id="offer-product"
                  className="mt-1 w-full data-[size=default]:h-12"
                >
                  <SelectValue placeholder={t("admin.offers.selectProduct")}>
                    {selectedProduct ? (
                      <ProductOptionBadge
                        name={localizeText(
                          selectedProduct.Name,
                          selectedProduct.Name_gu
                        )}
                        imageUrl={selectedProduct.Images?.[0]?.url}
                        price={selectedProduct.Price}
                        compact
                      />
                    ) : editing?.Product_id?._id === productId &&
                      editing.Product_id ? (
                      <ProductOptionBadge
                        name={localizeText(
                          editing.Product_id.Name,
                          editing.Product_id.Name_gu
                        )}
                        imageUrl={editing.Product_id.Images?.[0]?.url}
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
                        name={localizeText(p.Name, p.Name_gu)}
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
                <Label htmlFor="offer-discount">
                  {t("admin.offers.discountPercent")} *
                </Label>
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
                <Label htmlFor="offer-start">
                  {t("admin.offers.startDate")} *
                </Label>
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
                <Label htmlFor="offer-end">
                  {t("admin.offers.endDate")} *
                </Label>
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="offer-desc">
                  {t("admin.offers.descEn")} *
                </Label>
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
              <div>
                <Label htmlFor="offer-desc-gu">
                  {t("admin.offers.descGu")}
                </Label>
                <Textarea
                  id="offer-desc-gu"
                  value={descriptionGu}
                  onChange={(e) => setDescriptionGu(e.target.value)}
                  placeholder="આ ઓફર માટે ગુજરાતી સંદેશ"
                  rows={2}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="offer-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label htmlFor="offer-active">
                {t("admin.offers.activeStatus")}
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={createOffer.isPending || updateOffer.isPending}
                className="bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {editing ? t("common.save") : t("admin.offers.addOffer")}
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
            <AlertDialogTitle>
              {isGu
                ? `${offerToDelete ? localizeText(offerToDelete.Title, offerToDelete.Title_gu) : ""} કાઢી નાખવી છે?`
                : `Delete ${offerToDelete?.Title}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu
                ? "પ્રોડક્ટ તરત જ તેની નિયમિત કિંમત પર પાછું આવી જશે."
                : "The product will return to its regular price immediately."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {isGu ? "ઓફર રાખો" : "Keep offer"}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (offerToDelete) {
                  deleteOffer.mutate(offerToDelete._id, {
                    onSuccess: () =>
                      toast.success(isGu ? "ઓફર કાઢી નાખી" : "Offer deleted"),
                    onError: (err) =>
                      toast.error(
                        getErrorMessage(
                          err,
                          isGu
                            ? "ઓફર કાઢી શકાઈ નહીં."
                            : "Could not delete offer."
                        )
                      ),
                  })
                  setOfferToDelete(null)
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
