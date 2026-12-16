import { useMemo, useState } from 'react';
import { Users, History, Search, ChevronDown, ChevronUp, Phone, MapPin } from 'lucide-react';
import {
  buildCustomerDirectory,
  formatInr,
  isOrderDelivered,
  isOrderRejected,
  normalizeStatus,
} from '../../utils/adminAnalytics';
import AdminEmptyState from './AdminEmptyState';

export default function AdminCustomersView({
  orders,
  apiUnavailable,
  onRetry,
  initialSubView = 'customers',
}) {
  const [subView, setSubView] = useState(initialSubView);
  const [searchQuery, setSearchQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState('all');
  const [expandedCustomerKey, setExpandedCustomerKey] = useState(null);

  const customers = useMemo(() => buildCustomerDirectory(orders), [orders]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.deliveryLocation || '').toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const historyOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        historyFilter === 'all' ||
        (historyFilter === 'delivered' && isOrderDelivered(order)) ||
        (historyFilter === 'rejected' && isOrderRejected(order));
      const matchesQuery =
        !q ||
        order.orderReference.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        String(order.phone || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, historyFilter, searchQuery]);

  if (apiUnavailable && orders.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Customer & Order History Unavailable"
        description="Connect the Spring Boot backend API to browse customer order records."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="admin-section-stack">
      <div className="surface-card" style={{ padding: '1.1rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`category-tab ${subView === 'customers' ? 'active' : ''}`}
              onClick={() => setSubView('customers')}
            >
              <Users size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
              Customers ({customers.length})
            </button>
            <button
              type="button"
              className={`category-tab ${subView === 'history' ? 'active' : ''}`}
              onClick={() => setSubView('history')}
            >
              <History size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
              All Order History ({orders.length})
            </button>
          </div>

          <div className="search-box" style={{ minWidth: '220px', maxWidth: '320px' }}>
            <Search size={15} />
            <input
              type="search"
              className="input-field"
              style={{ paddingBlock: '0.58rem', fontSize: '0.86rem' }}
              placeholder={
                subView === 'customers' ? 'Search name, phone, area...' : 'Search ref, name, phone...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {subView === 'history' && (
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
            {[
              { id: 'all', label: 'All Orders' },
              { id: 'delivered', label: 'Delivered' },
              { id: 'rejected', label: 'Rejected' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`category-tab ${historyFilter === f.id ? 'active' : ''}`}
                style={{ padding: '0.38rem 0.85rem', fontSize: '0.78rem' }}
                onClick={() => setHistoryFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {subView === 'customers' ? (
        filteredCustomers.length === 0 ? (
          <AdminEmptyState
            icon={Users}
            title="No Customer Records Found"
            description="Guest customer profiles are built automatically from incoming orders."
          />
        ) : (
          <div className="admin-order-list">
            {filteredCustomers.map((cust) => {
              const isExpanded = expandedCustomerKey === cust.key;
              return (
                <article key={cust.key} className="surface-card admin-order-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: '1.05rem' }}>{cust.customerName}</strong>
                      <div className="admin-order-meta">
                        <a href={`tel:${cust.phone}`} className="admin-phone-link">
                          <Phone size={13} />
                          <span>{cust.phone}</span>
                        </a>
                        <span>•</span>
                        <span>
                          Last order:{' '}
                          {new Date(cust.lastOrderAt).toLocaleDateString('en-IN', {
                            dateStyle: 'medium',
                          })}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={14} color="var(--accent-flame)" />
                        <span>
                          {cust.deliveryLocation} — {cust.streetAddress}
                        </span>
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-gold">{cust.orderCount} order(s)</span>
                      <strong style={{ display: 'block', marginTop: '0.35rem', color: 'var(--accent-gold)', fontSize: '1.05rem' }}>
                        {formatInr(cust.totalSpent)} spent
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ alignSelf: 'flex-start', padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
                    onClick={() =>
                      setExpandedCustomerKey(isExpanded ? null : cust.key)
                    }
                  >
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    <span>{isExpanded ? 'Hide Order History' : `View ${cust.orders.length} Order(s)`}</span>
                  </button>

                  {isExpanded && (
                    <div className="admin-items-list" style={{ marginTop: '0.25rem' }}>
                      {cust.orders.map((order) => (
                        <div
                          key={order.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap',
                            paddingBlock: '0.45rem',
                            borderBottom: '1px solid var(--border-dark)',
                          }}
                        >
                          <div>
                            <strong style={{ fontSize: '0.86rem' }}>{order.orderReference}</strong>
                            <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {new Date(order.createdAt).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}{' '}
                              • {(order.items || []).map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="badge badge-info">{order.orderStatus.replace(/_/g, ' ')}</span>
                            <strong style={{ color: 'var(--accent-gold)' }}>
                              {formatInr(order.totalAmount)}
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )
      ) : historyOrders.length === 0 ? (
        <AdminEmptyState
          icon={History}
          title="No Matching Order History"
          description="Submitted orders matching your filter will appear here."
        />
      ) : (
        <div className="admin-order-list">
          {historyOrders.map((order) => (
            <article key={order.id} className="surface-card admin-order-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div>
                  <strong>{order.orderReference}</strong>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {order.customerName} ({order.phone}) •{' '}
                    {new Date(order.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span
                    className={`badge ${
                      normalizeStatus(order.orderStatus) === 'DELIVERED'
                        ? 'badge-success'
                        : normalizeStatus(order.orderStatus) === 'REJECTED'
                        ? 'badge-danger'
                        : 'badge-info'
                    }`}
                  >
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                  <span className="badge badge-gold">
                    {order.paymentMethod === 'UPI_QR' ? 'UPI QR' : 'COD'} •{' '}
                    {order.paymentStatus.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {(order.items || []).map((i) => `${i.quantity}× ${i.itemName}`).join(', ')}
              </p>
              <strong style={{ color: 'var(--accent-gold)' }}>
                Total: {formatInr(order.totalAmount)}
              </strong>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
