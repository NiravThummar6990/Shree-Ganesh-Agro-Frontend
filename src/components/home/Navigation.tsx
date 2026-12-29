import { useEffect, useRef, useState } from "react"
import type { FC, FormEvent, KeyboardEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  Bot,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  UserRound,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useCart } from "@/context/cart-context"
import { useLogout } from "@/features/auth/useLogout"
import { useProductSearch } from "@/features/products/use-products"
import { useAppLanguage } from "@/i18n"

const navItems = [
  { key: "nav.home", link: "/" },
  { key: "nav.products", link: "/products" },
  { key: "nav.aboutUs", link: "/aboutus" },
  { key: "nav.contact", link: "/contact" },
]

interface NavigationProps {
  isLoggedIn?: boolean
  user?: {
    name?: string
    fullName?: string
    Email?: string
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

  const headerRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const logoutMutation = useLogout()
  const { cartCount } = useCart()
  const { t, localizeText, localizeUnit } = useAppLanguage()

  const routeKey = `${location.pathname}${location.search}`
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey)
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey)
    setIsSearchOpen(false)
    setIsSuggestionsOpen(false)
    setIsMenuOpen(false)
  }

  useEffect(() => {
    if (!isSearchOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false)
        setIsSuggestionsOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [isSearchOpen])

  const isActive = (link: string) => location.pathname === link
  const isAdmin = isLoggedIn && user?.Role === "Admin"
  const visibleNavItems = isAdmin
    ? navItems.filter((item) => item.link === "/" || item.link === "/products")
    : navItems

  const displayName = user?.name || user?.fullName || "Customer"
  const avatarUrl = user?.avatar || user?.Avatar?.url || undefined
  const userInitial = displayName.trim().charAt(0).toUpperCase() || "U"

  const { products: suggestions, isSearching } = useProductSearch(searchQuery)

  const handleProductSelect = (productSlug: string) => {
    setSearchQuery("")
    setSelectedIndex(0)
    setIsSuggestionsOpen(false)
    setIsSearchOpen(false)
    setIsMenuOpen(false)
    navigate(`/products/${productSlug}`)
  }

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setSearchQuery("")
    setSelectedIndex(0)
    setIsSuggestionsOpen(false)
    setIsSearchOpen(false)
    setIsMenuOpen(false)

    navigate(
      trimmed
        ? `/products?search=${encodeURIComponent(trimmed)}`
        : "/products"
    )
  }

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsSuggestionsOpen(false)
      setIsSearchOpen(false)
      return
    }

    if (!suggestions.length) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setIsSuggestionsOpen(true)
      setSelectedIndex((prev) => (prev >= suggestions.length - 1 ? 0 : prev + 1))
    }

    if (e.key === "ArrowUp") {
      e.preventDefault()
      setIsSuggestionsOpen(true)
      setSelectedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1))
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

  const renderSuggestions = () => (
    <Command shouldFilter={false} className="bg-white text-[#163B22]">
      <CommandList className="max-h-72">
        {isSearching && suggestions.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm font-medium text-[#276132]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            <span>{t("products.searching")}</span>
          </div>
        ) : suggestions.length === 0 ? (
          <CommandEmpty className="py-4 text-sm text-[#3A3229]/60">
            {t("products.noProductsTitle")}
          </CommandEmpty>
        ) : (
          <CommandGroup
            heading={
              <div className="flex items-center justify-between">
                <span>{t("nav.products")}</span>
                {isSearching && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#276132]">
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                    {t("products.searching")}
                  </span>
                )}
              </div>
            }
          >
            {suggestions.map((product, index) => {
              const displayProductName = localizeText(product.name, product.nameGu)
              return (
                <CommandItem
                  key={product.id}
                  value={product.id}
                  onMouseEnter={() => setSelectedIndex(index)}
                  onSelect={() => handleProductSelect(product.slug)}
                  className={`cursor-pointer gap-3 p-3 ${
                    selectedIndex === index ? "bg-[#EAF7DD] text-[#163B22]" : ""
                  }`}
                >
                  <img
                    src={product.image}
                    alt={displayProductName}
                    className="h-12 w-12 shrink-0 rounded-md border border-[#276132]/15 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#163B22]">
                      {displayProductName}
                    </p>

                    <p className="truncate text-xs text-[#3A3229]/60">
                      {[
                        product.brand,
                        localizeText(product.category, product.categoryGu),
                        localizeUnit(product.unit, product.unitGu),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>

                  <span className="shrink-0 font-mono text-sm font-semibold text-[#276132]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                </CommandItem>
              )
            })}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )

  return (
    <header
      ref={headerRef}
      className="relative flex min-h-[36px] items-center justify-between gap-1.5 px-0 sm:min-h-[44px] sm:gap-2 sm:px-2 md:min-h-[48px]"
    >
      {/* Logo */}
      <Link
        to="/"
        className="min-w-0 shrink"
        aria-label="Shree Ganesh Agro Home"
        onClick={() => {
          setIsMenuOpen(false)
          setIsSearchOpen(false)
          setIsSuggestionsOpen(false)
        }}
      >
        <img
          src="/image/logo.webp"
          alt="Shree Ganesh Agro"
          width={126}
          height={48}
          decoding="async"
          className="h-7 w-auto max-w-full sm:h-10 md:h-12"
        />
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden lg:block" aria-label="Main navigation">
        <ul className="flex items-center gap-5 text-[15px] font-medium text-white xl:gap-8">
          {visibleNavItems.map((item) => (
            <li key={item.link} className="flex items-center gap-2.5">
              {isActive(item.link) && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A404]" />
              )}

              <Link
                to={item.link}
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive(item.link)
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}

          {isLoggedIn && (
            <li className="flex items-center gap-2.5">
              {isActive("/chat") && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A404]" />
              )}

              <Link
                to="/chat"
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive("/chat")
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                {t("nav.aiAssistant")}
              </Link>
            </li>
          )}

          {isLoggedIn && !isAdmin && (
            <li className="flex items-center gap-2.5">
              {isActive("/orders") && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A404]" />
              )}

              <Link
                to="/orders"
                className={`whitespace-nowrap transition-colors hover:text-[#D6F2C2] ${
                  isActive("/orders")
                    ? "font-semibold text-white"
                    : "text-white/80"
                }`}
              >
                {t("nav.orders")}
              </Link>
            </li>
          )}

          {isAdmin && (
            <li className="flex items-center gap-2.5">
              <Link
                to="/admin"
                className="rounded-full bg-[#D9A404] px-3 py-1 text-xs font-bold whitespace-nowrap text-[#163B22] transition-colors hover:bg-white"
              >
                {t("nav.adminPanel")}
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Desktop Search Bar */}
      <div className="relative hidden min-w-0 flex-1 lg:block lg:max-w-[270px] xl:max-w-[320px]">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-full border border-white/20 bg-white px-3 py-2 shadow-sm"
        >
          <Search className="h-4 w-4 shrink-0 text-[#3A3229]/55" />

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onFocus={() => {
              if (searchQuery.trim()) setIsSuggestionsOpen(true)
            }}
            onBlur={() => {
              setTimeout(() => setIsSuggestionsOpen(false), 180)
            }}
            placeholder={t("products.searchPlaceholder")}
            aria-label={t("common.search")}
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-sm text-[#163B22] outline-none placeholder:text-[#3A3229]/50"
          />

          {isSearching && (
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-[#276132]"
              aria-label={t("products.searching")}
            />
          )}
        </form>

        {isSuggestionsOpen && searchQuery.trim() && (
          <div className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border border-[#276132]/15 bg-white shadow-xl">
            {renderSuggestions()}
          </div>
        )}
      </div>

      {/* Right Side Controls */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-2 md:gap-2.5">
        <LanguageSwitcher variant="storefront" className="hidden sm:inline-flex" />
        <LanguageSwitcher variant="compact" className="sm:hidden" />
        {/* Mobile Search Toggle */}
        <button
          type="button"
          onClick={() => {
            setIsSearchOpen((prev) => !prev)
            setIsSuggestionsOpen(false)
          }}
          aria-label="Toggle search"
          aria-expanded={isSearchOpen}
          className="rounded-full p-1.5 text-white transition hover:bg-white/10 active:bg-white/15 sm:p-2 lg:hidden"
        >
          <Search className="size-5" />
        </button>

        {/* Cart with live item count (hidden for Admin) */}
        {!isAdmin && (
          <Link
            to="/cart"
            onClick={() => {
              setIsSearchOpen(false)
              setIsSuggestionsOpen(false)
            }}
            aria-label={`Shopping cart with ${cartCount} items`}
            title={`Cart (${cartCount})`}
            className="relative rounded-full p-1.5 text-white transition hover:bg-white/10 active:bg-white/15 sm:p-2"
          >
            <ShoppingCart className="size-5 sm:size-[22px]" />

            {cartCount > 0 && (
              <Badge className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9A404] px-1 text-[10px] font-bold text-[#163B22]">
                {cartCount > 99 ? "99+" : cartCount}
              </Badge>
            )}
          </Link>
        )}

        {/* Desktop User Dropdown or Login/Register */}
        {isLoggedIn ? (
          <div className="hidden lg:block">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Open account menu"
                    className="rounded-full transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#D9A404] focus-visible:outline-none"
                  />
                }
              >
                <Avatar className="h-8 w-8 ring-2 ring-white/30 xl:h-9 xl:w-9">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback className="bg-[#EAF7DD] text-sm font-bold text-[#103C1F]">
                    {userInitial}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-0.5">
                      <p className="truncate text-sm font-semibold text-[#163B22]">
                        {displayName}
                      </p>
                      {user?.Email && (
                        <p className="truncate text-xs text-[#3A3229]/60">
                          {user.Email}
                        </p>
                      )}
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <UserRound className="mr-2 h-4 w-4 text-[#276132]" />
                  {t("nav.profile")}
                </DropdownMenuItem>
                {!isAdmin && (
                  <DropdownMenuItem onClick={() => navigate("/orders")}>
                    <Package className="mr-2 h-4 w-4 text-[#276132]" />
                    {t("nav.orders")}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate("/chat")}>
                  <Bot className="mr-2 h-4 w-4 text-[#276132]" />
                  {t("nav.aiAssistant")}
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/admin")}>
                      <LayoutDashboard className="mr-2 h-4 w-4 text-[#B5651D]" />
                      {t("nav.adminPanel")}
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="text-[#C1440E] focus:text-[#C1440E]"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {logoutMutation.isPending ? t("common.loading") : t("nav.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/login"
              className="rounded-full border border-white/50 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {t("nav.login")}
            </Link>

            <Link
              to="/register"
              className="rounded-full bg-[#D9A404] px-4 py-2 text-sm font-semibold text-[#163B22] transition hover:bg-white xl:px-5"
            >
              {t("nav.register")}
            </Link>
          </div>
        )}

        {/* Mobile Menu Sheet */}
        <Sheet
          open={isMenuOpen}
          onOpenChange={(open) => {
            setIsMenuOpen(open)
            if (open) {
              setIsSearchOpen(false)
              setIsSuggestionsOpen(false)
            }
          }}
        >
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open menu"
                className="size-9 shrink-0 rounded-full text-white hover:bg-white/10 hover:text-white active:bg-white/15 lg:hidden"
              />
            }
          >
            <Menu className="size-6" />
          </SheetTrigger>

          <SheetContent
            side="right"
            className="w-72 border-l border-white/10 bg-[#163B22] text-white"
          >
            <SheetHeader className="border-b border-white/10 pb-4 text-left">
              <SheetTitle className="font-heading text-lg font-bold text-white">
                {t("brand.name")}
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-5">
              <div>
                <div className="mb-4 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                  <span className="text-xs font-medium text-white/80">
                    {t("nav.language")}
                  </span>
                  <LanguageSwitcher variant="storefront" />
                </div>
                {isLoggedIn && (
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="mb-5 flex items-center gap-3 rounded-xl bg-white/5 p-3 transition hover:bg-white/10"
                  >
                    <Avatar className="h-10 w-10 ring-2 ring-white/30">
                      <AvatarImage src={avatarUrl} alt={displayName} />
                      <AvatarFallback className="bg-[#EAF7DD] font-bold text-[#103C1F]">
                        {userInitial}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {displayName}
                      </p>
                      <p className="text-xs text-[#D6F2C2]">
                        {t("nav.profile")}
                      </p>
                    </div>
                  </Link>
                )}

                <ul className="flex flex-col gap-2 text-[15px] font-medium">
                  {visibleNavItems.map((item) => (
                    <li key={item.link}>
                      <Link
                        to={item.link}
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors ${
                          isActive(item.link)
                            ? "bg-[#276132] font-semibold text-white"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {t(item.key)}
                      </Link>
                    </li>
                  ))}

                  {isLoggedIn && (
                    <>
                      <li>
                        <Link
                          to="/chat"
                          onClick={() => setIsMenuOpen(false)}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors ${
                            isActive("/chat")
                              ? "bg-[#276132] font-semibold text-white"
                              : "text-white/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {t("nav.aiAssistant")}
                        </Link>
                      </li>
                      {!isAdmin && (
                        <li>
                          <Link
                            to="/orders"
                            onClick={() => setIsMenuOpen(false)}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors ${
                              isActive("/orders")
                                ? "bg-[#276132] font-semibold text-white"
                                : "text-white/80 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {t("nav.orders")}
                          </Link>
                        </li>
                      )}
                    </>
                  )}

                  {isAdmin && (
                    <li className="pt-2">
                      <Link
                        to="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center justify-center gap-2 rounded-lg bg-[#D9A404] px-3 py-2.5 font-bold text-[#163B22] transition hover:bg-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {t("nav.adminPanel")}
                      </Link>
                    </li>
                  )}
                </ul>
              </div>

              <div className="pt-6">
                {isLoggedIn ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="w-full rounded-full border-red-300/40 bg-transparent text-red-200 hover:bg-red-500/20 hover:text-white"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {logoutMutation.isPending ? t("common.loading") : t("nav.logout")}
                  </Button>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full rounded-full bg-[#D9A404] py-2.5 text-center text-sm font-bold text-[#163B22] transition hover:bg-white"
                    >
                      {t("nav.login")}
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full rounded-full border border-white/40 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      {t("nav.register")}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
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
              placeholder={t("products.searchPlaceholder")}
              aria-label={t("common.search")}
              autoComplete="off"
              className="w-full bg-transparent px-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />

            {isSearching && (
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-[#D9A404]"
                aria-label={t("products.searching")}
              />
            )}

            <button
              type="submit"
              className="rounded-full bg-[#D9A404] px-3 py-1 text-sm font-semibold text-[#163B22]"
            >
              {t("common.search")}
            </button>
          </form>

          {isSuggestionsOpen && searchQuery.trim() && (
            <div className="mt-2 overflow-hidden rounded-lg bg-white shadow-lg">
              {renderSuggestions()}
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navigation
