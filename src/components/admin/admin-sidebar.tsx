import type { ComponentType } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  Bot,
  ChevronsUpDown,
  ExternalLink,
  FileBarChart2,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Tag,
  UserRound,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import type { UserProfile } from "@/features/auth/auth.api"
import { useLogout } from "@/features/auth/useLogout"
import { useAdminStats } from "@/features/admin/use-admin"
import { useAppLanguage } from "@/i18n"

type NavItem = {
  title: string
  to: string
  icon: ComponentType<{ className?: string }>
  exact?: boolean
  badge?: number
}

type NavGroup = {
  label: string
  items: NavItem[]
}

type AdminSidebarProps = {
  user?: UserProfile
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isMobile, setOpenMobile } = useSidebar()
  const logoutMutation = useLogout()
  const { data: stats } = useAdminStats()
  const { t } = useAppLanguage()

  const pendingOrders = stats?.orders.byStatus.Pending ?? 0

  const navGroups: NavGroup[] = [
    {
      label: t("admin.groups.overview"),
      items: [
        {
          title: t("admin.nav.dashboard"),
          to: "/admin",
          icon: LayoutDashboard,
          exact: true,
        },
        {
          title: t("admin.nav.orders"),
          to: "/admin/orders",
          icon: ShoppingBag,
          badge: pendingOrders > 0 ? pendingOrders : undefined,
        },
      ],
    },
    {
      label: t("admin.groups.catalog"),
      items: [
        {
          title: t("admin.nav.categories"),
          to: "/admin/categories",
          icon: FolderTree,
        },
        {
          title: t("admin.nav.addProduct"),
          to: "/admin/products/new",
          icon: PlusCircle,
        },
        {
          title: t("admin.nav.products"),
          to: "/admin/products",
          icon: Package,
          exact: true,
        },
        {
          title: t("admin.nav.offers"),
          to: "/admin/offers",
          icon: Tag,
        },
      ],      
    },
    {
      label: t("admin.groups.engagement"),
      items: [
        {
          title: t("admin.nav.customers"),
          to: "/admin/customers",
          icon: Users,
        },
        {
          title: t("admin.nav.reviews"),
          to: "/admin/reviews",
          icon: Star,
        },
        {
          title: t("admin.nav.inquiries"),
          to: "/admin/inquiries",
          icon: MessageSquareText,
        },
      ],
    },
    {
      label: t("admin.groups.tools"),
      items: [
        {
          title: t("admin.nav.salesReport"),
          to: "/admin/reports",
          icon: FileBarChart2,
        },
        {
          title: t("admin.nav.aiAssistant"),
          to: "/admin/assistant",
          icon: Bot,
        },
      ],
    },
  ]

  const isRouteActive = (item: NavItem) => {
    if (item.exact) return location.pathname === item.to
    return (
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`)
    )
  }

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  const displayName = user?.fullName || "Admin"
  const initials = displayName.trim().charAt(0).toUpperCase() || "A"

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/admin" onClick={closeOnMobile} />}
              className="hover:bg-sidebar-accent"
            >
              <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
                <img
                  src="/image/logo.webp"
                  alt="Shree Ganesh Agro"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-heading font-bold text-white">
                  {t("admin.brandTitle")}
                </span>
                <span className="truncate text-xs text-[#D9A404]">
                  {t("admin.brandSubtitle")}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider text-white/60 uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => {
                const active = isRouteActive(item)
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={<Link to={item.to} onClick={closeOnMobile} />}
                      className={
                        active
                          ? "bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#D9A404]/90 hover:text-[#163B22]"
                          : "text-white/85 hover:bg-[#276132] hover:text-white"
                      }
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{item.title}</span>
                      {item.badge !== undefined && (
                        <Badge className="ml-auto h-5 min-w-5 rounded-full bg-[#C1440E] px-1.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}

        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider text-white/60 uppercase">
            {t("common.viewWebsite")}
          </SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip={t("admin.nav.viewStore")}
                render={<Link to="/" onClick={closeOnMobile} />}
                className="text-white/85 hover:bg-[#276132] hover:text-white"
              >
                <ExternalLink className="size-4 shrink-0 text-[#D9A404]" />
                <span>{t("admin.nav.viewStore")}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  />
                }
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user?.Avatar?.url} alt={displayName} />
                  <AvatarFallback className="rounded-lg bg-[#D9A404] font-bold text-[#163B22]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold text-white">
                    {displayName}
                  </span>
                  <span className="truncate text-xs text-white/65">
                    {user?.Email ?? "Admin Account"}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 text-white/70" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className="w-56 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="p-2 font-normal">
                    <div className="flex items-center gap-2 text-left text-sm">
                      <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage src={user?.Avatar?.url} alt={displayName} />
                        <AvatarFallback className="rounded-lg bg-[#EAF7DD] font-bold text-[#163B22]">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold text-[#163B22]">
                          {displayName}
                        </span>
                        <span className="truncate text-xs text-[#3A3229]/65">
                          {user?.Email}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <UserRound className="mr-2 size-4 text-[#276132]" />
                  {t("nav.profile")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/")}>
                  <ExternalLink className="mr-2 size-4 text-[#276132]" />
                  {t("admin.nav.viewStore")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="text-[#C1440E] focus:text-[#C1440E]"
                >
                  <LogOut className="mr-2 size-4" />
                  {logoutMutation.isPending
                    ? t("common.loading")
                    : t("admin.nav.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
