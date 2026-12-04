import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  UserRound,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { logout } from "../features/authSlice";
import { resetCart } from "../features/cartSlice";
export default function Header() {
  const { user } = useSelector((s) => s.auth);
  const count = useSelector((s) =>
    s.cart.items.reduce((n, i) => n + (i.quantity || 1), 0),
  );
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const nav = useNavigate();
  const dispatch = useDispatch();
  const submit = (e) => {
    e.preventDefault();
    nav(`/?search=${encodeURIComponent(search)}`);
    setOpen(false);
  };
  const signOut = async () => {
    await dispatch(logout());
    dispatch(resetCart());
    nav("/");
    setOpen(false);
  };
  const linkClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;
  return (
    <header className="site-header">
      <div className="announcement">
        GOOD THINGS, THOUGHTFULLY PICKED <span>✳</span> FREE SHIPPING ON ORDERS
        OVER ₹1,999
      </div>
      <div className="nav-wrap">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">k.</span>
          <span>
            kubecart<span className="brand-dot">.</span>
          </span>
        </Link>
        <nav className={open ? "main-nav open" : "main-nav"}>
          <NavLink
            to="/"
            end
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Shop
          </NavLink>
          <a
            href="/#collection"
            className="nav-link"
            onClick={() => setOpen(false)}
          >
            Collections
          </a>
          <a href="/#story" className="nav-link" onClick={() => setOpen(false)}>
            Our approach
          </a>
          {user?.role === "seller" && (
            <NavLink
              to="/seller"
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              Seller studio
            </NavLink>
          )}
        </nav>
        <div className="nav-actions">
          <form className="nav-search" onSubmit={submit}>
            <Search size={16} />
            <input
              aria-label="Search products"
              placeholder="Find something..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          {user ? (
            <button
              className="icon-button user-chip"
              title="Sign out"
              onClick={signOut}
            >
              <UserRound size={18} />
              <span>{user.name?.split(" ")[0]}</span>
              <LogOut size={14} />
            </button>
          ) : (
            <Link to="/login" className="icon-button" aria-label="Account">
              <UserRound size={19} />
            </Link>
          )}
          <Link to="/cart" className="cart-link" aria-label="Shopping bag">
            <ShoppingBag size={19} />
            <span>Bag</span>
            <b>{count}</b>
          </Link>
          <button
            className="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
