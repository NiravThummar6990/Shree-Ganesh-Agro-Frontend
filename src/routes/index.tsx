import MainLayout from "@/components/layout/MainLayout"
import AboutUs from "@/pages/about_us"
import Home from "@/pages/home"
import Login from "@/pages/login"
import Products from "@/pages/products"
import Contact from "@/pages/contact"
import Cart from "@/pages/cart"
import { Route, Routes } from "react-router-dom"
import Undefine from "@/pages/undefine"
import Registration from "@/pages/registration"
import ResetPassword from "@/pages/ResetPassword"
import Profile from "@/pages/profile"
import Chat from "@/pages/chat"
import ProductDetails from "@/pages/ProductDetails"
import ProtectedRoute from "@/components/ProtectedRoute"
import Checkout from "@/pages/checkout"
import OrderConfirmation from "@/pages/order-confirmation"
import ForgotPassword from "@/pages/ForgotPassword"

const Index = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/products" element={<Products />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="*" element={<Undefine />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
        </Route>
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
      </Route>
    </Routes>
  )
}

export default Index
