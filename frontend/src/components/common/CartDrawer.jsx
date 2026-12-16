import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import DishVisual from '../menu/DishVisual';
import './CartDrawer.css';

export default function CartDrawer() {
  const { items, subtotal, itemCount, isDrawerOpen, closeDrawer, updateQuantity, removeItem } =
    useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  const handleViewFullCart = () => {
    closeDrawer();
    navigate('/cart');
  };

  return (
    <div className="drawer-backdrop" onClick={closeDrawer} role="presentation">
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping cart drawer"
      >
        <div className="drawer-header">
          <div>
            <h2 className="display-heading" style={{ fontSize: '1.6rem' }}>
              Your Order
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {itemCount} {itemCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="btn-ghost btn"
            aria-label="Close cart"
            style={{ padding: '0.45rem' }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                paddingBlock: '3.5rem',
                color: 'var(--text-secondary)',
              }}
            >
              <ShoppingBag size={40} style={{ margin: '0 auto 1rem', color: 'var(--accent-gold)' }} />
              <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>Your cart is empty</p>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Explore our fresh shawarmas, charcoal grill chicken, and starters.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  closeDrawer();
                  navigate('/menu');
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.cartKey} className="drawer-item">
                <div className="drawer-item-img" style={{ overflow: 'hidden', borderRadius: '10px' }}>
                  <DishVisual
                    item={item}
                    compact
                    style={{ width: '68px', height: '68px', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.95rem' }}>{item.name}</strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cartKey)}
                      aria-label={`Remove ${item.name}`}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {(item.customization?.spiceLevel ||
                    item.customization?.garlicSauce ||
                    item.customization?.notes) && (
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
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
                        <Minus size={13} />
                      </button>
                      <span style={{ fontSize: '0.86rem', fontWeight: 600, minWidth: '18px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <strong style={{ color: 'var(--accent-gold)', fontSize: '0.95rem' }}>
                      ₹{item.price * item.quantity}
                    </strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '0.35rem',
                fontSize: '0.95rem',
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>₹{subtotal}</strong>
            </div>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Distance-based delivery charges will be calculated at checkout in Phase 2.
            </p>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <button type="button" className="btn btn-primary" onClick={handleCheckout}>
                <span>Proceed to Checkout</span>
                <ArrowRight size={17} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleViewFullCart}>
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
