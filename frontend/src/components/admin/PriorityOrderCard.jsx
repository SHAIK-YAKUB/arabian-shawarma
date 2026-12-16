import {
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  Navigation,
  Clock,
  ChefHat,
  Truck,
  PackageCheck,
} from 'lucide-react';
import { formatInr } from '../../utils/adminAnalytics';

const STATUS_BADGE_MAP = {
  NEW: 'badge-flame',
  ACCEPTED: 'badge-gold',
  PREPARING: 'badge-warning',
  READY: 'badge-info',
  OUT_FOR_DELIVERY: 'badge-info',
  DELIVERED: 'badge-success',
  REJECTED: 'badge-danger',
};

const PAYMENT_BADGE_MAP = {
  VERIFIED: 'badge-success',
  COLLECTED: 'badge-success',
  REJECTED: 'badge-danger',
  PAYMENT_VERIFICATION_PENDING: 'badge-warning',
  PENDING_COLLECTION: 'badge-gold',
};

export default function PriorityOrderCard({
  order,
  busy = false,
  onOrderStatusChange,
  mode = 'orders',
}) {
  const isNew = order.orderStatus === 'NEW';
  const statusBadgeClass = STATUS_BADGE_MAP[order.orderStatus] || 'badge-info';
  const paymentBadgeClass = PAYMENT_BADGE_MAP[order.paymentStatus] || 'badge-warning';

  return (
    <article
      className={`surface-card admin-order-card ${isNew ? 'admin-order-priority' : ''}`}
    >
      <div className="admin-order-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            {isNew && (
              <span className="priority-pulse-pill">
                <span className="priority-dot" />
                NEW INCOMING
              </span>
            )}
            <strong style={{ fontSize: '1.06rem', letterSpacing: '0.02em' }}>
              {order.orderReference}
            </strong>
          </div>

          <div className="admin-order-meta">
            <span>
              <Clock size={13} />
              {new Date(order.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            <span>•</span>
            <strong style={{ color: 'var(--text-primary)' }}>{order.customerName}</strong>
            <a href={`tel:${order.phone}`} className="admin-phone-link">
              <Phone size={13} />
              <span>{order.phone}</span>
            </a>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
          <span className={`badge ${statusBadgeClass}`}>
            {order.orderStatus.replace(/_/g, ' ')}
          </span>
          <strong style={{ fontSize: '1.15rem', color: 'var(--accent-gold)' }}>
            {formatInr(order.totalAmount)}
          </strong>
        </div>
      </div>

      {/* Address & Delivery Location */}
      <div className="admin-address-box">
        <div className="admin-address-row">
          <Navigation size={14} color="var(--accent-gold)" />
          <span>
            <strong>{order.deliveryLocation}</strong>
          </span>
        </div>
        <div className="admin-address-row">
          <MapPin size={14} color="var(--accent-flame)" />
          <span>
            {order.streetAddress}
            {order.landmark ? ` (Landmark: ${order.landmark})` : ''}
          </span>
        </div>
      </div>

      {/* Ordered Items */}
      {mode !== 'delivery-compact' && (
        <div className="admin-items-list">
          {(order.items || []).map((item, idx) => (
            <div key={`${item.slug || item.itemName}-${idx}`} className="admin-item-row">
              <span>
                <strong>{item.quantity}×</strong> {item.itemName}
                {item.customizationNote ? (
                  <small style={{ color: 'var(--text-muted)', marginLeft: '0.4rem' }}>
                    ({item.customizationNote})
                  </small>
                ) : null}
              </span>
              <span>{formatInr(item.lineTotal)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Payment Line */}
      <div className="admin-order-foot">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {order.paymentMethod === 'UPI_QR' ? 'UPI QR' : 'Cash on Delivery'}
          </span>
          <span className={`badge ${paymentBadgeClass}`}>
            {order.paymentStatus.replace(/_/g, ' ')}
          </span>
          {order.transactionReference && (
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)' }}>
              UTR: <strong>{order.transactionReference}</strong>
            </span>
          )}
        </div>
        {order.deliveryChargeTemporary && (
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Delivery fee: {formatInr(order.deliveryCharge)} (temp)
          </span>
        )}
      </div>

      {/* Large Touch-Friendly Actions */}
      <div className="admin-touch-actions">
        {order.orderStatus === 'NEW' && (
          <>
            <button
              type="button"
              disabled={busy}
              className="btn btn-primary"
              onClick={() => onOrderStatusChange(order.id, 'ACCEPTED')}
            >
              <CheckCircle2 size={17} />
              <span>{busy ? 'Updating...' : 'Accept Order'}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              className="btn btn-danger-outline"
              onClick={() => onOrderStatusChange(order.id, 'REJECTED')}
            >
              <XCircle size={17} />
              <span>Reject Order</span>
            </button>
          </>
        )}

        {order.orderStatus === 'ACCEPTED' && (
          <>
            <button
              type="button"
              disabled={busy}
              className="btn btn-primary"
              onClick={() => onOrderStatusChange(order.id, 'PREPARING')}
            >
              <ChefHat size={17} />
              <span>Start Preparing</span>
            </button>
            <button
              type="button"
              disabled={busy}
              className="btn btn-danger-outline"
              onClick={() => onOrderStatusChange(order.id, 'REJECTED')}
            >
              <XCircle size={17} />
              <span>Reject</span>
            </button>
          </>
        )}

        {order.orderStatus === 'PREPARING' && (
          <>
            <button
              type="button"
              disabled={busy}
              className="btn btn-primary"
              onClick={() => onOrderStatusChange(order.id, 'READY')}
            >
              <PackageCheck size={17} />
              <span>Mark Ready</span>
            </button>
            <button
              type="button"
              disabled={busy}
              className="btn btn-secondary"
              onClick={() => onOrderStatusChange(order.id, 'OUT_FOR_DELIVERY')}
            >
              <Truck size={17} />
              <span>Dispatch Delivery</span>
            </button>
          </>
        )}

        {order.orderStatus === 'READY' && (
          <button
            type="button"
            disabled={busy}
            className="btn btn-primary"
            onClick={() => onOrderStatusChange(order.id, 'OUT_FOR_DELIVERY')}
          >
            <Truck size={17} />
            <span>Out for Delivery</span>
          </button>
        )}

        {order.orderStatus === 'OUT_FOR_DELIVERY' && (
          <button
            type="button"
            disabled={busy}
            className="btn btn-primary"
            onClick={() => onOrderStatusChange(order.id, 'DELIVERED')}
          >
            <CheckCircle2 size={17} />
            <span>Mark Delivered</span>
          </button>
        )}
      </div>
    </article>
  );
}
