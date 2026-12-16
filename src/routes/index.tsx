import { lazy } from "react"
import { Route, Routes } from "react-router-dom"

import MainLayout from "@/components/layout/MainLayout"
import AdminRoute from "@/components/admin/admin-route"
import ProtectedRoute from "@/components/ProtectedRoute"

// Every page is loaded only when someone visits it, so the first visit
// downloads far less JavaScript.
const Home = lazy(() => import("@/pages/home"))
const AboutUs = lazy(() => import("@/pages/about_us"))
const Products = lazy(() => import("@/pages/products"))
const ProductDetails = lazy(() => import("@/pages/ProductDetails"))
const Contact = lazy(() => import("@/pages/contact"))
const Cart = lazy(() => import("@/pages/cart"))
const Checkout = lazy(() => import("@/pages/checkout"))
const OrderConfirmation = lazy(() => import("@/pages/order-confirmation"))
const Orders = lazy(() => import("@/pages/orders"))
const Login = lazy(() => import("@/pages/login"))
const Registration = lazy(() => import("@/pages/registration"))
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"))
const ResetPassword = lazy(() => import("@/pages/ResetPassword"))
const Profile = lazy(() => import("@/pages/profile"))
const Chat = lazy(() => import("@/pages/chat"))
const Undefine = lazy(() => import("@/pages/undefine"))
const AdminLayout = lazy(() => import("@/components/admin/admin-layout"))
const AdminDashboard = lazy(() => import("@/pages/admin/dashboard"))
const AdminOrders = lazy(() => import("@/pages/admin/orders"))
const AdminProducts = lazy(() => import("@/pages/admin/products"))
const AdminProductForm = lazy(() => import("@/pages/admin/product-form"))

const Index = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/chat" element={<Chat />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route
            path="/order-confirmation/:id"
            element={<OrderConfirmation />}
          />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id" element={<AdminProductForm />} />
          </Route>
        </Route>
        <Route path="*" element={<Undefine />} />
      </Route>
    </Routes>
  )
}

export default Index