import { createContext, useContext } from "react"

import type { Product } from "@/features/products/product.types"

export type CartItem = Product & {
  quantity: number
}

export type CartContextType = {
  cartItems: CartItem[]
  cartCount: number
  cartTotal: number
  addToCart: (product: Product) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextType | undefined>(undefined)

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used inside CartProvider")
  }

  return context
}