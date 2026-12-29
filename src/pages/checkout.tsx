import { useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Leaf,
  CreditCard,
  Eye,
  Sparkles,
} from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import ProductQuickViewDialog from "@/components/product-quick-view-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FadeIn } from "@/components/ui/motion-primitives"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { useCart, type CartItem } from "@/context/cart-context"
import {
  DELIVERY_STATE,
  getDistrictsByState,
  getTalukasByDistrict,
  localizeGujaratDistrict,
  localizeGujaratTaluka,
} from "@/data/india-locations"
import { createIdempotencyKey } from "@/features/orders/order.api"
import type { PaymentMethod } from "@/features/orders/order.types"
import {
  useCreateOrder,
  useFailOrderPayment,
  useVerifyOrderPayment,
} from "@/features/orders/use-orders"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import {
  createRazorpayCheckout,
  loadRazorpayScript,
} from "@/lib/razorpay"

const FREE_DELIVERY_THRESHOLD = 999
const DELIVERY_FEE = 49

export default function Checkout() {
  const navigate = useNavigate()
  const { cartItems: cart, cartTotal, clearCart } = useCart()
  const { t, isGu } = useAppLanguage()
  const createOrder = useCreateOrder()
  const verifyPayment = useVerifyOrderPayment()
  const failPayment = useFailOrderPayment()

  // One key for this checkout page. A double click or a retry of the same
  // request can never create two orders.
  const idempotencyKey = useRef(createIdempotencyKey())

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [taluka, setTaluka] = useState("")
  const [district, setDistrict] = useState("")
  const [state] = useState(DELIVERY_STATE)
  const [pincode, setPincode] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD")
  const [error, setError] = useState("")
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [previewItem, setPreviewItem] = useState<CartItem | null>(null)

  const availableDistricts = getDistrictsByState(state)
  const availableTalukas = getTalukasByDistrict(state, district)

  const subtotal = cartTotal
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

  const total = subtotal + deliveryFee
  const isSubmitting =
    createOrder.isPending || verifyPayment.isPending || isProcessingPayment

  const handlePlaceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    if (isSubmitting) return

    if (cart.length === 0) {
      setError(t("checkout.emptySubtitle"))
      return
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError(t("checkout.invalidPhone"))
      return
    }

    if (!state.trim()) {
      setError(t("checkout.selectState"))
      return
    }

    if (!district.trim()) {
      setError(t("checkout.selectDistrict"))
      return
    }

    if (!taluka.trim()) {
      setError(t("checkout.selectTaluka"))
      return
    }

    if (!/^3[6-9]\d{4}$/.test(pincode.trim())) {
      setError(t("checkout.invalidGujaratPincode"))
      return
    }

    if (paymentMethod === "ONLINE") {
      setIsProcessingPayment(true)
      const loaded = await loadRazorpayScript()
      if (!loaded) {
        setIsProcessingPayment(false)
        setError(t("checkout.paymentVerifyFailed"))
        return
      }
    }

    try {
      const response = await createOrder.mutateAsync({
        idempotencyKey: idempotencyKey.current,
        input: {
          items: cart.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine: address.trim(),
            city: city.trim(),
            taluka: taluka.trim(),
            district: district.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
          },
          paymentMethod,
        },
      })

      if (paymentMethod === "COD") {
        clearCart()
        toast.success(t("checkout.orderPlacedSuccess"))
        navigate(`/order-confirmation/${response.data.id}`, { replace: true })
        return
      }

      if (!response.razorpay) {
        setIsProcessingPayment(false)
        setError(t("checkout.paymentVerifyFailed"))
        return
      }

      let settled = false
      const localOrderId = response.data.id

      const razorpayInstance = createRazorpayCheckout({
        key: response.razorpay.keyId,
        amount: response.razorpay.amount,
        currency: response.razorpay.currency,
        name: t("brand.name"),
        description: `${t("orders.orderNumber", { number: response.data.orderNumber })}`,
        order_id: response.razorpay.orderId,
        prefill: {
          name: fullName.trim(),
          contact: phone.trim(),
        },
        notes: {
          orderNumber: response.data.orderNumber,
        },
        theme: {
          color: "#163B22",
        },
        handler: async (rpResponse) => {
          settled = true
          try {
            const verifiedOrder = await verifyPayment.mutateAsync({
              orderId: localOrderId,
              payload: {
                razorpayOrderId: rpResponse.razorpay_order_id,
                razorpayPaymentId: rpResponse.razorpay_payment_id,
                razorpaySignature: rpResponse.razorpay_signature,
              },
            })
            clearCart()
            toast.success(t("checkout.orderPlacedSuccess"))
            navigate(`/order-confirmation/${verifiedOrder.id}`, {
              replace: true,
            })
          } catch (verifyError) {
            setError(
              getErrorMessage(verifyError, t("checkout.paymentVerifyFailed"))
            )
          } finally {
            setIsProcessingPayment(false)
          }
        },
        modal: {
          ondismiss: () => {
            if (settled) return
            settled = true
            failPayment.mutate(localOrderId)
            idempotencyKey.current = createIdempotencyKey()
            setIsProcessingPayment(false)
            setError(t("checkout.paymentCancelled"))
          },
        },
      })

      razorpayInstance.on("payment.failed", (rpFailure) => {
        if (settled) return
        settled = true
        failPayment.mutate(localOrderId)
        idempotencyKey.current = createIdempotencyKey()
        setIsProcessingPayment(false)
        setError(
          rpFailure.error?.description || t("checkout.paymentVerifyFailed")
        )
      })

      razorpayInstance.open()
    } catch (mutationError) {
      setIsProcessingPayment(false)
      setError(getErrorMessage(mutationError, t("common.somethingWrong")))
    }
  }

  if (cart.length === 0) {
    return (
      <PageContent>
        <div className="min-h-screen bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-[#276132]/25 bg-white px-5 py-12 text-center shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:px-10 sm:py-16">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF3E4] ring-8 ring-[#276132]/5 sm:h-20 sm:w-20">
              <ShoppingBag className="h-7 w-7 text-[#B5651D] sm:h-9 sm:w-9" />
            </div>

            <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
              {t("checkout.emptyTitle")}
            </h1>

            <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#3A3229]/60 sm:text-sm">
              {t("checkout.emptySubtitle")}
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D9A404] px-6 py-3 text-sm font-semibold text-[#163B22] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#276132] hover:text-white hover:shadow-lg"
            >
              {t("checkout.browseProducts")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </PageContent>
    )
  }

  return (
    <PageContent>
      <div className="min-h-screen bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          {/* HEADER */}
          <FadeIn>
            <PageHeader
              eyebrow={t("checkout.title")}
              eyebrowIcon={<CreditCard className="h-3.5 w-3.5" aria-hidden />}
              title={t("checkout.title")}
              subtitle={t("checkout.subtitle")}
              className="mb-8"
            />
          </FadeIn>

          {/* DELIVERY MESSAGE */}
          <div className="mb-6 rounded-2xl border border-[#276132]/15 bg-white p-4 shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 sm:h-9 sm:w-9">
                  {deliveryFee === 0 ? (
                    <Sparkles className="h-4 w-4 text-[#276132]" />
                  ) : (
                    <Truck className="h-4 w-4 text-[#276132]" />
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#163B22] sm:text-sm">
                    {deliveryFee === 0
                      ? t("cart.freeDeliveryUnlocked")
                      : t("cart.freeDeliveryHint", {
                          amount: `₹${(FREE_DELIVERY_THRESHOLD - subtotal).toLocaleString("en-IN")}`,
                        })}
                  </p>

                  <p className="text-[11px] text-[#3A3229]/60 sm:text-xs">
                    {t("productDetails.deliveryPromise")}
                  </p>
                </div>
              </div>

              <span className="text-[11px] font-semibold text-[#276132] sm:text-xs">
                {deliveryFee === 0 ? t("common.freeDelivery") : t("common.deliveryFee")}
              </span>
            </div>
          </div>

          {/* Mobile right column summary above in mobile */}
          <div className="mb-6 block lg:hidden">
            <OrderSummaryMobile
              cart={cart}
              itemCount={itemCount}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              total={total}
              onSelectProduct={setPreviewItem}
            />
          </div>

          <form
            onSubmit={handlePlaceOrder}
            className="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_370px] lg:items-start"
          >
            {/* LEFT SIDE */}
            <FadeIn delay={0.05} className="space-y-6">
              {/* CUSTOMER DETAILS */}
              <section className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)]">
                <div className="flex flex-col items-start gap-2 border-b border-[#194023]/10 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 sm:h-11 sm:w-11">
                    <MapPin className="h-5 w-5 text-[#276132]" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#163B22] sm:text-xl">
                      {t("checkout.deliveryDetails")}
                    </h2>
                    <p className="mt-1 text-xs text-[#3A3229]/50">
                      {t("checkout.subtitle")}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 px-4 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7 sm:py-6">
                  <div className="sm:col-span-2">
                    <Label
                      htmlFor="fullName"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.fullName")} *
                    </Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t("checkout.fullNamePlaceholder")}
                      className="h-11 border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] focus-visible:bg-white"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="phone"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.phone")} *
                    </Label>

                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={10}
                      inputMode="numeric"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder={t("checkout.phonePlaceholder")}
                      className="h-11 border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] focus-visible:bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label
                      htmlFor="address"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.addressLine")} *
                    </Label>

                    <Textarea
                      id="address"
                      name="address"
                      required
                      maxLength={500}
                      autoComplete="street-address"
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t("checkout.addressLinePlaceholder")}
                      className="resize-y border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] focus-visible:bg-white"
                    />
                  </div>
                  <div className="rounded-lg border border-[#276132]/20 bg-[#EAF7DD]/65 px-3.5 py-2.5 text-xs font-medium text-[#163B22] sm:col-span-2">
                    {t("checkout.gujaratOnlyNotice")}
                  </div>

                  <div>
                    <Label
                      htmlFor="state"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.state")} *
                    </Label>

                    <div
                      id="state"
                      aria-readonly="true"
                      className="flex h-11 w-full items-center justify-between rounded-md border border-[#276132]/20 bg-[#EAF7DD]/50 px-3 text-sm font-semibold text-[#163B22]"
                    >
                      <span>{isGu ? "ગુજરાત (Gujarat)" : "Gujarat"}</span>
                      <span className="rounded bg-[#276132] px-2 py-0.5 text-[10px] font-bold text-white">
                        {isGu ? "ફક્ત ગુજરાત" : "Gujarat Only"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <Label
                      htmlFor="district"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.district")} *
                    </Label>

                    <Select
                      value={district}
                      onValueChange={(val) => {
                        setDistrict(val ?? "")
                        setTaluka("")
                      }}
                    >
                      <SelectTrigger
                        id="district"
                        className="w-full border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] data-[size=default]:h-11 focus-visible:bg-white"
                      >
                        <SelectValue placeholder={t("checkout.selectDistrict")}>
                          {district
                            ? localizeGujaratDistrict(district, isGu)
                            : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {availableDistricts.map((dist) => (
                          <SelectItem key={dist} value={dist}>
                            {localizeGujaratDistrict(dist, isGu)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="taluka"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.taluka")} *
                    </Label>

                    <Select
                      value={taluka}
                      disabled={!district}
                      onValueChange={(val) => setTaluka(val ?? "")}
                    >
                      <SelectTrigger
                        id="taluka"
                        className="w-full border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] data-[size=default]:h-11 focus-visible:bg-white"
                      >
                        <SelectValue
                          placeholder={
                            district
                              ? t("checkout.selectTaluka")
                              : t("checkout.selectDistrict")
                          }
                        >
                          {taluka
                            ? localizeGujaratTaluka(taluka, isGu)
                            : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {availableTalukas.map((tal) => (
                          <SelectItem key={tal} value={tal}>
                            {localizeGujaratTaluka(tal, isGu)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="city"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.cityVillage")} *
                    </Label>

                    <Input
                      id="city"
                      name="city"
                      required
                      maxLength={100}
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t("checkout.cityPlaceholder")}
                      className="h-11 border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] focus-visible:bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label
                      htmlFor="pincode"
                      className="mb-2 block text-xs font-semibold text-[#163B22]"
                    >
                      {t("checkout.pincode")} *
                    </Label>

                    <Input
                      id="pincode"
                      name="pincode"
                      required
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={pincode}
                      onChange={(e) =>
                        setPincode(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder={t("checkout.pincodePlaceholder")}
                      className="h-11 border-[#276132]/20 bg-[#F3F7F2]/50 text-[#163B22] focus-visible:bg-white"
                    />
                  </div>
                </div>
              </section>

              {/* PAYMENT METHOD */}
              <section className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)]">
                <div className="flex flex-col items-start gap-2 border-b border-[#194023]/10 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 sm:h-11 sm:w-11">
                    <CreditCard className="h-5 w-5 text-[#276132]" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#163B22] sm:text-xl">
                      {t("checkout.paymentMethod")}
                    </h2>
                    <p className="mt-1 text-xs text-[#3A3229]/50">
                      {t("checkout.subtitle")}
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-7">
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={(val) =>
                      setPaymentMethod(val as PaymentMethod)
                    }
                    className="space-y-3"
                  >
                    <label
                      htmlFor="payment-online"
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#276132]/20 bg-[#F3F7F2]/50 p-4 transition hover:border-[#276132]"
                    >
                      <RadioGroupItem
                        value="ONLINE"
                        id="payment-online"
                        className="mt-0.5"
                      />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#163B22]">
                          {t("checkout.onlineTitle")}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#3A3229]/65">
                          {t("checkout.onlineDesc")}
                        </span>
                      </span>
                    </label>

                    <label
                      htmlFor="payment-cod"
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#276132]/20 bg-[#F3F7F2]/50 p-4 transition hover:border-[#276132]"
                    >
                      <RadioGroupItem
                        value="COD"
                        id="payment-cod"
                        className="mt-0.5"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-[#163B22]">
                          {t("checkout.codTitle")}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#3A3229]/65">
                          {t("checkout.codDesc")}
                        </span>
                      </span>
                    </label>
                  </RadioGroup>
                </div>
              </section>

              {/* TRUST MESSAGE */}
              <div className="flex flex-col items-start gap-2 rounded-2xl border border-[#276132]/15 bg-white p-4 shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:flex-row sm:items-center sm:gap-3 sm:p-5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#276132] sm:h-6 sm:w-6" />
                <div>
                  <p className="text-xs font-semibold text-[#163B22] sm:text-sm">
                    {t("home.trustPriceTitle")}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#3A3229]/60 sm:text-xs">
                    {t("home.trustPriceDesc")}
                  </p>
                </div>
              </div>

              {/* PLACE ORDER (mobile): the summary that holds the button is hidden below lg */}
              <div className="space-y-3 lg:hidden">
                <CheckoutError message={error} />
                <PlaceOrderButton
                  isSubmitting={isSubmitting}
                  paymentMethod={paymentMethod}
                  total={total}
                />
              </div>
            </FadeIn>

            {/* RIGHT SIDE: ORDER SUMMARY */}
            <FadeIn delay={0.12} className="hidden lg:sticky lg:top-24 lg:block">
              <OrderSummaryDesktop
                cart={cart}
                itemCount={itemCount}
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                total={total}
                error={error}
                isSubmitting={isSubmitting}
                paymentMethod={paymentMethod}
                onSelectProduct={setPreviewItem}
              />
            </FadeIn>
          </form>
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

type CheckoutErrorProps = {
  message: string
  className?: string
}

function CheckoutError({ message, className = "" }: CheckoutErrorProps) {
  if (!message) return null

  return (
    <p
      role="alert"
      className={`rounded-lg border border-red-200 bg-red-50 p-3 font-['Inter'] text-sm text-red-700 ${className}`}
    >
      {message}
    </p>
  )
}

type PlaceOrderButtonProps = {
  isSubmitting: boolean
  paymentMethod: PaymentMethod
  total: number
  className?: string
}

function PlaceOrderButton({
  isSubmitting,
  paymentMethod,
  total,
  className = "",
}: PlaceOrderButtonProps) {
  const { t, isGu } = useAppLanguage()
  const idleLabel =
    paymentMethod === "ONLINE"
      ? `${t("checkout.payAndOrder")} (₹${total.toLocaleString("en-IN")})`
      : t("checkout.placeOrder")
  const busyLabel =
    paymentMethod === "ONLINE"
      ? isGu
        ? "પેમેન્ટ ચાલુ છે..."
        : "Processing Payment..."
      : t("checkout.processingOrder")

  return (
    <Button
      type="submit"
      disabled={isSubmitting}
      aria-busy={isSubmitting}
      className={`flex h-auto w-full items-center justify-center gap-2 rounded-full bg-[#D9A404] px-5 py-4 text-sm font-bold text-[#163B22] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#276132] hover:text-white hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {isSubmitting ? busyLabel : idleLabel}
      {!isSubmitting && <ArrowRight className="h-4 w-4" />}
    </Button>
  )
}

// MOBILE ORDER SUMMARY COMPONENT
type OrderSummaryProps = {
  cart: CartItem[]
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
  onSelectProduct: (item: CartItem) => void
}

function OrderSummaryMobile({
  cart,
  itemCount,
  subtotal,
  deliveryFee,
  total,
  onSelectProduct,
}: OrderSummaryProps) {
  const { t, localizeText, localizeUnit } = useAppLanguage()
  return (
    <section className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)]">
      <div className="border-b border-[#194023]/10 px-4 py-4 sm:px-7 sm:py-5">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
          {t("checkout.orderSummary")}
        </p>
        <h2 className="mt-2 font-heading text-xl font-bold text-[#163B22]">
          {t("cart.itemsLabel", { count: itemCount })}
        </h2>
      </div>
      <div className="px-4 py-5 sm:px-7 sm:py-6">
        {/* PRODUCTS */}
        <div className="space-y-3">
          {cart.map((item) => {
            const itemName = localizeText(item.name, item.nameGu)
            const itemUnit = localizeUnit(item.unit, item.unitGu)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                aria-label={`${t("products.viewDetails")}: ${itemName}`}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-[#F3F7F2] active:bg-[#EAF7DD]"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded border border-[#276132]/15 bg-[#FAF3E4]">
                  <img
                    src={item.image}
                    alt={itemName}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    className="absolute right-0.5 bottom-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/90 text-[#163B22] shadow-xs group-hover:bg-[#D9A404]"
                    aria-hidden="true"
                  >
                    <Eye className="h-2.5 w-2.5" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-heading text-sm font-bold text-[#163B22] group-hover:text-[#276132]">
                    {itemName}
                  </h3>
                  <p className="mt-1 text-xs text-[#3A3229]/60">
                    {t("common.qty")}: {item.quantity} × ₹
                    {item.price.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-[11px] text-[#276132]">
                    {itemUnit}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-[#163B22]">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </button>
            )
          })}
        </div>
        <div className="my-5 border-t border-dashed border-[#276132]/20" />
        {/* PRICE DETAILS */}
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span>{t("cart.itemsLabel", { count: itemCount })}</span>
            <span className="font-semibold text-[#163B22]">{itemCount}</span>
          </div>
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span>{t("cart.subtotal")}</span>
            <span className="font-mono text-[#163B22]">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#276132]" />
              {t("cart.deliveryFee")}
            </span>
            {deliveryFee === 0 ? (
              <span className="font-semibold text-[#276132]">
                {t("cart.free")}
              </span>
            ) : (
              <span className="font-mono text-[#163B22]">
                ₹{deliveryFee.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
        <div className="my-5 border-t border-dashed border-[#276132]/20" />
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#3A3229]/60">{t("common.total")}</p>
            <p className="mt-1 font-heading text-base font-semibold text-[#163B22]">
              {t("cart.totalPayable")}
            </p>
          </div>
          <span className="font-mono text-xl font-bold text-[#B5651D]">
            ₹{total.toLocaleString("en-IN")}
          </span>
        </div>
        <Link
          to="/cart"
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#276132] transition-colors hover:text-[#B5651D]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Link>
      </div>
    </section>
  )
}

// DESKTOP ORDER SUMMARY COMPONENT
type OrderSummaryDesktopProps = OrderSummaryProps & {
  error: string
  isSubmitting: boolean
  paymentMethod: PaymentMethod
}

function OrderSummaryDesktop({
  cart,
  itemCount,
  subtotal,
  deliveryFee,
  total,
  error,
  isSubmitting,
  paymentMethod,
  onSelectProduct,
}: OrderSummaryDesktopProps) {
  const { t, localizeText, localizeUnit } = useAppLanguage()
  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)]">
        <div className="border-b border-[#194023]/10 px-5 py-5 sm:px-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
            {t("checkout.orderSummary")}
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-[#163B22]">
            {t("cart.itemsLabel", { count: itemCount })}
          </h2>
        </div>
        <div className="px-5 py-6 sm:px-7">
          {/* PRODUCTS */}
          <div className="space-y-3">
            {cart.map((item) => {
              const itemName = localizeText(item.name, item.nameGu)
              const itemUnit = localizeUnit(item.unit, item.unitGu)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  aria-label={`${t("products.viewDetails")}: ${itemName}`}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-[#F3F7F2] active:bg-[#EAF7DD]"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-[#276132]/15 bg-[#FAF3E4]">
                    <img
                      src={item.image}
                      alt={itemName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className="absolute right-0.5 bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#163B22] shadow-xs group-hover:bg-[#D9A404]"
                      aria-hidden="true"
                    >
                      <Eye className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-heading text-sm font-bold text-[#163B22] group-hover:text-[#276132]">
                      {itemName}
                    </h3>
                    <p className="mt-1 text-xs text-[#3A3229]/60">
                      {t("common.qty")}: {item.quantity} × ₹
                      {item.price.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 text-[11px] text-[#276132]">
                      {itemUnit}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-[#163B22]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="my-6 border-t border-dashed border-[#276132]/20" />
          {/* PRICE DETAILS */}
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span>{t("cart.itemsLabel", { count: itemCount })}</span>
              <span className="font-semibold text-[#163B22]">{itemCount}</span>
            </div>
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span>{t("cart.subtotal")}</span>
              <span className="font-mono text-[#163B22]">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#276132]" />
                {t("cart.deliveryFee")}
              </span>
              {deliveryFee === 0 ? (
                <span className="font-semibold text-[#276132]">
                  {t("cart.free")}
                </span>
              ) : (
                <span className="font-mono text-[#163B22]">
                  ₹{deliveryFee.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
          <div className="my-6 border-t border-dashed border-[#276132]/20" />
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-[#3A3229]/60">{t("common.total")}</p>
              <p className="mt-1 font-heading text-lg font-semibold text-[#163B22]">
                {t("cart.totalPayable")}
              </p>
            </div>
            <span className="font-mono text-2xl font-bold text-[#B5651D]">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
          <CheckoutError message={error} className="mt-5" />
          <PlaceOrderButton
            isSubmitting={isSubmitting}
            paymentMethod={paymentMethod}
            total={total}
            className="mt-7"
          />
          <div className="mt-5 flex items-center justify-center gap-2 text-center">
            <ShieldCheck className="h-4 w-4 text-[#276132]" />
            <span className="text-[11px] text-[#3A3229]/50">
              {t("home.trustPriceTitle")}
            </span>
          </div>
        </div>
      </section>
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
      {/* BACK TO CART */}
      <Link
        to="/cart"
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#276132] transition-colors hover:text-[#B5651D]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("common.back")}
      </Link>
    </>
  )
}