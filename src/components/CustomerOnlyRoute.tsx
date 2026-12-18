import { Navigate, Outlet } from "react-router-dom"

import { useIsAdmin } from "@/features/auth/useCurrentUser"

/**
 * Blocks customer-only shopping and info pages when logged in as an Admin,
 * redirecting straight back to the Admin Panel.
 */
export default function CustomerOnlyRoute() {
  const isAdmin = useIsAdmin()

  if (isAdmin) {
    return <Navigate to="/admin" replace />
  }

  return <Outlet />
}
