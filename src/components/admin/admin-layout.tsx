import { NavLink, Outlet } from "react-router-dom"

import PageContent from "@/components/layout/PageContent"

const tabs = [
  { label: "Overview", to: "/admin", end: true },
  { label: "Orders", to: "/admin/orders", end: false },
  { label: "Products", to: "/admin/products", end: false },
]

export default function AdminLayout() {
  return (
    <PageContent>
      <section className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-['Inter'] text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
          Admin
        </p>

        <h1 className="mt-1 mb-6 font-['Fraunces'] text-3xl font-bold text-[#163B22] sm:text-4xl">
          Dashboard
        </h1>

        <nav
          className="mb-8 flex gap-2 border-b border-[#276132]/15"
          aria-label="Admin sections"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `-mb-px border-b-2 px-4 py-2.5 font-['Inter'] text-sm font-semibold transition-colors ${
                  isActive
                    ? "border-[#D9A404] text-[#163B22]"
                    : "border-transparent text-[#3A3229]/60 hover:text-[#163B22]"
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </section>
    </PageContent>
  )
}