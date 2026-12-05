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
  Sparkles,
} from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import { useCart, type CartItem } from "@/context/cart-context"
import { createIdempotencyKey } from "@/features/orders/order.api"
import type { PaymentMethod } from "@/features/orders/order.types"
import { useCreateOrder } from "@/features/orders/use-orders"
import { getErrorMessage } from "@/lib/errors"

const FREE_DELIVERY_THRESHOLD = 999
const DELIVERY_FEE = 49

export default function Checkout() {
  const navigate = useNavigate()
  const { cartItems: cart, cartTotal, clearCart } = useCart()
  const createOrder = useCreateOrder()

  // One key for this checkout page. A double click or a retry of the same
  // request can never create two orders.
  const idempotencyKey = useRef(createIdempotencyKey())

  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [pincode, setPincode] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD")
  const [error, setError] = useState("")

  const subtotal = cartTotal
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

  const total = subtotal + deliveryFee
  const isSubmitting = createOrder.isPending

  const handlePlaceOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    if (isSubmitting) return

    if (cart.length === 0) {
      setError("Your cart is empty. Please add products first.")
      return
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.")
      return
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit PIN code.")
      return
    }

    createOrder.mutate(
      {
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
            state: state.trim(),
            pincode: pincode.trim(),
          },
          paymentMethod,
        },
      },
      {
        onSuccess: (order) => {
          clearCart()
          navigate(`/order-confirmation/${order.id}`, { replace: true })
        },
        onError: (mutationError) => {
          setError(
            getErrorMessage(
              mutationError,
              "We could not place your order. Please try again."
            )
          )
        },
      }
    )
  }

  if (cart.length === 0) {
    return (
      <PageContent>
        <div className="min-h-screen bg-[#F3F7F2] px-3 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-[#276132]/25 bg-white px-4 py-10 text-center shadow-[0_15px_50px_rgba(22,59,34,0.08)] sm:px-10 sm:py-16">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF3E4] ring-8 ring-[#276132]/5 sm:h-20 sm:w-20">
              <ShoppingBag className="h-7 w-7 text-[#B5651D] sm:h-9 sm:w-9" />
            </div>

            <h1 className="font-['Fraunces'] text-2xl font-bold text-[#163B22] sm:text-3xl">
              Your Cart is Empty
            </h1>

            <p className="mx-auto mt-3 max-w-md font-['Inter'] text-xs leading-6 text-[#3A3229]/60 sm:text-sm">
              Add your favourite agricultural products before proceeding to
              checkout.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D9A404] px-6 py-3 font-['Inter'] text-sm font-semibold text-[#163B22] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#276132] hover:text-white hover:shadow-lg"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </PageContent>
    )
  }

  return (
    <PageContent>
      <div className="min-h-screen bg-[#F3F7F2] px-2 py-7 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          {/* HEADER */}
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
            <span className="mb-3 inline-block font-['Inter'] text-[10px] font-semibold tracking-[0.25em] text-[#B5651D] uppercase sm:text-xs">
              Complete Your Purchase
            </span>

            <h1 className="mb-4 font-['Fraunces'] text-2xl font-semibold text-[#163B22] sm:text-4xl">
              Checkout
            </h1>

            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            </div>

            <p className="font-['Inter'] text-xs leading-relaxed text-[#3A3229]/80 sm:text-base">
              Provide your delivery details and review your selected
              agricultural products before placing your order.
            </p>
          </div>

          {/* DELIVERY MESSAGE */}
          <div className="mb-6 rounded border border-[#276132]/10 bg-white p-3 shadow-sm sm:p-5">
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
                  <p className="font-['Inter'] text-xs font-semibold text-[#163B22] sm:text-sm">
                    {deliveryFee === 0
                      ? "Congratulations! Free Delivery Unlocked"
                      : `Add ₹${(FREE_DELIVERY_THRESHOLD - subtotal).toLocaleString("en-IN")} more for Free Delivery`}
                  </p>

                  <p className="font-['Inter'] text-[11px] text-[#3A3229]/60 sm:text-xs">
                    {deliveryFee === 0
                      ? "Your order qualifies for free delivery."
                      : "Orders of ₹999 or more qualify for free delivery."}
                  </p>
                </div>
              </div>

              <span className="font-['Inter'] text-[11px] font-semibold text-[#276132] sm:text-xs">
                {deliveryFee === 0 ? "FREE DELIVERY" : "DELIVERY OFFER"}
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
            />
          </div>

          <form
            onSubmit={handlePlaceOrder}
            className="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_370px] lg:items-start"
          >
            {/* LEFT SIDE */}
            <div className="space-y-6">
              {/* CUSTOMER DETAILS */}
              <section className="overflow-hidden rounded border border-[#276132]/10 bg-white shadow-[0_15px_50px_rgba(22,59,34,0.08)]">
                <div className="flex flex-col items-start gap-2 border-b border-[#194023]/10 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 sm:h-11 sm:w-11">
                    <MapPin className="h-5 w-5 text-[#276132]" />
                  </div>

                  <div>
                    <h2 className="font-['Fraunces'] text-lg font-bold text-[#163B22] sm:text-xl">
                      Delivery Address
                    </h2>
                    <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/50">
                      Enter the address where you want your order delivered.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 px-4 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7 sm:py-6">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fullName"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      Mobile Number *
                    </label>

                    <input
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
                      placeholder="10-digit mobile number"
                      className="w-full rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="address"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      House No. / Street / Area *
                    </label>

                    <textarea
                      id="address"
                      name="address"
                      required
                      maxLength={500}
                      autoComplete="street-address"
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your complete address"
                      className="w-full resize-y rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      City / Village *
                    </label>

                    <input
                      id="city"
                      name="city"
                      required
                      maxLength={100}
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter city or village"
                      className="w-full rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="state"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      State *
                    </label>

                    <input
                      id="state"
                      name="state"
                      required
                      maxLength={100}
                      autoComplete="address-level1"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Enter state"
                      className="w-full rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="pincode"
                      className="mb-2 block font-['Inter'] text-xs font-semibold text-[#163B22]"
                    >
                      PIN Code *
                    </label>

                    <input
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
                      placeholder="6-digit PIN code"
                      className="w-full rounded-lg border border-[#276132]/15 bg-[#F3F7F2]/50 px-3 py-2 font-['Inter'] text-sm text-[#163B22] transition outline-none focus:border-[#276132] focus:bg-white focus:ring-2 focus:ring-[#276132]/10 sm:px-4 sm:py-3"
                    />
                  </div>
                </div>
              </section>

              {/* PAYMENT METHOD */}
              <section className="overflow-hidden rounded border border-[#276132]/10 bg-white shadow-[0_15px_50px_rgba(22,59,34,0.08)]">
                <div className="flex flex-col items-start gap-2 border-b border-[#194023]/10 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 sm:h-11 sm:w-11">
                    <CreditCard className="h-5 w-5 text-[#276132]" />
                  </div>

                  <div>
                    <h2 className="font-['Fraunces'] text-lg font-bold text-[#163B22] sm:text-xl">
                      Payment Method
                    </h2>
                    <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/50">
                      Select your preferred payment option.
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-7">
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#276132]/20 bg-[#F3F7F2]/50 p-4 transition hover:border-[#276132]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="mt-1 accent-[#276132]"
                    />

                    <span>
                      <span className="block font-['Inter'] text-sm font-semibold text-[#163B22]">
                        Cash on Delivery (COD)
                      </span>
                      <span className="mt-1 block font-['Inter'] text-xs leading-relaxed text-[#3A3229]/60">
                        Pay when your order is delivered to your address.
                      </span>
                    </span>
                  </label>
                </div>
              </section>

              {/* TRUST MESSAGE */}
              <div className="flex flex-col items-start gap-2 rounded border border-[#276132]/10 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:gap-3 sm:p-4">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#276132] sm:h-6 sm:w-6" />
                <div>
                  <p className="font-['Inter'] text-xs font-semibold text-[#163B22] sm:text-sm">
                    Secure &amp; Trusted Checkout
                  </p>
                  <p className="mt-1 font-['Inter'] text-[11px] leading-relaxed text-[#3A3229]/60 sm:text-xs">
                    Please review your delivery details before placing your
                    order.
                  </p>
                </div>
              </div>

              {/* PLACE ORDER (mobile): the summary that holds the button is hidden below lg */}
              <div className="space-y-3 lg:hidden">
                <CheckoutError message={error} />
                <PlaceOrderButton isSubmitting={isSubmitting} />
              </div>
            </div>

            {/* RIGHT SIDE: ORDER SUMMARY */}
            <aside className="hidden lg:sticky lg:top-24 lg:block">
              <OrderSummaryDesktop
                cart={cart}
                itemCount={itemCount}
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                total={total}
                error={error}
                isSubmitting={isSubmitting}
              />
            </aside>
          </form>
        </div>
      </div>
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
  className?: string
}

