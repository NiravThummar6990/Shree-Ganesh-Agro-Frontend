import { Suspense } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Mail, MapPin, Phone } from "lucide-react"

import Navigation from "@/components/home/Navigation"
import { BrandLoader } from "@/components/ui/page-loader"
import {
  STORE_EMAIL,
  STORE_MAP_URL,
  STORE_PHONE_DISPLAY,
  STORE_PHONE_HREF,
  WhatsAppFloatingButton,
} from "@/components/WhatsAppButton"
import { getCurrentUser } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"

const PageLoader = () => {
  const { t } = useAppLanguage()
  return (
    <BrandLoader
      label={t("common.loading")}
      className="min-h-[60vh] bg-[#F3F7F2]"
    />
  )
}

const MainLayout = () => {
  const location = useLocation()
  const { t } = useAppLanguage()

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register"

  const { data, isSuccess } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    enabled: !isAuthPage,
  })

  const currentUser = data?.user
  const isLoggedIn = isSuccess && !!currentUser
  const isAdmin = isLoggedIn && currentUser?.Role === "Admin"

  return (
    <div className="min-h-screen bg-[#0a180d] p-1.5 sm:p-4 md:p-6">
      <div className="overflow-x-clip rounded-md border-2 border-[#BEBEBE] bg-[#276132] p-[3px] sm:p-[5px]">
        {!isAuthPage && (
          <div className="sticky top-0 z-50">
            <div className="bg-gradient-to-r from-[#031C08] to-[#05340F] px-2 py-2 shadow-lg backdrop-blur sm:px-4 sm:py-3 md:px-5">
              <Navigation
                isLoggedIn={isLoggedIn}
                user={
                  currentUser
                    ? {
                        fullName: currentUser.fullName,
                        Email: currentUser.Email,
                        Avatar: currentUser.Avatar,
                        Role: currentUser.Role,
                      }
                    : undefined
                }
              />
            </div>
          </div>
        )}

        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>

        {!isAuthPage && (
          <footer className="border-t border-white/10 bg-[#05210B] px-5 py-10 text-white/80 sm:px-8">
          <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <img
                src="/image/logo.webp"
                alt="Shree Ganesh Agro"
                width={126}
                height={48}
                loading="lazy"
                decoding="async"
                className="mb-3 h-10 w-auto"
              />
              <p className="text-xs leading-relaxed text-white/70">
                {t("home.footerAbout")}
              </p>
            </div>

            <div>
              <h3 className="mb-3 font-heading text-sm font-semibold text-[#D9A404]">
                {t("home.footerQuickLinks")}
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/" className="hover:text-white">
                    {t("nav.home")}
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="hover:text-white">
                    {t("home.exploreProducts")}
                  </Link>
                </li>
                {!isAdmin && (
                  <>
                    <li>
                      <Link to="/aboutus" className="hover:text-white">
                        {t("nav.aboutUs")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-white">
                        {t("nav.contact")}
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-heading text-sm font-semibold text-[#D9A404]">
                {isAdmin ? t("nav.adminPanel") : t("nav.account")}
              </h3>
              <ul className="space-y-2 text-xs">
                {isAdmin ? (
                  <>
                    <li>
                      <Link to="/admin" className="hover:text-white">
                        {t("admin.nav.dashboard")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/orders" className="hover:text-white">
                        {t("admin.nav.orders")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/assistant" className="hover:text-white">
                        {t("admin.nav.aiAssistant")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" className="hover:text-white">
                        {t("nav.profile")}
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/cart" className="hover:text-white">
                        {t("nav.cart")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/orders" className="hover:text-white">
                        {t("nav.orders")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/chat" className="hover:text-white">
                        {t("nav.aiAssistant")}
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" className="hover:text-white">
                        {t("nav.profile")}
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-heading text-sm font-semibold text-[#D9A404]">
                {t("home.footerContact")}
              </h3>
              <ul className="space-y-2 text-xs text-white/75">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9A404]" />
                  <a
                    href={STORE_MAP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {t("brand.address")}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#D9A404]" />
                  <a
                    href={STORE_PHONE_HREF}
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {STORE_PHONE_DISPLAY}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#D9A404]" />
                  <a
                    href={`mailto:${STORE_EMAIL}`}
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {STORE_EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 pt-5 text-center text-[11px] text-white/50">
            © {new Date().getFullYear()} {t("brand.name")}. {t("home.footerRights")}
          </div>
          </footer>
        )}

        {!isAuthPage && !isAdmin && <WhatsAppFloatingButton />}
      </div>
    </div>
  )
}

export default MainLayout
