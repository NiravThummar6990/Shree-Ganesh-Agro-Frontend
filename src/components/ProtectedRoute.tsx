import { useQuery } from "@tanstack/react-query"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { getCurrentUser } from "@/features/auth/auth.api"
import { Loader2 } from "lucide-react"

const ProtectedRoute = () => {
  const location = useLocation()

  const {
    data: currentUserData,
    isLoading,
    isError,
  } = useQuery({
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

  if (isError || !currentUserData?.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export default ProtectedRoute
