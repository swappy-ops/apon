import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import { CartProvider, useCart } from "./components/CartProvider";
import { Header } from "./components/Header";
import { MobileBagBar } from "./components/MobileBagBar";
import { Bag } from "./pages/Bag";
import { Checkout } from "./pages/Checkout";
import { Confirm } from "./pages/Confirm";
import { Home } from "./pages/Home";
import { Policies } from "./pages/Policies";
import { Product } from "./pages/Product";
import "./styles.css";

function StoreLayout() {
  const { cart, toast } = useCart();
  const location = useLocation();
  const showMobileBar =
    !["/bag", "/checkout", "/confirm"].includes(location.pathname) &&
    !location.pathname.startsWith("/saree/");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Header />
      <Routes>
        <Route element={<Home />} path="/" />
        <Route element={<Product />} path="/saree/:id" />
        <Route element={<Bag />} path="/bag" />
        <Route element={<Checkout />} path="/checkout" />
        <Route element={<Confirm />} path="/confirm" />
        <Route element={<Policies />} path="/policies" />
        <Route element={<main className="state-page"><h1>Page not found.</h1><Link className="text-link" to="/">Back to Cott</Link></main>} path="*" />
      </Routes>
      {toast ? <div className="store-toast" key={toast} role="status">{toast}</div> : null}
      <footer className="site-footer">
        <Link className="footer-wordmark" to="/">Cott.</Link>
        <p>A design tribute to Shantipur, Nadia.</p>
        <Link to="/policies">Policies & contact</Link>
      </footer>
      {showMobileBar ? <MobileBagBar cart={cart} /> : null}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <StoreLayout />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
