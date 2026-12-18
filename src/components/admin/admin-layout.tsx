import { Fragment, Suspense } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import { AdminSidebar } from "@/components/admin/admin-sidebar"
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

const PAGE_LABELS: Record<string, string> = {
  admin: "Dashboard",
  orders: "Orders",
  reports: "Sales Report",
  products: "Products",
  new: "Add New Product",
  categories: "Categories & Subcategories",
  offers: "Offers & Discounts",
  customers: "Customers",
  reviews: "Customer Reviews",
  inquiries: "Customer Inquiries",
  assistant: "AI Assistant",
}

const AdminLoader = () => (
  <BrandLoader label="Loading admin workspace..." className="min-h-[50vh]" />
)

export default function AdminLayout() {
  const location = useLocation()
  const { data } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const segments = location.pathname.split("/").filter(Boolean)
  const crumbs = segments.map((seg, idx) => {
    const path = `/${segments.slice(0, idx + 1).join("/")}`
    const label =
      PAGE_LABELS[seg] ?? (/^[a-f\d]{24}$/i.test(seg) ? "Edit Product" : seg)
    return { path, label }
  })

  const currentTitle = crumbs[crumbs.length - 1]?.label ?? "Dashboard"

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

            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap overflow-hidden">
                {crumbs.map((crumb, index) => {
                  const isLast = index === crumbs.length - 1
                  return (
                    <Fragment key={crumb.path}>
                      {index > 0 && <BreadcrumbSeparator className="shrink-0" />}
                      <BreadcrumbItem className="min-w-0">
                        {isLast ? (
                          <BreadcrumbPage className="truncate font-semibold text-[#163B22]">
                            {crumb.label}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink
                            render={<Link to={crumb.path} />}
                            className="shrink-0 text-[#3A3229]/70 hover:text-[#163B22]"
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

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full bg-[#EAF7DD] px-3 py-1 text-xs font-semibold text-[#163B22] sm:inline-block">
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
