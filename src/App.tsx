import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Catalogue from "./pages/Catalogue";
import ProductPage from "./pages/ProductPage";
import Cart from "./pages/Cart";
import Auth from "./pages/Auth";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import PaymentResult from "./pages/PaymentResult";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Catalogue />} />
        <Route path="/category/:slug" element={<Catalogue />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/sign-in" element={<Auth mode="sign-in" />} />
        <Route path="/sign-up" element={<Auth mode="sign-up" />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/payment/success" element={<PaymentResult kind="success" />} />
        <Route path="/payment/cancel" element={<PaymentResult kind="cancel" />} />
        <Route path="*" element={<p className="py-16 text-center text-stone-500">Page not found.</p>} />
      </Routes>
    </Layout>
  );
}
