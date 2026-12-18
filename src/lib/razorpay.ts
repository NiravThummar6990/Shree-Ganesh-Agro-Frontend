const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js"

export type RazorpaySuccessResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export type RazorpayFailureResponse = {
  error?: {
    description?: string
    reason?: string
  }
}

export type RazorpayCheckoutOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: {
    name?: string
    contact?: string
  }
  notes?: Record<string, string>
  theme?: {
    color?: string
  }
  handler: (response: RazorpaySuccessResponse) => void
  modal?: {
    ondismiss?: () => void
  }
}

type RazorpayInstance = {
  open: () => void
  on: (
    event: "payment.failed",
    callback: (response: RazorpayFailureResponse) => void
  ) => void
}

type RazorpayConstructor = new (
  options: RazorpayCheckoutOptions
) => RazorpayInstance

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor
  }
}

let scriptLoadPromise: Promise<boolean> | null = null

export const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof window === "undefined") return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  if (scriptLoadPromise) return scriptLoadPromise

  scriptLoadPromise = new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = RAZORPAY_SCRIPT_URL
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => {
      scriptLoadPromise = null
      resolve(false)
    }
    document.body.appendChild(script)
  })

  return scriptLoadPromise
}

export const createRazorpayCheckout = (
  options: RazorpayCheckoutOptions
): RazorpayInstance => {
  if (!window.Razorpay) {
    throw new Error("Razorpay checkout SDK is not loaded.")
  }
  return new window.Razorpay(options)
}
