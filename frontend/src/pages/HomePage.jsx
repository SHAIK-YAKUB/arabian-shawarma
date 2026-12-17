import { Link } from 'react-router-dom';
import {
  Flame,
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  QrCode,
  Banknote,
  Navigation,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS, getFeaturedMenuItems } from '../data/menuData';
import { RESTAURANT_INFO } from '../config/restaurantInfo';
import FoodCard from '../components/menu/FoodCard';
import './HomePage.css';

export default function HomePage() {
  const featuredItems = getFeaturedMenuItems();
  const displayCategories = MENU_CATEGORIES.filter((cat) => cat.id !== 'all');

  const countByCategory = (categoryId) =>
    MENU_ITEMS.filter((item) => item.category === categoryId).length;

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <Flame size={14} />
              Authentic Rotisserie &amp; Charcoal Grill
            </span>
            <h1 className="display-heading hero-title">
              Flame-Roasted <span>{RESTAURANT_INFO.brandName}</span>, Crafted to Order.
            </h1>
            <p className="hero-subtitle">
              Hand-carved chicken shawarma, charcoal-seared grill chicken, paper-thin rumali roti,
              and crisp signature starters — prepared fresh for direct delivery or takeaway.
            </p>

            <div className="hero-cta-row">
              <Link to="/menu" className="btn btn-primary" style={{ padding: '0.95rem 1.8rem' }}>
                <span>Order Now</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/menu" className="btn btn-secondary" style={{ padding: '0.95rem 1.55rem' }}>
                Explore Full Menu
              </Link>
            </div>

            <div className="hero-highlights">
              <div className="hero-highlight-card">
                <strong>Cash on Delivery</strong>
                <span>Pay directly when your meal arrives</span>
              </div>
              <div className="hero-highlight-card">
                <strong>Verified UPI QR</strong>
                <span>Owner-verified direct restaurant payments</span>
              </div>
              <div className="hero-highlight-card">
                <strong>{MENU_ITEMS.length} Confirmed Dishes</strong>
                <span>Starting from ₹25 Rumali Roti (1 Pc)</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-frame">
              <img
                src="/images/hero-shawarma.jpg"
                alt="Freshly carved Arabian Shawarma beside glowing charcoal embers"
              />
              <div className="hero-frame-vignette" />
              <div className="hero-frame-caption">
                <div>
                  <span className="badge badge-flame" style={{ marginBottom: '0.45rem' }}>
                    Signature Rotisserie
                  </span>
                  <h2 className="display-heading" style={{ fontSize: '1.75rem' }}>
                    Sp Shawarma • ₹120
                  </h2>
                </div>
                <Link to="/menu/sp-shawarma" className="btn btn-secondary" style={{ padding: '0.55rem 1rem' }}>
                  Customize
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="container" style={{ paddingBottom: '2.5rem' }}>
        <div className="section-header-row">
          <div>
            <span className="eyebrow">Explore By Craft</span>
            <h2 className="display-heading section-title">Food Categories</h2>
          </div>
          <Link to="/menu" className="btn btn-ghost">
            <span>View All {MENU_ITEMS.length} Items</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {displayCategories.map((category) => (
            <Link
              key={category.id}
              to={`/menu?category=${category.id}`}
              className="surface-card category-card"
            >
              {category.image && (
                <div className="category-card-media">
                  <img src={category.image} alt={category.label} loading="lazy" />
                  <div className="category-card-media-overlay" />
                  <span className="badge badge-gold category-card-badge">
                    {countByCategory(category.id)} Confirmed Dishes
                  </span>
                </div>
              )}
              <div className="category-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 className="display-heading" style={{ fontSize: '1.65rem' }}>
                    {category.label}
                  </h3>
                  <UtensilsCrossed size={18} color="var(--accent-gold)" />
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {category.description}
                </p>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--accent-flame)',
                    marginTop: '0.25rem',
                  }}
                >
                  Browse {category.label} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured & Popular Menu */}
      <section className="container section-spacing">
        <div className="section-header-row">
          <div>
            <span className="eyebrow">Confirmed Selection</span>
            <h2 className="display-heading section-title">Featured &amp; Popular Menu</h2>
          </div>
          <Link to="/menu" className="btn btn-secondary">
            <span>Full Menu &amp; Prices</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="menu-grid">
          {featuredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Restaurant Information & Ordering Policies */}
      <section className="container section-spacing" style={{ paddingTop: '1rem' }}>
        <div className="info-split">
          <div className="surface-card" style={{ padding: '1.8rem' }}>
            <span className="eyebrow">Restaurant Information</span>
            <h2 className="display-heading" style={{ fontSize: '2.1rem', marginBlock: '0.45rem 1rem' }}>
              Visit or Order Direct
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Freshly carved shawarma and charcoal grill prepared to order at our{' '}
              {RESTAURANT_INFO.cityRegion} kitchen.
            </p>

            <div className="info-row">
              <div className="info-icon-box">
                <MapPin size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>Kitchen Location</strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {RESTAURANT_INFO.address}
                </span>
              </div>
            </div>

            <div className="info-row">
              <div className="info-icon-box">
                <Phone size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>Direct Contact</strong>
                <a
                  href={RESTAURANT_INFO.phoneHref}
                  style={{
                    fontSize: '0.92rem',
                    fontWeight: 600,
                    color: 'var(--accent-gold)',
                    textDecoration: 'none',
                  }}
                >
                  {RESTAURANT_INFO.phone}
                </a>
              </div>
            </div>

            <div className="info-row">
              <div className="info-icon-box">
                <Clock size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>Opening Hours</strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {RESTAURANT_INFO.openingHours}
                </span>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: '1.8rem' }}>
            <span className="eyebrow">Transparent Checkout</span>
            <h2 className="display-heading" style={{ fontSize: '2.1rem', marginBlock: '0.45rem 1rem' }}>
              Payments &amp; Delivery
            </h2>

            <div className="info-row">
              <div className="info-icon-box">
                <Banknote size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>Cash on Delivery</strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Supported for all local orders with exact invoice breakdown.
                </span>
              </div>
            </div>

            <div className="info-row">
              <div className="info-icon-box">
                <QrCode size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                  UPI QR with Owner Verification
                </strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  UPI payments remain pending until verified manually by the restaurant owner.
                </span>
              </div>
            </div>

            <div className="info-row">
              <div className="info-icon-box">
                <Navigation size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                  Distance-Based Delivery Charges
                </strong>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {RESTAURANT_INFO.deliveryFeePolicy}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