function PlaceOrderButton({
  isSubmitting,
  className = "",
}: PlaceOrderButtonProps) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      aria-busy={isSubmitting}
      className={`flex w-full items-center justify-center gap-2 rounded-full bg-[#D9A404] px-5 py-4 font-['Inter'] text-sm font-bold text-[#163B22] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#276132] hover:text-white hover:shadow-xl focus:ring-2 focus:ring-[#D9A404] focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {isSubmitting ? "Placing Order..." : "Place Order"}
      {!isSubmitting && <ArrowRight className="h-4 w-4" />}
    </button>
  )
}

// MOBILE ORDER SUMMARY COMPONENT
type OrderSummaryProps = {
  cart: CartItem[]
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
}

function OrderSummaryMobile({
  cart,
  itemCount,
  subtotal,
  deliveryFee,
  total,
}: OrderSummaryProps) {
  return (
    <section className="overflow-hidden rounded border border-[#276132]/10 bg-white shadow-[0_15px_50px_rgba(22,59,34,0.08)]">
      <div className="border-b border-[#194023]/10 px-4 py-4 sm:px-7 sm:py-5">
        <p className="font-['Inter'] text-[10px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
          Order Summary
        </p>
        <h2 className="mt-2 font-['Fraunces'] text-xl font-bold text-[#163B22]">
          Your Order
        </h2>
        <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/50">
          {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
        </p>
      </div>
      <div className="px-4 py-5 sm:px-7 sm:py-6">
        {/* PRODUCTS */}
        <div className="space-y-4">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-[#276132]/10 bg-[#FAF3E4]">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-['Fraunces'] text-sm font-bold text-[#163B22]">
                  {item.name}
                </h3>
                <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/60">
                  Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 font-['Inter'] text-[11px] text-[#276132]">
                  Per {item.unit}
                </p>
              </div>
              <span className="shrink-0 font-['JetBrains_Mono'] text-xs font-bold text-[#163B22]">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
        <div className="my-5 border-t border-dashed border-[#276132]/20" />
        {/* PRICE DETAILS */}
        <div className="space-y-3 font-['Inter'] text-xs">
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span>Items</span>
            <span className="font-semibold text-[#163B22]">{itemCount}</span>
          </div>
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span>Subtotal</span>
            <span className="font-['JetBrains_Mono'] text-[#163B22]">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#3A3229]/70">
            <span className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#276132]" />
              Delivery
            </span>
            {deliveryFee === 0 ? (
              <span className="font-semibold text-[#276132]">FREE</span>
            ) : (
              <span className="font-['JetBrains_Mono'] text-[#163B22]">
                ₹{deliveryFee.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
        <div className="my-5 border-t border-dashed border-[#276132]/20" />
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-['Inter'] text-[11px] text-[#3A3229]/60">
              Total Amount
            </p>
            <p className="mt-1 font-['Fraunces'] text-base font-semibold text-[#163B22]">
              Payable
            </p>
          </div>
          <span className="font-['JetBrains_Mono'] text-xl font-bold text-[#B5651D]">
            ₹{total.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="flex items-center gap-2 rounded border border-[#276132]/10 bg-white px-2 py-2 shadow-sm">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
              <ShieldCheck className="h-4 w-4 text-[#276132]" />
            </div>
            <div>
              <p className="font-['Inter'] text-[11px] font-semibold text-[#163B22]">
                Secure
              </p>
              <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
                Safe checkout
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded border border-[#276132]/10 bg-white px-2 py-2 shadow-sm">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
              <Truck className="h-4 w-4 text-[#276132]" />
            </div>
            <div>
              <p className="font-['Inter'] text-[11px] font-semibold text-[#163B22]">
                Fast Delivery
              </p>
              <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
                Pan-India dispatch
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded border border-[#276132]/10 bg-white px-2 py-2 shadow-sm">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
              <Leaf className="h-4 w-4 text-[#276132]" />
            </div>
            <div>
              <p className="font-['Inter'] text-[11px] font-semibold text-[#163B22]">
                Trusted
              </p>
              <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
                Quality products
              </p>
            </div>
          </div>
        </div>
        <Link
          to="/cart"
          className="mt-4 inline-flex items-center gap-2 font-['Inter'] text-xs font-semibold text-[#276132] transition-colors hover:text-[#B5651D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
      </div>
    </section>
  )
}

// DESKTOP ORDER SUMMARY COMPONENT
type OrderSummaryDesktopProps = OrderSummaryProps & {
  error: string
  isSubmitting: boolean
}

function OrderSummaryDesktop({
  cart,
  itemCount,
  subtotal,
  deliveryFee,
  total,
  error,
  isSubmitting,
}: OrderSummaryDesktopProps) {
  return (
    <>
      <section className="overflow-hidden rounded border border-[#276132]/10 bg-white shadow-[0_15px_50px_rgba(22,59,34,0.08)]">
        <div className="border-b border-[#194023]/10 px-5 py-5 sm:px-7">
          <p className="font-['Inter'] text-[10px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
            Order Summary
          </p>
          <h2 className="mt-2 font-['Fraunces'] text-2xl font-bold text-[#163B22]">
            Your Order
          </h2>
          <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/50">
            {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
          </p>
        </div>
        <div className="px-5 py-6 sm:px-7">
          {/* PRODUCTS */}
          <div className="space-y-5">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-[#276132]/10 bg-[#FAF3E4]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-['Fraunces'] text-sm font-bold text-[#163B22]">
                    {item.name}
                  </h3>
                  <p className="mt-1 font-['Inter'] text-xs text-[#3A3229]/60">
                    Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 font-['Inter'] text-[11px] text-[#276132]">
                    Per {item.unit}
                  </p>
                </div>
                <span className="shrink-0 font-['JetBrains_Mono'] text-sm font-bold text-[#163B22]">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
          <div className="my-6 border-t border-dashed border-[#276132]/20" />
          {/* PRICE DETAILS */}
          <div className="space-y-4 font-['Inter'] text-sm">
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span>Items</span>
              <span className="font-semibold text-[#163B22]">{itemCount}</span>
            </div>
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span>Subtotal</span>
              <span className="font-['JetBrains_Mono'] text-[#163B22]">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#3A3229]/70">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#276132]" />
                Delivery
              </span>
              {deliveryFee === 0 ? (
                <span className="font-semibold text-[#276132]">FREE</span>
              ) : (
                <span className="font-['JetBrains_Mono'] text-[#163B22]">
                  ₹{deliveryFee.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
          <div className="my-6 border-t border-dashed border-[#276132]/20" />
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-['Inter'] text-xs text-[#3A3229]/60">
                Total Amount
              </p>
              <p className="mt-1 font-['Fraunces'] text-lg font-semibold text-[#163B22]">
                Payable
              </p>
            </div>
            <span className="font-['JetBrains_Mono'] text-2xl font-bold text-[#B5651D]">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
          <CheckoutError message={error} className="mt-5" />
          <PlaceOrderButton isSubmitting={isSubmitting} className="mt-7" />
          <div className="mt-5 flex items-center justify-center gap-2 text-center">
            <ShieldCheck className="h-4 w-4 text-[#276132]" />
            <span className="font-['Inter'] text-[11px] text-[#3A3229]/50">
              Secure &amp; trusted checkout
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
            <p className="font-['Inter'] text-xs font-semibold text-[#163B22]">
              Secure Checkout
            </p>
            <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
              Safe &amp; protected checkout
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded border border-[#276132]/10 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
            <Truck className="h-4 w-4 text-[#276132]" />
          </div>
          <div>
            <p className="font-['Inter'] text-xs font-semibold text-[#163B22]">
              Fast Delivery
            </p>
            <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
              Reliable pan-India dispatch
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded border border-[#276132]/10 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10">
            <Leaf className="h-4 w-4 text-[#276132]" />
          </div>
          <div>
            <p className="font-['Inter'] text-xs font-semibold text-[#163B22]">
              Trusted Products
            </p>
            <p className="font-['Inter'] text-[10px] text-[#3A3229]/50">
              Quality agricultural products
            </p>
          </div>
        </div>
      </div>
      {/* BACK TO CART */}
      <Link
        to="/cart"
        className="mt-5 inline-flex items-center gap-2 font-['Inter'] text-sm font-semibold text-[#276132] transition-colors hover:text-[#B5651D]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>
    </>
  )
}