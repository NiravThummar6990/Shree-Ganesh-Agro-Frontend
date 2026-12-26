import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"

import "./index.css"
import "./i18n"
import App from "./App.tsx"
import ScrollToTop from "@/components/scroll-to-top"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import QueryProvider from "@/providers/QueryProvider"
import { CartProvider } from "./context/CartContext.tsx"
import { ChatProvider } from "./context/ChatContext.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryProvider>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <BrowserRouter>
            <ScrollToTop />
            <CartProvider>
              <ChatProvider>
                <App />
                <Toaster richColors position="top-right" />
              </ChatProvider>
            </CartProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryProvider>
  </StrictMode>
)
