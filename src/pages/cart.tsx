import { useState } from "react"
import { Link } from "react-router-dom"
import {
  Trash2,
  ShieldCheck,
  Truck,
  Leaf,
  ShoppingBag,
  ArrowRight,
  Minus,
  Plus,
  Sparkles,
  Eye,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import ProductQuickViewDialog from "@/components/product-quick-view-dialog"
import { FadeIn } from "@/components/ui/motion-primitives"
import { useCart, type CartItem } from "@/context/cart-context"
import { useAppLanguage } from "@/i18n"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const FREE_DELIVERY_THRESHOLD = 999
const DELIVERY_FEE = 49

export default function Cart() {
  const { cartItems: cart, updateQuantity, removeFromCart } = useCart()
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()
  const [previewItem, setPreviewItem] = useState<CartItem | null>(null)

  const handleQuantityChange = (id: string, qty: number) => {
    updateQuantity(id, qty)
  }

  const handleRemove = (id: string) => {
    removeFromCart(id)
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

  const total = subtotal + deliveryFee

  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)

  const deliveryProgress = Math.min(
    100,
    (subtotal / FREE_DELIVERY_THRESHOLD) * 100
  )

  return (
    <PageContent>
      <div className="min-h-screen bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          {/* HEADER */}
          <FadeIn>
            <PageHeader
              eyebrow={t("nav.cart")}
              eyebrowIcon={<ShoppingBag className="h-3.5 w-3.5" aria-hidden />}
              title={t("cart.title")}
              subtitle={t("cart.subtitle")}
              className="mb-8"
            />
          </FadeIn>

          {/* EMPTY CART */}
          {cart.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-[#276132]/25 bg-white px-6 py-16 text-center shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:px-10">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#FAF3E4] ring-8 ring-[#276132]/5">
                <ShoppingBag className="h-9 w-9 text-[#B5651D]" />
              </div>

              <h2 className="font-heading text-2xl font-bold text-[#163B22]">
                {t("cart.emptyTitle")}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#3A3229]/60">
                {t("cart.emptySubtitle")}
              </p>

              <Link
                to="/products"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D9A404] px-7 py-3.5 text-sm font-semibold text-[#163B22] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#276132] hover:text-white hover:shadow-lg"
              >
                {t("cart.browseProducts")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* FREE DELIVERY MESSAGE */}
              <div className="mb-6 rounded-2xl border border-[#276132]/15 bg-white p-4 shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:p-5">
                {amountToFreeDelivery > 0 ? (
                  <>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
                          <Truck className="h-4 w-4 text-[#276132]" />
                        </div>

                        <p className="text-sm text-[#3A3229]">
                          {t("cart.freeDeliveryHint", {
                            amount: `₹${amountToFreeDelivery.toLocaleString("en-IN")}`,
                          })}
                        </p>
                      </div>

                      <span className="font-mono text-xs font-semibold text-[#276132]">
                        {Math.round(deliveryProgress)}%
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#FAF3E4]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${deliveryProgress}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="h-full rounded-full bg-[#276132]"
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#276132]/10">
                      <Sparkles className="h-4 w-4 text-[#276132]" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#163B22]">
                        {t("cart.freeDeliveryUnlocked")} 🎉
                      </p>

                      <p className="text-xs text-[#3A3229]/60">
                        {t("productDetails.deliveryPromise")}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* MAIN GRID */}
              <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
                {/* PRODUCTS */}
                <section className="min-w-0 overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)]">
                  {/* CARD HEADER */}
                  <div className="flex items-center justify-between border-b border-[#194023]/10 px-5 py-5 sm:px-7">
                    <div>
                      <h2 className="font-heading text-xl font-bold text-[#163B22]">
                        {t("cart.itemsLabel", { count: itemCount })}
                      </h2>
                    </div>

                    <span className="rounded-full bg-[#FAF3E4] px-3 py-1.5 text-xs font-semibold text-[#B5651D]">
                      {itemCount}
                    </span>
                  </div>

                  {/* PRODUCT LIST */}
                  <div className="px-4 sm:px-6">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => {
                        const itemName = localizeText(item.name, item.nameGu)
                        const itemUnit = localizeUnit(item.unit, item.unitGu)
                        return (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{
                              opacity: 0,
                              x: -24,
                              transition: { duration: 0.2 },
                            }}
                            className="group relative flex items-start gap-3 border-b border-[#194023]/10 py-4 last:border-b-0 sm:items-center sm:gap-5 sm:py-6"
                          >
                            {/* PRODUCT IMAGE */}
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              aria-label={`${t("products.viewDetails")}: ${itemName}`}
                              className="group/photo relative h-20 w-20 shrink-0 cursor-pointer rounded focus-visible:ring-2 focus-visible:ring-[#276132] focus-visible:outline-none sm:h-32 sm:w-32 md:h-36 md:w-36"
                            >
                              <div className="h-full w-full overflow-hidden rounded border border-[#276132]/15 bg-[#FAF3E4] transition group-hover/photo:border-[#276132]/50">
                                <img
                                  src={item.image}
                                  alt={itemName}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 group-hover/photo:scale-105"
                                />
                              </div>

                              <span className="absolute -top-2 -right-2 flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-white bg-[#276132] px-1.5 text-[11px] font-bold text-white shadow-md">
                                {item.quantity}
                              </span>

                              <span
                                className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#163B22] shadow-sm transition group-hover/photo:bg-[#D9A404]"
                                aria-hidden="true"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </span>
                            </button>

                            {/* PRODUCT DETAILS */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="mb-1 text-[9px] font-semibold tracking-[0.15em] text-[#B5651D] uppercase sm:text-[10px]">
                                    {localizeText(item.category, item.categoryGu)}
                                  </p>

                                  <h3 className="font-heading text-base leading-tight font-bold text-[#163B22] sm:text-xl">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewItem(item)}
                                      className="max-w-full cursor-pointer truncate text-left transition-colors hover:text-[#276132] hover:underline"
                                    >
                                      {itemName}
                                    </button>
                                  </h3>

                                  <p className="mt-1.5 font-mono text-[#276132]">
                                    ₹{item.price.toLocaleString("en-IN")}{" "}
                                    <span className="font-sans text-xs text-[#3A3229]/50">
                                      / {itemUnit}
                                    </span>
                                  </p>
                                </div>

                                {/* SHADCN DELETE CONFIRMATION */}
                                <AlertDialog>
                                  <AlertDialogTrigger
                                    type="button"
                                    aria-label={t("cart.remove")}
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C1440E]/10 text-[#3A3229]/40 transition-all duration-200 hover:border-[#C1440E]/20 hover:bg-[#C1440E]/10 hover:text-[#C1440E] sm:h-9 sm:w-9"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                  </AlertDialogTrigger>

                                  <AlertDialogContent className="border-[#276132]/20 bg-white sm:rounded-xl">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="font-heading text-xl text-[#163B22]">
                                        {t("cart.remove")}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription className="text-sm leading-relaxed text-[#3A3229]/75">
                                        {isGu
                                          ? `શું તમે "${itemName}" ને કાર્ટમાંથી દૂર કરવા માંગો છો?`
                                          : `Remove "${itemName}" from your cart?`}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>

                                    <AlertDialogFooter className="gap-2">
                                      <AlertDialogCancel className="border-[#276132]/30 hover:bg-[#EAF7DD] hover:text-[#163B22]">
                                        {t("common.cancel")}
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleRemove(item.id)}
                                        className="flex items-center bg-[#C1440E] text-white hover:bg-[#a53311]"
                                      >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        {t("cart.remove")}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>

                              {/* BOTTOM PRODUCT CONTROLS */}
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:mt-5">
                                {/* QUANTITY */}
                                <div>
                                  <p className="mb-1 text-[9px] font-semibold tracking-wider text-[#3A3229]/45 uppercase sm:mb-1.5 sm:text-[10px]">
                                    {t("common.quantity")}
                                  </p>

                                  <div className="flex h-9 items-center rounded-full border border-[#276132]/15 bg-[#FAF3E4]/60 p-1 sm:h-10">
                                    <button
                                      type="button"
                                      aria-label={`Decrease ${itemName}`}
                                      disabled={item.quantity <= 1}
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.id,
                                          item.quantity - 1
                                        )
                                      }
                                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#276132] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-30 sm:h-8 sm:w-8"
                                    >
                                      <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                    </button>

                                    <span className="min-w-8 text-center text-xs font-bold text-[#163B22] sm:min-w-9 sm:text-sm">
                                      {item.quantity}
                                    </span>

                                    <button
                                      type="button"
                                      aria-label={`Increase ${itemName}`}
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.id,
                                          item.quantity + 1
                                        )
                                      }
                                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#276132] shadow-sm transition-all hover:bg-[#276132] hover:text-white sm:h-8 sm:w-8"
                                    >
                                      <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* ITEM TOTAL */}
                                <div className="text-right">
                                  <p className="mb-1 text-[9px] font-semibold tracking-wider text-[#3A3229]/45 uppercase sm:mb-1.5 sm:text-[10px]">
                                    {t("common.total")}
                                  </p>

                                  <p className="font-mono text-base font-bold text-[#163B22] sm:text-lg">
                                    ₹
                                    {(
                                      item.price * item.quantity
                                    ).toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>

                  {/* CONTINUE SHOPPING */}
                  <div className="border-t border-[#194023]/10 bg-[#FAF3E4]/40 px-5 py-4 sm:px-7">
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#276132] transition-colors hover:text-[#B5651D]"
                    >
                      <ArrowRight className="h-4 w-4 rotate-180" />
                      {t("cart.continueShopping")}
                    </Link>
                  </div>
                </section>

                {/* ORDER SUMMARY */}
                <FadeIn delay={0.1} className="lg:sticky lg:top-24">
                  <div className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-[#163B22] shadow-[0_15px_40px_rgba(22,59,34,0.16)]">
                    <div className="border-b border-white/10 px-6 py-6 sm:px-7">
                      <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D9A404] uppercase">
                        {t("cart.orderSummary")}
                      </p>

                      <h2 className="mt-2 font-heading text-2xl font-bold text-white">
                        {t("cart.totalPayable")}
                      </h2>
                    </div>

                    <div className="px-6 py-6 sm:px-7">
                      <div className="space-y-4 text-sm">
                        <div className="flex items-center justify-between text-white/65">
                          <span>{t("cart.itemsLabel", { count: itemCount })}</span>
                          <span className="font-semibold text-white">
                            {itemCount}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-white/65">
                          <span>{t("cart.subtotal")}</span>
                          <span className="font-mono text-white">
                            ₹{subtotal.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-white/65">
                          <span>{t("cart.deliveryFee")}</span>

                          {deliveryFee === 0 ? (
                            <span className="font-semibold text-[#D9A404]">
                              {t("cart.free")}
                            </span>
                          ) : (
                            <span className="font-mono text-white">
                              ₹{deliveryFee.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="my-6 border-t border-dashed border-white/15" />

                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <p className="text-xs text-white/50">
                            {t("common.total")}
                          </p>

                          <p className="mt-1 font-heading text-lg font-semibold text-white">
                            {t("cart.totalPayable")}
                          </p>
                        </div>

                        <span className="font-mono text-2xl font-bold text-[#D9A404]">
                          ₹{total.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <Link
                        to="/checkout"
                        className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#D9A404] px-5 py-4 text-sm font-bold text-[#163B22] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl"
                      >
                        {t("cart.proceedToCheckout")}
                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      <div className="mt-5 flex items-center justify-center gap-2 text-center">
                        <ShieldCheck className="h-4 w-4 text-[#D9A404]" />
                        <span className="text-[11px] text-white/50">
                          {t("checkout.codDesc")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* BENEFITS */}
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                    <div className="flex items-center gap-3 rounded border border-[#276132]/10 bg-white px-4 py-3 shadow-sm">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
                        <ShieldCheck className="h-4 w-4 text-[#276132]" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("home.trustPriceTitle")}
                        </p>
                        <p className="text-[10px] text-[#3A3229]/50">
                          {t("home.trustPriceDesc")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded border border-[#276132]/10 bg-white px-4 py-3 shadow-sm">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
                        <Truck className="h-4 w-4 text-[#276132]" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("home.trustDeliveryTitle")}
                        </p>
                        <p className="text-[10px] text-[#3A3229]/50">
                          {t("home.trustDeliveryDesc")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded border border-[#276132]/10 bg-white px-4 py-3 shadow-sm">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
                        <Leaf className="h-4 w-4 text-[#276132]" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("home.trustQualityTitle")}
                        </p>
                        <p className="text-[10px] text-[#3A3229]/50">
                          {t("home.trustQualityDesc")}
                        </p>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              </div>
            </>
          )}
        </div>
      </div>

      <ProductQuickViewDialog
        product={previewItem}
        open={Boolean(previewItem)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewItem(null)
        }}
        quantityInCart={previewItem?.quantity}
      />
    </PageContent>
  )
}