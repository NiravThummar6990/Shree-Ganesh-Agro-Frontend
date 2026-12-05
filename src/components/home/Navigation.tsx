import { useState } from "react"
import type { FC, FormEvent, KeyboardEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { Menu, X, Search, ShoppingCart } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

import { useLogout } from "@/features/auth/useLogout"
import { useProductSearch } from "@/features/products/use-products"
import { useCart } from "@/context/cart-context"

const navItems = [
  { name: "Home", link: "/" },
  { name: "Products", link: "/products" },
  { name: "About Us", link: "/aboutus" },
  { name: "Contact", link: "/contact" },
]

interface NavigationProps {
  isLoggedIn?: boolean
  user?: {
    name?: string
    fullName?: string
    avatar?: string
    Role?: string
    Avatar?: {
      url?: string
      public_id?: string
    }
  }
}

const Navigation: FC<NavigationProps> = ({ isLoggedIn = false, user }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const logoutMutation = useLogout()

  // Get live cart count from CartContext
  const { cartCount } = useCart()

  const isActive = (link: string) => location.pathname === link

  const displayName = user?.name || user?.fullName || "User"
  const avatarUrl = user?.avatar || user?.Avatar?.url || undefined
  const userInitial = displayName.trim().charAt(0).toUpperCase() || "U"

  // Live product search (debounced, answered by the API)
  const { products: suggestions, isSearching } = useProductSearch(searchQuery)

  // Open the selected product details
  const handleProductSelect = (productSlug: string) => {
    setSearchQuery("")
    setSelectedIndex(0)
    setIsSuggestionsOpen(false)
    setIsSearchOpen(false)
    setIsMenuOpen(false)

    navigate(`/products/${productSlug}`)
  }

  // Search button opens the products page
  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setSearchQuery("")
    setSelectedIndex(0)
    setIsSuggestionsOpen(false)
    setIsSearchOpen(false)
    setIsMenuOpen(false)

    navigate("/products")
  }

  // Keyboard navigation for search suggestions
  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsSuggestionsOpen(false)
      return
    }

    if (!suggestions.length) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setIsSuggestionsOpen(true)

      setSelectedIndex((previous) =>
        previous >= suggestions.length - 1 ? 0 : previous + 1
      )
    }

    if (e.key === "ArrowUp") {
      e.preventDefault()
      setIsSuggestionsOpen(true)

      setSelectedIndex((previous) =>
        previous <= 0 ? suggestions.length - 1 : previous - 1
      )
    }

    if (e.key === "Enter" && isSuggestionsOpen) {
      e.preventDefault()

      const selectedProduct = suggestions[selectedIndex]

      if (selectedProduct) {
        handleProductSelect(selectedProduct.slug)
      }
    }
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setSelectedIndex(0)
    setIsSuggestionsOpen(value.trim().length > 0)
  }

  const closeMobileMenu = () => {
    setIsMenuOpen(false)
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        setIsMenuOpen(false)
        setIsSearchOpen(false)
        setIsSuggestionsOpen(false)
        setSearchQuery("")
      },
    })
  }

  // Search suggestions dropdown
  const renderSuggestions = () => (
    <Command shouldFilter={false} className="bg-white text-gray-900">
      <CommandList className="max-h-72">
        {suggestions.length === 0 ? (
          <CommandEmpty className="py-4 text-sm text-gray-500">
            {isSearching ? "Searching..." : "No matching products found."}
          </CommandEmpty>
        ) : (
          <CommandGroup heading="Products">
            {suggestions.map((product, index) => (
              <CommandItem
                key={product.id}
                value={product.id}
                onMouseEnter={() => setSelectedIndex(index)}
                onSelect={() => handleProductSelect(product.slug)}
                className={`cursor-pointer gap-3 p-3 ${
                  selectedIndex === index ? "bg-green-100 text-green-900" : ""
                }`}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-12 w-12 shrink-0 rounded-md border object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{product.name}</p>

                  <p className="text-xs text-gray-500">
                    {product.category} · {product.unit}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-semibold">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )

  return (
    <header className="relative flex items-center justify-between gap-2 px-2">
      {/* Logo */}
      <Link
        to="/"
        className="shrink-0"
        aria-label="Shree Ganesh Agro Home"
        onClick={closeMobileMenu}
      >
        <img
          src="/image/logo.webp"
          alt="Shree Ganesh Agro"
          className="h-9 w-auto sm:h-10 md:h-12"
        />
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden lg:block" aria-label="Main navigation">
        <ul className="flex items-center gap-5 text-[15px] font-medium text-white xl:gap-8">
          {navItems.map((item) => (
            <li key={item.link} className="flex items-center gap-3">
              {isActive(item.link) && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}

              <Link
                to={item.link}
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive(item.link)
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                {item.name}
              </Link>
            </li>
          ))}

          {isLoggedIn && (
            <li className="flex items-center gap-3">
              {isActive("/chat") && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}

              <Link
                to="/chat"
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive("/chat")
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                AI Assistant
              </Link>
            </li>
          )}

          {isLoggedIn && (
            <li className="flex items-center gap-3">
              {isActive("/orders") && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}

              <Link
                to="/orders"
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive("/orders")
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                My Orders
              </Link>
            </li>
          )}

          {isLoggedIn && user?.Role === "Admin" && (
            <li className="flex items-center gap-3">
              {location.pathname.startsWith("/admin") && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}

              <Link
                to="/admin"
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  location.pathname.startsWith("/admin")
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                Admin
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Desktop Search Bar */}
      <div className="relative hidden min-w-0 flex-1 lg:block lg:max-w-[280px] xl:max-w-[320px]">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-full border border-white/20 bg-white px-3 py-2 shadow-sm"
        >
          <Search className="h-4 w-4 shrink-0 text-gray-500" />

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onFocus={() => {
              if (searchQuery.trim()) setIsSuggestionsOpen(true)
            }}
            placeholder="Search products..."
            aria-label="Search products"
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
          />

          <button
            type="submit"
            aria-label="Search all products"
            className="shrink-0 text-[#194023] transition hover:text-green-700"
          >
            <Search className="h-5 w-5" />
          </button>
        </form>

        {isSuggestionsOpen && searchQuery.trim() && (
          <div className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border bg-white shadow-xl">
            {renderSuggestions()}
          </div>
        )}
      </div>

      {/* Right Side Controls */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
        {/* Mobile Search Toggle */}
        <button
          type="button"
          onClick={() => {
            setIsSearchOpen((previous) => !previous)
            setIsMenuOpen(false)
            setIsSuggestionsOpen(false)
          }}
          aria-label="Toggle search"
          aria-expanded={isSearchOpen}
          className="rounded-full p-2 text-white transition hover:bg-white/10 lg:hidden"
        >
          <Search className="h-5 w-5" />
        </button>

        {/* Cart with live item count */}
        <Link
          to="/cart"
          aria-label={`Shopping cart with ${cartCount} items`}
          title={`Cart (${cartCount})`}
          className="relative rounded-full p-2 text-white transition hover:bg-green-300/20"
        >
          <ShoppingCart className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />

          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </Link>

        {/* Desktop Avatar or Login/Register */}
        {isLoggedIn ? (
          <Link
            to="/profile"
            aria-label="My Profile"
            title="My Profile"
            className="hidden rounded-full transition hover:bg-white/10 lg:block"
          >
            <Avatar className="h-8 w-8 ring-2 ring-white/30 xl:h-9 xl:w-9">
              <AvatarImage src={avatarUrl} alt={displayName} />

              <AvatarFallback className="bg-[#EAF7DD] text-sm font-bold text-[#103C1F]">
                {userInitial}
              </AvatarFallback>
            </Avatar>
          </Link>
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/login"
              className="rounded-full border border-white/50 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-full bg-[#EAF7DD] px-4 py-2 text-sm font-semibold text-[#103C1F] transition hover:bg-white xl:px-5"
            >
              Register
            </Link>
          </div>
        )}

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => {
            setIsMenuOpen((previous) => !previous)
            setIsSearchOpen(false)
            setIsSuggestionsOpen(false)
          }}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          className="rounded-full p-2 text-white transition hover:bg-white/10 lg:hidden"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Search Bar */}
      {isSearchOpen && (
        <div className="absolute top-full right-0 left-0 z-50 mt-2 rounded-xl border border-white/10 bg-[#194023] p-3 shadow-xl lg:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2"
          >
            <Search className="h-4 w-4 shrink-0 text-white/70" />

            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => {
                if (searchQuery.trim()) setIsSuggestionsOpen(true)
              }}
              placeholder="Search products..."
              aria-label="Search products"
              autoComplete="off"
              className="w-full bg-transparent px-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />

            <button
              type="submit"
              className="rounded-full bg-[#EAF7DD] px-3 py-1 text-sm font-semibold text-[#103C1F]"
            >
              Search
            </button>
          </form>

          {isSuggestionsOpen && searchQuery.trim() && (
            <div className="mt-2 overflow-hidden rounded-lg bg-white shadow-lg">
              {renderSuggestions()}
            </div>
          )}
        </div>
      )}

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-full right-0 left-0 z-40 mt-3 rounded-md border border-white/10 bg-[#194023] p-5 shadow-xl lg:hidden">
          {isLoggedIn && (
            <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
              <Link
                to="/profile"
                onClick={closeMobileMenu}
                aria-label="Open profile"
              >
                <Avatar className="h-11 w-11 ring-2 ring-white/30">
                  <AvatarImage src={avatarUrl} alt={displayName} />

                  <AvatarFallback className="bg-[#EAF7DD] font-bold text-[#103C1F]">
                    {userInitial}
                  </AvatarFallback>
                </Avatar>
              </Link>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {displayName}
                </p>

                <Link
                  to="/profile"
                  onClick={closeMobileMenu}
                  className="text-xs text-white/70 hover:text-white"
                >
                  View Profile
                </Link>
              </div>
            </div>
          )}

          {/* Mobile Navigation Links */}
          <ul className="flex flex-col gap-4 text-[15px] font-medium text-white">
            {navItems.map((item) => (
              <li key={item.link} className="flex items-center gap-3">
                {isActive(item.link) && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}

                <Link
                  to={item.link}
                  onClick={closeMobileMenu}
                  className={`transition-colors hover:text-[#D6F2C2] ${
                    isActive(item.link)
                      ? "font-semibold text-white"
                      : "text-white/80"
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            ))}

            {isLoggedIn && (
              <li className="flex items-center gap-3">
                {isActive("/chat") && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}

                <Link
                  to="/chat"
                  onClick={closeMobileMenu}
                  className={`transition-colors hover:text-[#D6F2C2] ${
                    isActive("/chat")
                      ? "font-semibold text-white"
                      : "text-white/80"
                  }`}
                >
                  AI Assistant
                </Link>
              </li>
            )}

            {isLoggedIn && (
              <li className="flex items-center gap-3">
                {isActive("/orders") && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}

                <Link
                  to="/orders"
                  onClick={closeMobileMenu}
                  className={`transition-colors hover:text-[#D6F2C2] ${
                    isActive("/orders")
                      ? "font-semibold text-white"
                      : "text-white/80"
                  }`}
                >
                  My Orders
                </Link>
              </li>
            )}

            {isLoggedIn && user?.Role === "Admin" && (
              <li className="flex items-center gap-3">
                {location.pathname.startsWith("/admin") && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}

                <Link
                  to="/admin"
                  onClick={closeMobileMenu}
                  className={`transition-colors hover:text-[#D6F2C2] ${
                    location.pathname.startsWith("/admin")
                      ? "font-semibold text-white"
                      : "text-white/80"
                  }`}
                >
                  Admin
                </Link>
              </li>
            )}
          </ul>

          {/* Mobile Authentication */}
          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="mt-6 w-full rounded-full border border-red-300/40 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-300/10 disabled:opacity-50"
            >
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </button>
          ) : (
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="w-full rounded-full bg-[#EAF7DD] py-3 text-center text-sm font-semibold text-[#103C1F] transition hover:bg-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMobileMenu}
                className="w-full rounded-full border border-white/40 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navigation