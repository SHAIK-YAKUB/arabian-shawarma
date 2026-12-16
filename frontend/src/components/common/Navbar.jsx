import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Flame, ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { RESTAURANT_INFO } from '../../config/restaurantInfo';
import './Navbar.css';

export default function Navbar() {
  const { itemCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/menu', label: 'Menu' },
    { to: '/cart', label: 'Cart' },
    { to: '/checkout', label: 'Checkout' },
    { to: '/order-confirmation', label: 'Orders' },
  ];

  return (
    <header className="navbar-wrap">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
          <span className="brand-crest" aria-hidden="true">
            <Flame size={21} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-title">{RESTAURANT_INFO.brandName}</span>
            <span className="brand-subtitle">Shawarma &amp; Charcoal Grill</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="cart-trigger"
            onClick={openDrawer}
            aria-label={`Open shopping cart with ${itemCount} items`}
          >
            <ShoppingBag size={17} />
            <span>Cart</span>
            <span className="cart-badge">{itemCount}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
