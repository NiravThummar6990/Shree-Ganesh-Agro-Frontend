import { useQuery } from "@tanstack/react-query"
import { Loader2, ShieldAlert } from "lucide-react"
import { Link, Navigate, Outlet, useLocation } from "react-router-dom"

import { getCurrentUser } from "@/features/auth/auth.api"

type CurrentUserResponse = {
  user?: { Role?: string }
}

// Lets only admins in. This hides the screens; the real protection is that
// the backend refuses every admin request from a normal user.
export default function AdminRoute() {
  const location = useLocation()

  const { data, isLoading, isError } = useQuery<CurrentUserResponse>({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Checking login...</span>
      </div>
    )
  }

  if (isError || !data?.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (data.user.Role !== "Admin") {
    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-[#F3F7F2] px-4 text-center"
      >
        <ShieldAlert className="h-10 w-10 text-red-600" />

        <h1 className="font-['Fraunces'] text-2xl font-bold text-[#163B22]">
          Admin access only
        </h1>

        <p className="text-sm text-gray-600">
          Your account does not have permission to open this page.
        </p>

        <Link
          to="/"
          className="mt-2 rounded-full bg-[#D9A404] px-6 py-3 text-sm font-bold text-[#163B22] transition-colors hover:bg-[#276132] hover:text-white"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return <Outlet />
}