import { NavLink } from 'react-router-dom';
import { Home, UtensilsCrossed, ShoppingBag, ReceiptText } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import './MobileBottomNav.css';

export default function MobileBottomNav() {
  const { itemCount } = useCart();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
      >
        <Home size={18} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/menu"
        className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
      >
        <UtensilsCrossed size={18} />
        <span>Menu</span>
      </NavLink>

      <NavLink
        to="/cart"
        className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
      >
        <ShoppingBag size={18} />
        {itemCount > 0 && <span className="mobile-bottom-badge">{itemCount}</span>}
        <span>Cart</span>
      </NavLink>

      <NavLink
        to="/order-confirmation"
        className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
      >
        <ReceiptText size={18} />
        <span>Orders</span>
      </NavLink>
    </nav>
  );
}
