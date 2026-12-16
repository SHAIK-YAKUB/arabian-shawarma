import { useMemo, useState } from 'react';
import { BellRing, Search, Truck, History } from 'lucide-react';
import { RESTAURANT_INFO } from '../../config/restaurantInfo';
import {
  isOrderActive,
  isOrderNew,
  normalizeStatus,
} from '../../utils/adminAnalytics';
import PriorityOrderCard from './PriorityOrderCard';
import AdminEmptyState from './AdminEmptyState';

export default function AdminOrdersView({
  orders,
  loading,
  actionBusyId,
  apiUnavailable,
  onOrderStatusChange,
  onNavigateTab,
  onRetry,
  initialStage = 'all',
}) {
  const [stageFilter, setStageFilter] = useState(initialStage);
  const [searchQuery, setSearchQuery] = useState('');

  // Keep NEW priority orders at the top of the active queue
  const activeOrders = useMemo(() => {
    return orders
      .filter(isOrderActive)
      .sort((a, b) => {
        const aNew = isOrderNew(a) ? 0 : 1;
        const bNew = isOrderNew(b) ? 0 : 1;
        if (aNew !== bNew) return aNew - bNew;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [orders]);

  const newPriorityCount = useMemo(
    () => activeOrders.filter(isOrderNew).length,
    [activeOrders]
  );

  const kitchenCount = useMemo(
    () =>
      activeOrders.filter((o) =>
        ['ACCEPTED', 'PREPARING', 'READY'].includes(normalizeStatus(o.orderStatus))
      ).length,
    [activeOrders]
  );

  const deliveryCount = useMemo(
    () =>
      activeOrders.filter((o) => normalizeStatus(o.orderStatus) === 'OUT_FOR_DELIVERY')
        .length,
    [activeOrders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeOrders.filter((order) => {
      const status = normalizeStatus(order.orderStatus);
      const matchesStage =
        stageFilter === 'all' ||
        (stageFilter === 'new' && status === 'NEW') ||
        (stageFilter === 'kitchen' &&
          ['ACCEPTED', 'PREPARING', 'READY'].includes(status)) ||
        (stageFilter === 'delivery' && status === 'OUT_FOR_DELIVERY');

      const matchesQuery =
        !q ||
        order.orderReference.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        String(order.phone || '').toLowerCase().includes(q) ||
        String(order.deliveryLocation || '').toLowerCase().includes(q);

      return matchesStage && matchesQuery;
    });
  }, [activeOrders, stageFilter, searchQuery]);

  if (apiUnavailable && orders.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Unable to Load Live Orders"
        description="The Spring Boot backend is currently unreachable. Retry once the API server is online."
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
            marginBottom: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {[
              { id: 'all', label: `All Active (${activeOrders.length})` },
              { id: 'new', label: `New Priority (${newPriorityCount})` },
              { id: 'kitchen', label: `Kitchen (${kitchenCount})` },
              { id: 'delivery', label: `Out for Delivery (${deliveryCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`category-tab ${stageFilter === tab.id ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                onClick={() => setStageFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="search-box" style={{ minWidth: '220px', maxWidth: '300px' }}>
            <Search size={15} />
            <input
              type="search"
              className="input-field"
              style={{ paddingBlock: '0.58rem', fontSize: '0.86rem' }}
              placeholder="Ref, name, phone, area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {initialStage === 'delivery' && (
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Truck size={15} color="var(--accent-gold)" />
            <span>{RESTAURANT_INFO.deliveryFeePolicy}</span>
          </p>
        )}
      </div>

      {loading && orders.length === 0 ? (
        <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Loading active orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="surface-card admin-empty-card">
          <div className="admin-empty-icon">
            <BellRing size={24} />
          </div>
          <h3 className="display-heading" style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>
            No Active Orders in This View
          </h3>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              maxWidth: '48ch',
              marginInline: 'auto',
            }}
          >
            {orders.length > 0 && activeOrders.length === 0
              ? `All ${orders.length} order(s) in the database are currently completed (DELIVERED) or rejected. View them in Order History.`
              : 'There are currently no active orders matching this filter.'}
          </p>
          {orders.length > 0 && onNavigateTab && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: '1.15rem' }}
              onClick={() => onNavigateTab('history')}
            >
              <History size={15} />
              <span>Open Order History ({orders.length})</span>
            </button>
          )}
        </div>
      ) : (
        <div className="admin-order-list">
          {filteredOrders.map((order) => (
            <PriorityOrderCard
              key={order.id}
              order={order}
              busy={actionBusyId === `order-${order.id}`}
              onOrderStatusChange={onOrderStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
