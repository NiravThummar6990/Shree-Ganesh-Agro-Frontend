import { useState } from "react"
import { Search, ShieldBan, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
import PaginationNav from "@/components/pagination-nav"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TableRowsSkeleton } from "@/components/ui/page-loader"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UsersIcon from "@/components/ui/users-icon"
import type { AdminUser } from "@/features/admin/admin.types"
import {
  useAdminUsers,
  useUpdateAdminUserStatus,
} from "@/features/admin/use-admin"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDate, formatPrice } from "@/lib/format"

export default function AdminCustomers() {
  const { isGu, t } = useAppLanguage()
  const [searchText, setSearchText] = useState("")
  const [filter, setFilter] = useState<"all" | "active" | "blocked">("all")
  const [page, setPage] = useState(1)
  const [targetUser, setTargetUser] = useState<AdminUser | null>(null)

  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, refetch } = useAdminUsers({
    page,
    limit: 15,
    q: search || undefined,
    blocked:
      filter === "blocked" ? "true" : filter === "active" ? "false" : undefined,
  })

  const updateUserStatus = useUpdateAdminUserStatus()
  const users = data?.data ?? []

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={UsersIcon}
        title={t("admin.customers.title")}
        subtitle={t("admin.customers.subtitle")}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={filter}
          onValueChange={(v) => {
            setFilter(v as "all" | "active" | "blocked")
            setPage(1)
          }}
        >
          <TabsList className="bg-white p-1">
            <TabsTrigger value="all">
              {isGu ? "બધા ખાતા" : "All Accounts"}
            </TabsTrigger>
            <TabsTrigger value="active">
              {t("admin.customers.active")}
            </TabsTrigger>
            <TabsTrigger value="blocked">
              {t("admin.customers.blocked")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
          <Input
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value)
              setPage(1)
            }}
            placeholder={t("admin.customers.searchPlaceholder")}
            className="bg-white pl-9"
          />
        </div>
      </div>

      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          {isError ? (
            <div className="py-12 text-center">
              <p className="font-semibold text-[#163B22]">
                {isGu
                  ? "ગ્રાહકો લોડ થઈ શક્યા નથી"
                  : "Could not load customers"}
              </p>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] text-[#163B22]"
              >
                {isGu ? "ફરી પ્રયાસ કરો" : "Try again"}
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-[#F3F7F2]">
                <TableRow>
                  <TableHead className="font-semibold text-[#163B22]">
                    {t("admin.customers.customerCol")}
                  </TableHead>
                  <TableHead className="font-semibold text-[#163B22]">
                    {t("admin.customers.contactCol")}
                  </TableHead>
                  <TableHead className="font-semibold text-[#163B22]">
                    {t("admin.customers.ordersCol")}
                  </TableHead>
                  <TableHead className="font-semibold text-[#163B22]">
                    {t("admin.customers.spentCol")}
                  </TableHead>
                  <TableHead className="font-semibold text-[#163B22]">
                    {t("admin.customers.statusCol")}
                  </TableHead>
                  <TableHead className="text-right font-semibold text-[#163B22]">
                    {t("admin.orders.actionsCol")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending && (
                  <TableRowsSkeleton rows={5} columns={6} hasMedia />
                )}

                {!isPending && users.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-sm text-[#3A3229]/60"
                    >
                      {isGu
                        ? "કોઈ ગ્રાહક મળ્યો નથી."
                        : "No customers found."}
                    </TableCell>
                  </TableRow>
                )}

                {!isPending &&
                  users.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage
                              src={user.Avatar?.url}
                              alt={user.fullName}
                            />
                            <AvatarFallback className="bg-[#EAF7DD] font-bold text-[#163B22]">
                              {user.fullName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-semibold text-[#163B22]">
                                {user.fullName}
                              </p>
                              {user.Role === "Admin" && (
                                <Badge className="bg-[#D9A404] text-[10px] text-[#163B22]">
                                  {isGu ? "એડમિન" : "Admin"}
                                </Badge>
                              )}
                            </div>
                            <p className="truncate text-xs text-[#3A3229]/60">
                              {user.Email} ·{" "}
                              {isGu ? "જોડાયા" : "Joined"}{" "}
                              {formatDate(user.createdAt)}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-[#3A3229]">
                        {user.Phone}
                      </TableCell>
                      <TableCell className="font-mono text-sm font-semibold text-[#163B22]">
                        {user.orderCount}
                      </TableCell>
                      <TableCell className="font-mono text-sm font-semibold text-[#276132]">
                        {formatPrice(user.totalSpent)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            user.isBlocked
                              ? "bg-[#C1440E]/15 text-[#C1440E]"
                              : "bg-[#EAF7DD] text-[#276132]"
                          }
                        >
                          {user.isBlocked
                            ? t("admin.customers.blocked")
                            : t("admin.customers.active")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {user.Role !== "Admin" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setTargetUser(user)}
                            className={
                              user.isBlocked
                                ? "border-[#276132]/30 text-[#276132] hover:bg-[#EAF7DD]"
                                : "border-[#C1440E]/30 text-[#C1440E] hover:bg-[#C1440E]/10"
                            }
                          >
                            {user.isBlocked ? (
                              <>
                                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                                {t("admin.customers.unblockAction")}
                              </>
                            ) : (
                              <>
                                <ShieldBan className="mr-1 h-3.5 w-3.5" />
                                {t("admin.customers.blockAction")}
                              </>
                            )}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label={isGu ? "ગ્રાહકોના પાના" : "Customers pages"}
      />

      <AlertDialog
        open={Boolean(targetUser)}
        onOpenChange={(open) => {
          if (!open) setTargetUser(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {targetUser?.isBlocked
                ? t("admin.customers.unblockAction")
                : t("admin.customers.blockAction")}{" "}
              {targetUser?.fullName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {targetUser?.isBlocked
                ? isGu
                  ? "આ ગ્રાહક ફરીથી લોગિન કરીને ઓર્ડર આપી શકશે."
                  : "This customer will be able to log in and place orders again."
                : isGu
                  ? "બ્લોક કરેલા ગ્રાહકો લોગિન કે નવા ઓર્ડર કરી શકતા નથી."
                  : "Blocked customers cannot log in or place new orders."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (targetUser) {
                  updateUserStatus.mutate(
                    {
                      id: targetUser._id,
                      data: { isBlocked: !targetUser.isBlocked },
                    },
                    {
                      onSuccess: () =>
                        toast.success(
                          isGu
                            ? `${targetUser.fullName} ${targetUser.isBlocked ? "અનબ્લોક થયા" : "બ્લોક થયા"}`
                            : `${targetUser.fullName} has been ${targetUser.isBlocked ? "unblocked" : "blocked"}`
                        ),
                      onError: (err) =>
                        toast.error(
                          getErrorMessage(
                            err,
                            isGu
                              ? "ખાતું અપડેટ થઈ શક્યું નહીં."
                              : "Could not update account."
                          )
                        ),
                    }
                  )
                  setTargetUser(null)
                }
              }}
              className={
                targetUser?.isBlocked
                  ? "bg-[#276132] text-white hover:bg-[#163B22]"
                  : "bg-[#C1440E] text-white hover:bg-[#a53311]"
              }
            >
              {isGu ? "ખાતરી કરો" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
