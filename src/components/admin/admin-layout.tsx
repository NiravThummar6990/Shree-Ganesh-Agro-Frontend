import { Fragment, Suspense } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { LanguageSwitcher } from "@/components/language-switcher"
import { BrandLoader } from "@/components/ui/page-loader"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { getCurrentUser } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"

const AdminLoader = () => {
  const { t } = useAppLanguage()
  return <BrandLoader label={t("common.loading")} className="min-h-[50vh]" />
}

export default function AdminLayout() {
  const location = useLocation()
  const { t } = useAppLanguage()
  const { data } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const pageLabels: Record<string, string> = {
    admin: t("admin.nav.dashboard"),
    orders: t("admin.nav.orders"),
    reports: t("admin.nav.salesReport"),
    products: t("admin.nav.products"),
    new: t("admin.nav.addProduct"),
    categories: t("admin.nav.categories"),
    offers: t("admin.nav.offers"),
    customers: t("admin.nav.customers"),
    reviews: t("admin.nav.reviews"),
    inquiries: t("admin.nav.inquiries"),
    assistant: t("admin.nav.aiAssistant"),
  }

  const segments = location.pathname.split("/").filter(Boolean)
  const crumbs = segments.map((seg, idx) => {
    const path = `/${segments.slice(0, idx + 1).join("/")}`
    const label =
      pageLabels[seg] ??
      (/^[a-f\d]{24}$/i.test(seg) ? t("admin.productForm.editTitle") : seg)
    return { path, label }
  })

  const currentTitle = crumbs[crumbs.length - 1]?.label ?? t("admin.nav.dashboard")

  return (
    <SidebarProvider>
      <AdminSidebar user={data?.user} />

      <SidebarInset className="min-h-screen min-w-0 overflow-x-clip bg-[#F3F7F2]">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[#276132]/15 bg-white/95 px-3 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <SidebarTrigger className="-ml-1 shrink-0 text-[#163B22] hover:bg-[#EAF7DD]" />
            <Separator
              orientation="vertical"
              className="mr-1 shrink-0 data-[orientation=vertical]:h-4 sm:mr-2"
            />

            <Breadcrumb className="min-w-0 flex-1 overflow-hidden">
              <BreadcrumbList className="flex-nowrap items-center gap-1 overflow-hidden text-xs sm:gap-2 sm:text-sm">
                {crumbs.map((crumb, index) => {
                  const isLast = index === crumbs.length - 1
                  const hideOnMobile = crumbs.length > 2 && index === 0
                  return (
                    <Fragment key={crumb.path}>
                      {index > 0 && (
                        <BreadcrumbSeparator
                          className={`shrink-0 ${
                            crumbs.length > 2 && index === 1
                              ? "hidden sm:list-item"
                              : ""
                          }`}
                        />
                      )}
                      <BreadcrumbItem
                        className={`min-w-0 overflow-hidden ${
                          isLast ? "" : "sm:shrink-0"
                        } ${hideOnMobile ? "hidden sm:inline-flex" : ""}`}
                      >
                        {isLast ? (
                          <BreadcrumbPage className="block min-w-0 truncate font-semibold text-[#163B22]">
                            {crumb.label}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink
                            render={<Link to={crumb.path} />}
                            className="block min-w-0 truncate text-[#3A3229]/70 hover:text-[#163B22]"
                          >
                            {crumb.label}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  )
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2.5">
            <LanguageSwitcher variant="admin" />
            <span className="hidden rounded-full bg-[#EAF7DD] px-3 py-1 text-xs font-semibold text-[#163B22] md:inline-block">
              {currentTitle}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Suspense fallback={<AdminLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
