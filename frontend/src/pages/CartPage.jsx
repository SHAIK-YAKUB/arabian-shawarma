import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import DishVisual from '../components/menu/DishVisual';

export default function CartPage() {
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <div className="container section-spacing" style={{ paddingTop: '2.5rem' }}>
      <div className="section-header-row">
        <div>
          <span className="eyebrow">Order Review</span>
          <h1 className="display-heading section-title">Shopping Cart</h1>
        </div>
        {items.length > 0 && (
          <button type="button" className="btn btn-ghost" onClick={clearCart}>
            <Trash2 size={16} />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="surface-card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <ShoppingBag size={46} style={{ margin: '0 auto 1rem', color: 'var(--accent-gold)' }} />
          <h2 className="display-heading" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Your Cart Is Empty
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Add items from our confirmed menu to calculate your subtotal and proceed to checkout.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Explore Menu
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gap: '1.5rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'grid', gap: '1rem', gridColumn: 'span 1' }}>
            {items.map((item) => (
              <div
                key={item.cartKey}
                className="surface-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '88px 1fr',
                  gap: '1rem',
                  padding: '1rem',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '88px',
                    height: '88px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <DishVisual
                    item={item}
                    compact
                    style={{ width: '88px', height: '88px', objectFit: 'cover' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div>
                      <h3 className="display-heading" style={{ fontSize: '1.35rem' }}>
                        {item.name}
                      </h3>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        ₹{item.price} each
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cartKey)}
                      style={{ color: 'var(--text-muted)' }}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {(item.customization?.spiceLevel ||
                    item.customization?.garlicSauce ||
                    item.customization?.notes) && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {[
                        item.customization.spiceLevel,
                        item.customization.garlicSauce,
                        item.customization.notes,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.25rem',
                    }}
                  >
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ minWidth: '22px', textAlign: 'center', fontWeight: 700 }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <strong style={{ fontSize: '1.1rem', color: 'var(--accent-gold)' }}>
                      ₹{item.price * item.quantity}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="surface-card" style={{ padding: '1.6rem' }}>
            <h2 className="display-heading" style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
              Bill Summary
            </h2>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingBlock: '0.65rem',
                borderBottom: '1px solid var(--border-dark)',
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Items ({itemCount})</span>
              <strong>₹{subtotal}</strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingBlock: '0.65rem',
                borderBottom: '1px solid var(--border-dark)',
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Delivery Charge</span>
              <span style={{ fontSize: '0.84rem', color: 'var(--accent-gold)' }}>
                Distance-based (TBD)
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingBlock: '1rem',
                fontSize: '1.15rem',
              }}
            >
              <strong>Item Subtotal</strong>
              <strong style={{ color: 'var(--accent-gold)' }}>₹{subtotal}</strong>
            </div>

            <div className="notice-banner" style={{ marginBottom: '1.25rem' }}>
              <Info size={17} />
              <span>
                Final delivery charge depends on customer distance and will be calculated once
                backend distance rules are configured.
              </span>
            </div>

            <div style={{ display: 'grid', gap: '0.7rem' }}>
              <Link to="/checkout" className="btn btn-primary">
                <span>Proceed to Checkout</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/menu" className="btn btn-secondary">
                Add More Items
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
