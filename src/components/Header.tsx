import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "./CartProvider";
import { LoomIcon, ShuttleIcon, SpindleIcon } from "./WeavingIcons";

export function Header() {
  const { cart } = useCart();
  const { pathname } = useLocation();
  const count = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <header className="site-header">
      <Link aria-label="Apon (আপন) home" className="wordmark" to="/">
        Apon<span className="wordmark-period">.</span>
        <span className="wordmark-bn" lang="bn">আপন</span>
      </Link>
      <nav aria-label="Main navigation" className="main-nav">
        <NavLink to="/sarees"><LoomIcon className="nav-icon" />Shop all</NavLink>
        <NavLink to="/everyday"><ShuttleIcon className="nav-icon" />Everyday</NavLink>
        <NavLink to="/festive"><SpindleIcon className="nav-icon" />Festive</NavLink>
        <NavLink to="/policies">Policies</NavLink>
        <Link
          aria-current={pathname === "/bag" ? "page" : undefined}
          aria-label={`Bag${count ? `, ${count} ${count === 1 ? "item" : "items"}` : ""}`}
          className="bag-link"
          to="/bag"
        >
          Bag <span className="bag-count" key={count}>{count}</span>
        </Link>
      </nav>
    </header>
  );
}
