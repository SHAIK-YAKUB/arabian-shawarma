import { useMemo, useState } from 'react';
import { QrCode, Banknote, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { formatInr } from '../../utils/adminAnalytics';
import AdminEmptyState from './AdminEmptyState';

export default function AdminPaymentsView({
  orders,
  actionBusyId,
  apiUnavailable,
  onPaymentStatusChange,
  onRetry,
}) {
  const [upiFilter, setUpiFilter] = useState('pending');
  const [codFilter, setCodFilter] = useState('pending');

  const upiOrders = useMemo(
    () => orders.filter((o) => o.paymentMethod === 'UPI_QR'),
    [orders]
  );
  const codOrders = useMemo(
    () => orders.filter((o) => o.paymentMethod === 'COD'),
    [orders]
  );

  const visibleUpi = useMemo(() => {
    if (upiFilter === 'pending') {
      return upiOrders.filter((o) => o.paymentStatus === 'PAYMENT_VERIFICATION_PENDING');
    }
    if (upiFilter === 'verified') {
      return upiOrders.filter((o) => o.paymentStatus === 'VERIFIED');
    }
    if (upiFilter === 'rejected') {
      return upiOrders.filter((o) => o.paymentStatus === 'REJECTED');
    }
    return upiOrders;
  }, [upiOrders, upiFilter]);

  const visibleCod = useMemo(() => {
    if (codFilter === 'pending') {
      return codOrders.filter((o) => o.paymentStatus === 'PENDING_COLLECTION');
    }
    if (codFilter === 'collected') {
      return codOrders.filter((o) => o.paymentStatus === 'COLLECTED');
    }
    return codOrders;
  }, [codOrders, codFilter]);

  if (apiUnavailable && orders.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Payment Verification Queue Unavailable"
        description="Connect the Spring Boot backend to review UPI UTRs and Cash on Delivery collections."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="admin-payments-split">
      {/* SECTION 1: UPI QR MANUAL VERIFICATION */}
      <section className="surface-card admin-payment-col">
        <div className="admin-subhead-row" style={{ marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="info-icon-box">
              <QrCode size={18} />
            </div>
            <div>
              <h2 className="display-heading" style={{ fontSize: '1.55rem' }}>
                UPI QR Verification
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Verify UTRs in your PhonePe / bank app before confirming.
              </p>
            </div>
          </div>
          <span className="badge badge-warning">
            {upiOrders.filter((o) => o.paymentStatus === 'PAYMENT_VERIFICATION_PENDING').length}{' '}
            Pending
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
          {[
            { id: 'pending', label: 'Pending' },
            { id: 'verified', label: 'Verified' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'all', label: `All (${upiOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`category-tab ${upiFilter === tab.id ? 'active' : ''}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
              onClick={() => setUpiFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visibleUpi.length === 0 ? (
          <AdminEmptyState
            icon={QrCode}
            title="No UPI Records in This View"
            description="UPI QR orders awaiting or completing manual verification will show here."
          />
        ) : (
          <div className="admin-order-list">
            {visibleUpi.map((order) => {
              const busy = actionBusyId === `pay-${order.id}`;
              return (
                <article key={order.id} className="surface-card admin-order-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div>
                      <strong>{order.orderReference}</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {order.customerName} • {order.phone}
                      </p>
                      <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        className={`badge ${
                          order.paymentStatus === 'VERIFIED'
                            ? 'badge-success'
                            : order.paymentStatus === 'REJECTED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {order.paymentStatus.replace(/_/g, ' ')}
                      </span>
                      <strong style={{ display: 'block', marginTop: '0.35rem', color: 'var(--accent-gold)' }}>
                        {formatInr(order.totalAmount)}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-utr-box">
                    <span>Submitted UTR / Ref:</span>
                    <strong>{order.transactionReference || 'Not Provided'}</strong>
                  </div>

                  {order.verifiedAt && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={13} />
                      Verified at {new Date(order.verifiedAt).toLocaleString('en-IN')}
                    </span>
                  )}

                  {order.paymentStatus === 'PAYMENT_VERIFICATION_PENDING' ? (
                    <div className="admin-touch-actions">
                      <button
                        type="button"
                        disabled={busy}
                        className="btn btn-primary"
                        onClick={() => onPaymentStatusChange(order.id, 'VERIFIED')}
                      >
                        <CheckCircle2 size={16} />
                        <span>{busy ? 'Saving...' : 'Confirm Payment Received'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="btn btn-danger-outline"
                        onClick={() => onPaymentStatusChange(order.id, 'REJECTED')}
                      >
                        <XCircle size={16} />
                        <span>Reject UTR</span>
                      </button>
                    </div>
                  ) : (
                    <div className="admin-touch-actions">
                      <button
                        type="button"
                        disabled={busy}
                        className="btn btn-secondary"
                        onClick={() =>
                          onPaymentStatusChange(order.id, 'PAYMENT_VERIFICATION_PENDING')
                        }
                      >
                        Reset to Pending Verification
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: CASH ON DELIVERY (COD) */}
      <section className="surface-card admin-payment-col">
        <div className="admin-subhead-row" style={{ marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="info-icon-box">
              <Banknote size={18} />
            </div>
            <div>
              <h2 className="display-heading" style={{ fontSize: '1.55rem' }}>
                Cash on Delivery (COD)
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Track cash due upon doorstep delivery and confirm collection.
              </p>
            </div>
          </div>
          <span className="badge badge-gold">
            {codOrders.filter((o) => o.paymentStatus === 'PENDING_COLLECTION').length} Due
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
          {[
            { id: 'pending', label: 'Pending Collection' },
            { id: 'collected', label: 'Collected' },
            { id: 'all', label: `All (${codOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`category-tab ${codFilter === tab.id ? 'active' : ''}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
              onClick={() => setCodFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visibleCod.length === 0 ? (
          <AdminEmptyState
            icon={Banknote}
            title="No COD Orders in This View"
            description="Cash on Delivery orders and collected cash records will appear here."
          />
        ) : (
          <div className="admin-order-list">
            {visibleCod.map((order) => {
              const busy = actionBusyId === `pay-${order.id}`;
              return (
                <article key={order.id} className="surface-card admin-order-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div>
                      <strong>{order.orderReference}</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {order.customerName} • {order.phone}
                      </p>
                      <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        Order Status: {order.orderStatus.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        className={`badge ${
                          order.paymentStatus === 'COLLECTED' ? 'badge-success' : 'badge-gold'
                        }`}
                      >
                        {order.paymentStatus.replace(/_/g, ' ')}
                      </span>
                      <strong style={{ display: 'block', marginTop: '0.35rem', color: 'var(--accent-gold)' }}>
                        {formatInr(order.totalAmount)}
                      </strong>
                    </div>
                  </div>

                  {order.verifiedAt && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={13} />
                      Collected at {new Date(order.verifiedAt).toLocaleString('en-IN')}
                    </span>
                  )}

                  {order.paymentStatus === 'PENDING_COLLECTION' && (
                    <div className="admin-touch-actions">
                      <button
                        type="button"
                        disabled={busy}
                        className="btn btn-primary"
                        onClick={() => onPaymentStatusChange(order.id, 'COLLECTED')}
                      >
                        <CheckCircle2 size={16} />
                        <span>{busy ? 'Saving...' : 'Mark Cash Collected'}</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
