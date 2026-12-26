import { useEffect, useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

import { getCurrentUser } from "@/features/auth/auth.api"
import type { Product } from "@/features/products/product.types"
import i18n, { getAppLanguage, pickLocalizedText } from "@/i18n"

import {
  CartContext,
  GUEST_CART_STORAGE_KEY,
  type CartItem,
} from "./cart-context"

// v2: product ids are database string ids; carts are isolated per user id.
const LEGACY_STORAGE_KEY = "shree-ganesh-agro-cart-v2"
const STORAGE_KEY_PREFIX = "shree-ganesh-agro-cart-v2:"
const MAX_QUANTITY_PER_ITEM = 100

const getStorageKeyForUser = (userId?: string | null) =>
  userId ? `${STORAGE_KEY_PREFIX}${userId}` : GUEST_CART_STORAGE_KEY

function getSavedCart(storageKey: string): CartItem[] {
  try {
    const saved = localStorage.getItem(storageKey)

    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)

    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item): item is CartItem =>
        item !== null &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1
    )
  } catch {
    return []
  }
}

function mergeCartItems(base: CartItem[], incoming: CartItem[]): CartItem[] {
  if (incoming.length === 0) return base

  const merged = [...base]
  for (const item of incoming) {
    const existingIndex = merged.findIndex((entry) => entry.id === item.id)
    if (existingIndex === -1) {
      merged.push(item)
      continue
    }

    const existing = merged[existingIndex]
    const maxAllowed = Math.min(
      item.stock || existing.stock || MAX_QUANTITY_PER_ITEM,
      MAX_QUANTITY_PER_ITEM
    )
    merged[existingIndex] = {
      ...existing,
      quantity: Math.min(existing.quantity + item.quantity, maxAllowed),
    }
  }

  return merged
}

export function CartProvider({ children }: { children: ReactNode }) {
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60_000,
  })

  const currentUserId = userQuery.data?.user?._id ?? null
  const activeStorageKey = getStorageKeyForUser(currentUserId)

  const [prevStorageKey, setPrevStorageKey] = useState(activeStorageKey)
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    getSavedCart(activeStorageKey)
  )

  if (prevStorageKey !== activeStorageKey) {
    const switchingFromGuestToUser =
      prevStorageKey === GUEST_CART_STORAGE_KEY &&
      activeStorageKey !== GUEST_CART_STORAGE_KEY

    let nextItems = getSavedCart(activeStorageKey)

    if (switchingFromGuestToUser) {
      const guestItems = getSavedCart(GUEST_CART_STORAGE_KEY)
      if (guestItems.length > 0) {
        nextItems = mergeCartItems(nextItems, guestItems)
        localStorage.removeItem(GUEST_CART_STORAGE_KEY)
      }
    }

    setPrevStorageKey(activeStorageKey)
    setCartItems(nextItems)
  }

  useEffect(() => {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    if (prevStorageKey === activeStorageKey) {
      localStorage.setItem(activeStorageKey, JSON.stringify(cartItems))
    }
  }, [activeStorageKey, prevStorageKey, cartItems])

  const addToCart = (product: Product, quantityToAdd = 1) => {
    const lang = getAppLanguage()
    const displayName = pickLocalizedText(product.name, product.nameGu, lang)

    if (!product.inStock || product.stock <= 0) {
      toast.error(i18n.t("cart.outOfStockError", { name: displayName }))
      return
    }

    const safeAdd = Math.max(1, Math.floor(quantityToAdd))
    const existing = cartItems.find((item) => item.id === product.id)
    const maxAllowed = Math.min(product.stock, MAX_QUANTITY_PER_ITEM)
    const currentQty = existing?.quantity ?? 0

    if (currentQty >= maxAllowed) {
      toast.warning(i18n.t("cart.maxLimitReached", { count: maxAllowed }))
      return
    }

    const nextQty = Math.min(currentQty + safeAdd, maxAllowed)

    setCartItems((items) => {
      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...product, quantity: nextQty } : item
        )
      }

      return [...items, { ...product, quantity: nextQty }]
    })

    if (nextQty < currentQty + safeAdd) {
      toast.warning(i18n.t("cart.maxLimitReached", { count: nextQty }))
    } else {
      toast.success(i18n.t("products.addedToCart", { name: displayName }))
    }
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((items) => items.filter((item) => item.id !== productId))
      return
    }

    const target = cartItems.find((item) => item.id === productId)
    const maxAllowed = target?.stock
      ? Math.min(target.stock, MAX_QUANTITY_PER_ITEM)
      : MAX_QUANTITY_PER_ITEM

    if (quantity > maxAllowed) {
      toast.warning(i18n.t("cart.maxLimitReached", { count: maxAllowed }))
    }

    const clamped = Math.min(Math.floor(quantity), maxAllowed)

    setCartItems((items) =>
      items.map((item) =>
        item.id === productId ? { ...item, quantity: clamped } : item
      )
    )
  }

  const removeFromCart = (productId: string) => {
    const lang = getAppLanguage()
    const target = cartItems.find((item) => item.id === productId)
    setCartItems((items) => items.filter((item) => item.id !== productId))
    if (target) {
      const displayName = pickLocalizedText(target.name, target.nameGu, lang)
      toast.info(
        lang === "gu"
          ? `${displayName} કાર્ટમાંથી દૂર કર્યું`
          : `Removed ${displayName} from cart`
      )
    }
  }

  const clearCart = () => {
    localStorage.removeItem(activeStorageKey)
    setCartItems([])
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
