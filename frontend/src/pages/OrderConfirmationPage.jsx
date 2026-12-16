import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Search,
  MapPin,
  Navigation,
  Phone,
  User,
  Info,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { guestOrderService } from '../services/guestOrderService';

export default function OrderConfirmationPage() {
  const { orderRef } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [lookupRef, setLookupRef] = useState(orderRef || '');
  const [lookupPhone, setLookupPhone] = useState(location.state?.verifiedPhone || '');
  const [order, setOrder] = useState(() => location.state?.order || null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (orderRef && location.state?.verifiedPhone) {
      setLoading(true);
      setErrorMessage('');
      guestOrderService
        .getOrderByReference(orderRef, location.state.verifiedPhone)
        .then((found) => setOrder(found))
        .catch((err) => {
          if (!location.state?.order) {
            setOrder(null);
            setErrorMessage(err.message);
          }
        })
        .finally(() => setLoading(false));
    } else if (location.state?.order?.orderReference === orderRef) {
      setOrder(location.state.order);
      setErrorMessage('');
    } else if (!orderRef) {
      setOrder(null);
      setErrorMessage('');
    }
  }, [orderRef, location.state]);

  const handleRefreshOrderStatus = async () => {
    if (!order?.orderReference || !lookupPhone.trim()) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const fresh = await guestOrderService.getOrderByReference(order.orderReference, lookupPhone.trim());
      setOrder(fresh);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to refresh order status.');
    } finally {
      setLoading(false);
    }
  };

  const handleLookupSubmit = async (e) => {
    e.preventDefault();
    const cleanedRef = lookupRef.trim().toUpperCase();
    const cleanedPhone = lookupPhone.trim();
    if (!cleanedRef || !cleanedPhone) {
      setErrorMessage('Please enter both your Order Reference and Mobile Number.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      const found = await guestOrderService.getOrderByReference(cleanedRef, cleanedPhone);
      setOrder(found);
      if (orderRef !== cleanedRef) {
        navigate(`/order-confirmation/${encodeURIComponent(cleanedRef)}`, {
          replace: true,
          state: { order: found, verifiedPhone: cleanedPhone },
        });
      }
    } catch (err) {
      setOrder(null);
      setErrorMessage(err.message || 'Unable to verify order details.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRef = async () => {
    if (!order?.orderReference || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(order.orderReference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const formatPaymentBadge = (paymentStatus) => {
    if (paymentStatus === 'VERIFIED' || paymentStatus === 'COLLECTED') return 'badge-success';
    if (paymentStatus === 'REJECTED') return 'badge-flame';
    return 'badge-warning';
  };

  return (
    <div className="container section-spacing" style={{ paddingTop: '2.5rem', maxWidth: '860px' }}>
      <span className="eyebrow">Guest Order Confirmation &amp; Lookup</span>
      <h1 className="display-heading section-title" style={{ marginBottom: '1.25rem' }}>
        {order ? 'Order Confirmation' : 'Track Your Order'}
      </h1>

      {/* Protected Reference + Phone Verification Lookup */}
      <form
        onSubmit={handleLookupSubmit}
        className="surface-card"
        style={{
          padding: '1.15rem',
          display: 'grid',
          gap: '0.75rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          marginBottom: '1.5rem',
          alignItems: 'end',
        }}
      >
        <div>
          <label className="custom-label" htmlFor="lookup-ref">
            Order Reference
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.9rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              id="lookup-ref"
              type="text"
              required
              className="input-field"
              style={{ paddingLeft: '2.5rem', textTransform: 'uppercase' }}
              placeholder="AS-261215-XXXX"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="custom-label" htmlFor="lookup-phone">
            Mobile Number (Verification)
          </label>
          <input
            id="lookup-phone"
            type="tel"
            required
            className="input-field"
            placeholder="Mobile used at checkout"
            value={lookupPhone}
            onChange={(e) => setLookupPhone(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ height: '46px' }}>
          <span>{loading ? 'Checking...' : 'View Confirmation'}</span>
          <ArrowRight size={16} />
        </button>
      </form>

      {errorMessage && (
        <div
          className="notice-banner"
          role="alert"
          style={{
            marginBottom: '1.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.35)',
          }}
        >
          <AlertCircle size={18} style={{ color: '#fca5a5' }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {!loading && !order && orderRef && !errorMessage && (
        <div className="notice-banner" style={{ marginBottom: '1.5rem' }}>
          <Info size={18} />
          <div>
            For your privacy, please enter the <strong>mobile number</strong> used during checkout
            above to view order <strong>{orderRef}</strong>.
          </div>
        </div>
      )}

      {!loading && order && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <section className="surface-card" style={{ padding: '1.6rem' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                paddingBottom: '1.15rem',
                borderBottom: '1px solid var(--border-dark)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem' }}>
                  <CheckCircle2 size={20} color="var(--status-success)" />
                  <span style={{ fontSize: '0.84rem', color: 'var(--accent-gold)', fontWeight: 600 }}>
                    CONFIRMED ORDER REFERENCE
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <h2 className="display-heading" style={{ fontSize: '2.1rem' }}>
                    {order.orderReference}
                  </h2>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                    onClick={handleCopyRef}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy Ref'}</span>
                  </button>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Placed on {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.45rem' }}>
                <span className={`badge ${formatPaymentBadge(order.paymentStatus)}`}>
                  <Clock size={12} />
                  {String(order.paymentStatus).replace(/_/g, ' ')}
                </span>
                <span className="badge badge-gold">
                  ORDER: {String(order.orderStatus).replace(/_/g, ' ')}
                </span>
                {lookupPhone.trim() && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: '0.28rem 0.65rem', fontSize: '0.76rem' }}
                    onClick={handleRefreshOrderStatus}
                    disabled={loading}
                  >
                    <RefreshCw size={13} />
                    <span>{loading ? 'Refreshing...' : 'Refresh Status'}</span>
                  </button>
                )}
              </div>
            </div>

            {order.paymentMethod === 'UPI_QR' &&
              order.paymentStatus === 'PAYMENT_VERIFICATION_PENDING' && (
                <div
                  className="notice-banner"
                  style={{
                    marginTop: '1.1rem',
                    background: 'rgba(234, 179, 8, 0.09)',
                    borderColor: 'rgba(234, 179, 8, 0.34)',
                  }}
                >
                  <Clock size={18} style={{ color: '#facc15' }} />
                  <div>
                    <strong>PAYMENT VERIFICATION PENDING:</strong> Submitted UTR{' '}
                    <strong>{order.transactionReference}</strong>. Payment is not verified
                    automatically — the restaurant owner will confirm receipt manually.
                  </div>
                </div>
              )}

            <div
              style={{
                display: 'grid',
                gap: '1rem',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                marginTop: '1.25rem',
                paddingBottom: '1.25rem',
                borderBottom: '1px solid var(--border-dark)',
              }}
            >
              <div>
                <span className="custom-label" style={{ marginBottom: '0.35rem' }}>
                  <User size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                  Customer
                </span>
                <p style={{ fontWeight: 600 }}>{order.customerName}</p>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  <Phone size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                  {order.maskedPhone}
                </p>
              </div>

              <div>
                <span className="custom-label" style={{ marginBottom: '0.35rem' }}>
                  <Navigation size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                  Delivery Location &amp; Address
                </span>
                <p style={{ fontWeight: 600 }}>{order.deliveryLocation}</p>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  <MapPin size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                  {order.streetAddress}
                  {order.landmark ? ` (${order.landmark})` : ''}
                </p>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <span className="custom-label">Ordered Items</span>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.slug || item.menuItemId}-${idx}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.92rem',
                    }}
                  >
                    <span>
                      {item.itemName} × {item.quantity}
                    </span>
                    <strong>₹{Number(item.lineTotal).toFixed(0)}</strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gap: '0.45rem',
                  marginTop: '1rem',
                  paddingTop: '0.9rem',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal</span>
                  <span>₹{Number(order.subtotal).toFixed(0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Delivery Charge</span>
                  <span>
                    ₹{Number(order.deliveryCharge).toFixed(0)}{' '}
                    {order.deliveryChargeTemporary && (
                      <small style={{ color: 'var(--accent-gold)' }}>(Temporary)</small>
                    )}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', marginTop: '0.2rem' }}>
                  <strong>Total Payable</strong>
                  <strong style={{ color: 'var(--accent-gold)' }}>
                    ₹{Number(order.totalAmount).toFixed(0)}
                  </strong>
                </div>
              </div>

              {order.deliveryChargeNote && (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.65rem' }}>
                  {order.deliveryChargeNote}
                </p>
              )}
            </div>
          </section>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link to="/menu" className="btn btn-primary">
              Order More Food
            </Link>
            <Link to="/" className="btn btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
