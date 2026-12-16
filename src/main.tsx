import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { CartProvider, useCart } from "./components/CartProvider";
import { Header } from "./components/Header";
import { MobileBagBar } from "./components/MobileBagBar";
import { useDocumentMeta } from "./lib/meta";
import { routerBasename } from "./lib/asset";
import { Bag } from "./pages/Bag";
import { Collection } from "./pages/Collection";
import { Checkout } from "./pages/Checkout";
import { Confirm } from "./pages/Confirm";
import { Home } from "./pages/Home";
import { HowToOrder } from "./pages/HowToOrder";
import { NotFound } from "./pages/NotFound";
import { Product } from "./pages/Product";
import { Track } from "./pages/Track";
import "./styles.css";
import "./collection.css";

function StoreLayout() {
  const { cart, toast } = useCart();
  const location = useLocation();
  // Tracks the route the page was rendered for, so the first paint keeps the
  // browser's own focus position (skip link first) and only real navigations
  // move focus into the new page.
  const renderedPath = useRef(location.pathname);
  const isTransactional = ["/bag", "/checkout", "/confirm"].includes(location.pathname) || location.pathname.startsWith("/track/");
  const showMobileBar =
    !isTransactional &&
    !location.pathname.startsWith("/saree/");

  useDocumentMeta(location.pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (renderedPath.current === location.pathname) return;
    renderedPath.current = location.pathname;
    const main = document.getElementById("main-content");
    if (main instanceof HTMLElement) {
      main.focus({ preventScroll: true });
    }
  }, [location.pathname]);

  return (
    <div className="app-shell" data-transactional={isTransactional ? "true" : undefined}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <Routes>
        <Route element={<Home />} path="/" />
        <Route element={<Collection />} path="/sarees" />
        <Route element={<Collection group="Everyday" />} path="/everyday" />
        <Route element={<Collection group="Festive" />} path="/festive" />
        <Route element={<Product />} path="/saree/:id" />
        <Route element={<Bag />} path="/bag" />
        <Route element={<Checkout />} path="/checkout" />
        <Route element={<Confirm />} path="/confirm" />
        <Route element={<Track />} path="/track/:id" />
        <Route element={<HowToOrder />} path="/how-to-order" />
        {/* The old Policies page became How to Order; keep the address working. */}
        <Route element={<Navigate replace to="/how-to-order" />} path="/policies" />
        <Route element={<NotFound />} path="*" />
      </Routes>
      {toast ? <div className="store-toast" key={toast} role="status">{toast}</div> : null}
      <footer className="site-footer">
        <Link className="footer-wordmark" to="/">Apon<span className="wordmark-period">.</span><span className="wordmark-bn" lang="bn">আপন</span></Link>
        <p>A design tribute to Shantipur, Nadia.</p>
        <Link to="/how-to-order">How to Order</Link>
      </footer>
      {showMobileBar ? <MobileBagBar cart={cart} /> : null}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={routerBasename}>
      <CartProvider>
        <StoreLayout />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
