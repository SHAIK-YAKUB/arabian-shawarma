import { Link } from 'react-router-dom';
import { Flame, MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import { RESTAURANT_INFO } from '../../config/restaurantInfo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer-root">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-link" style={{ marginBottom: '0.9rem' }}>
              <span className="brand-crest" aria-hidden="true">
                <Flame size={20} />
              </span>
              <span className="brand-text">
                <span className="brand-title">{RESTAURANT_INFO.brandName}</span>
                <span className="brand-subtitle">{RESTAURANT_INFO.tagline}</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '38ch' }}>
              Crafted fresh over flame and glowing charcoal. Direct guest ordering platform built
              for fast mobile ordering, Cash on Delivery, and verified UPI QR payments.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Navigation</h3>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/menu">Confirmed Menu</Link>
              <Link to="/cart">Shopping Cart</Link>
              <Link to="/checkout">Guest Checkout</Link>
              <Link to="/order-confirmation">Order Confirmation Lookup</Link>
              <Link to="/admin">Owner Portal (Protected)</Link>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Restaurant Information</h3>
            <div className="footer-meta-item">
              <MapPin size={16} />
              <span>{RESTAURANT_INFO.address}</span>
            </div>
            <div className="footer-meta-item">
              <Phone size={16} />
              <a
                href={RESTAURANT_INFO.phoneHref}
                style={{ color: 'var(--accent-gold)', fontWeight: 600 }}
              >
                {RESTAURANT_INFO.phone}
              </a>
            </div>
            <div className="footer-meta-item">
              <Clock size={16} />
              <span>{RESTAURANT_INFO.openingHours}</span>
            </div>
            <div className="footer-meta-item">
              <ShieldCheck size={16} />
              <span>UPI QR orders require manual verification by the restaurant owner.</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} {RESTAURANT_INFO.brandName}. All rights reserved.</span>
          <span>{RESTAURANT_INFO.address} • {RESTAURANT_INFO.openingHours}</span>
        </div>
      </div>
    </footer>
  );
}
