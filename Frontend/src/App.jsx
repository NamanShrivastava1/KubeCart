import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import LenisProvider from "./components/LenisProvider";
import Home from "./pages/Home";
import AuthPage from "./pages/AuthPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import PaymentSuccess from "./pages/PaymentSuccess";
import SellerPage from "./pages/SellerPage";
import { fetchProfile } from "./features/authSlice";
import { fetchCart } from "./features/cartSlice";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

function Shell() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  useEffect(() => {
    if (token) dispatch(fetchProfile());
  }, [dispatch, token]);
  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user?._id]);
  return (
    <>
      <LenisProvider />
      <ScrollTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/seller" element={<SellerPage />} />
        <Route
          path="*"
          element={
            <main className="page-error">
              <span className="eyebrow">404 · NOT ON THE SHELF</span>
              <h2>This page took a little detour.</h2>
              <a className="button button-dark" href="/">
                Back to KubeCart
              </a>
            </main>
          }
        />
      </Routes>
      <Footer />
      <Toast />
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
