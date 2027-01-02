import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"

import MainLayout from "@/components/layout/MainLayout"
import AdminRoute from "@/components/admin/admin-route"
import CustomerOnlyRoute from "@/components/CustomerOnlyRoute"
import ProtectedRoute from "@/components/ProtectedRoute"
import Home from "@/pages/home"

// Non-landing routes load on demand so the initial visit stays lean.
const AboutUs = lazy(() => import("@/pages/about-us"))
const Products = lazy(() => import("@/pages/products"))
const ProductDetails = lazy(() => import("@/pages/product-details"))
const Contact = lazy(() => import("@/pages/contact"))
const Cart = lazy(() => import("@/pages/cart"))
const Checkout = lazy(() => import("@/pages/checkout"))
const OrderConfirmation = lazy(() => import("@/pages/order-confirmation"))
const Orders = lazy(() => import("@/pages/orders"))
const Login = lazy(() => import("@/pages/login"))
const Register = lazy(() => import("@/pages/register"))
const ForgotPassword = lazy(() => import("@/pages/forgot-password"))
const ResetPassword = lazy(() => import("@/pages/reset-password"))
const Profile = lazy(() => import("@/pages/profile"))
const Chat = lazy(() => import("@/pages/chat"))
const NotFound = lazy(() => import("@/pages/not-found"))
const DeliverOrder = lazy(() => import("@/pages/deliver-order"))

const AdminLayout = lazy(() => import("@/components/admin/admin-layout"))
const AdminDashboard = lazy(() => import("@/pages/admin/dashboard"))
const AdminOrders = lazy(() => import("@/pages/admin/orders"))
const AdminSalesReport = lazy(() => import("@/pages/admin/reports"))
const AdminProducts = lazy(() => import("@/pages/admin/products"))
const AdminProductForm = lazy(() => import("@/pages/admin/product-form"))
const AdminCategories = lazy(() => import("@/pages/admin/categories"))
const AdminOffers = lazy(() => import("@/pages/admin/offers"))
const AdminCustomers = lazy(() => import("@/pages/admin/customers"))
const AdminReviews = lazy(() => import("@/pages/admin/reviews"))
const AdminInquiries = lazy(() => import("@/pages/admin/inquiries"))
const AdminAssistant = lazy(() => import("@/pages/admin/assistant"))

const Index = () => {
  return (
    <Routes>
      {/* Public login-free Driver Delivery OTP verification page */}
      <Route
        path="/deliver/:token"
        element={
          <Suspense fallback={null}>
            <DeliverOrder />
          </Suspense>
        }
      />

      {/* Dedicated shadcn sidebar-07 Admin Panel */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reports" element={<AdminSalesReport />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id" element={<AdminProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="inquiries" element={<AdminInquiries />} />
          <Route path="assistant" element={<AdminAssistant />} />
        </Route>
      </Route>

      {/* Customer Storefront */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<CustomerOnlyRoute />}>
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/chat" element={<Chat />} />
          <Route element={<CustomerOnlyRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route
              path="/order-confirmation/:id"
              element={<OrderConfirmation />}
            />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default Index
