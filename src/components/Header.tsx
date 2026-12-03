import { Link, NavLink } from "react-router-dom";
import { useCart } from "./CartProvider";
import { LoomIcon, ShuttleIcon, SpindleIcon } from "./WeavingIcons";

export function Header() {
  const { cart } = useCart();
  const count = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <header className="site-header">
      <Link aria-label="Cott home" className="wordmark" to="/">
        Cott<span className="wordmark-period">.</span>
      </Link>
      <nav aria-label="Main navigation" className="main-nav">
        <NavLink to="/"><LoomIcon className="nav-icon" />Sarees</NavLink>
        <NavLink to="/policies"><SpindleIcon className="nav-icon" />Policies</NavLink>
        <Link aria-label={`Bag${count ? `, ${count} items` : ""}`} className="bag-link" to="/bag">
          <ShuttleIcon className="nav-icon" />Bag <span className="bag-count" key={count}>{count}</span>
        </Link>
      </nav>
    </header>
  );
}
