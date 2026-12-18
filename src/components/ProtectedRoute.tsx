import { useQuery } from "@tanstack/react-query"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { BrandLoader } from "@/components/ui/page-loader"
import { getCurrentUser } from "@/features/auth/auth.api"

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
      <BrandLoader
        label="Verifying your account..."
        className="min-h-[55vh] bg-[#F3F7F2]"
      />
    )
  }

  if (isError || !currentUserData?.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

export default ProtectedRoute
