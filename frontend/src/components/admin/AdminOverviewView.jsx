import {
  IndianRupee,
  ShoppingBag,
  BellRing,
  Flame,
  CheckCircle2,
  ArrowRight,
  Clock,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import {
  formatInr,
  computeTopDishes,
  buildRecentActivity,
  isOrderNew,
} from '../../utils/adminAnalytics';
import PriorityOrderCard from './PriorityOrderCard';
import AdminEmptyState from './AdminEmptyState';

export default function AdminOverviewView({
  orders,
  metrics,
  loading,
  actionBusyId,
  apiUnavailable,
  onOrderStatusChange,
  onNavigateTab,
  onRetry,
}) {
  const newIncomingOrders = orders.filter(isOrderNew);
  const topDishes = computeTopDishes(orders).slice(0, 4);
  const recentEvents = buildRecentActivity(orders).slice(0, 6);

  if (apiUnavailable && orders.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Backend Order Service Unavailable"
        description="Could not reach the Spring Boot API to load live orders or sales figures. Start the backend server and retry."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="admin-section-stack">
      {/* 5 Key Business KPI Cards */}
      <div className="admin-kpi-grid-5">
        <div className="surface-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span>Today&apos;s Sales</span>
            <IndianRupee size={16} color="var(--accent-gold)" />
          </div>
          <span className="admin-kpi-value">{formatInr(metrics.todaysSales)}</span>
          <span className="admin-kpi-sub">
            {metrics.todaysOrderCount} order(s) today
          </span>
        </div>

        <div className="surface-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span>Total Orders</span>
            <ShoppingBag size={16} color="var(--text-secondary)" />
          </div>
          <span className="admin-kpi-value">{metrics.totalOrders}</span>
          <span className="admin-kpi-sub">
            Lifetime revenue {formatInr(metrics.totalRevenue)}
          </span>
        </div>

        <div
          className={`surface-card admin-kpi-card ${metrics.newCount > 0 ? 'kpi-alert-flame' : ''}`}
          onClick={() => onNavigateTab('orders')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateTab('orders')}
          style={{ cursor: 'pointer' }}
        >
          <div className="admin-kpi-head">
            <span>New Orders</span>
            <BellRing size={16} color="var(--accent-flame)" />
          </div>
          <span className="admin-kpi-value">{metrics.newCount}</span>
          <span className="badge badge-flame" style={{ alignSelf: 'flex-start' }}>
            {metrics.newCount > 0 ? 'Needs Action Now' : 'All Caught Up'}
          </span>
        </div>

        <div className="surface-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span>Active Orders</span>
            <Flame size={16} color="#facc15" />
          </div>
          <span className="admin-kpi-value">{metrics.inProgressTotal}</span>
          <span className="admin-kpi-sub">
            {metrics.activeCount} in kitchen / delivery
          </span>
        </div>

        <div
          className="surface-card admin-kpi-card"
          onClick={() => onNavigateTab('history')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigateTab('history')}
          style={{ cursor: 'pointer' }}
        >
          <div className="admin-kpi-head">
            <span>Completed</span>
            <CheckCircle2 size={16} color="var(--status-success)" />
          </div>
          <span className="admin-kpi-value">{metrics.completedCount}</span>
          <span className="admin-kpi-sub">
            {metrics.rejectedCount} rejected • View history
          </span>
        </div>
      </div>

      {/* Priority Alert Bar for Pending UPI Verifications */}
      {metrics.pendingUpiCount > 0 && (
        <div className="surface-card admin-attention-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CreditCard size={20} color="#facc15" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                {metrics.pendingUpiCount} UPI Payment(s) Awaiting Manual Verification
              </strong>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Confirm incoming UTR references in your PhonePe/UPI app before marking Paid.
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigateTab('payments')}
          >
            <span>Review UPI Queue</span>
            <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Priority Incoming New Orders */}
      <section>
        <div className="admin-subhead-row">
          <div>
            <h2 className="display-heading" style={{ fontSize: '1.75rem' }}>
              Incoming New Orders
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Accept or reject newly placed guest orders immediately.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigateTab('orders')}
          >
            <span>View All Active Orders</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {loading && orders.length === 0 ? (
          <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading live incoming orders...</p>
          </div>
        ) : newIncomingOrders.length === 0 ? (
          <AdminEmptyState
            icon={BellRing}
            title="No New Incoming Orders"
            description="New guest orders will appear here with instant Accept and Reject controls as soon as they are placed."
          />
        ) : (
          <div className="admin-order-list">
            {newIncomingOrders.map((order) => (
              <PriorityOrderCard
                key={order.id}
                order={order}
                busy={actionBusyId === `order-${order.id}`}
                onOrderStatusChange={onOrderStatusChange}
              />
            ))}
          </div>
        )}
      </section>

      {/* Two-Column Overview Insights: Top Dishes + Recent Activity */}
      <div className="admin-two-col">
        <section className="surface-card" style={{ padding: '1.3rem' }}>
          <div className="admin-subhead-row" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="var(--accent-gold)" />
              <h3 className="display-heading" style={{ fontSize: '1.45rem' }}>
                Best-Selling Dishes
              </h3>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              onClick={() => onNavigateTab('analytics')}
            >
              Full Analytics
            </button>
          </div>

          {topDishes.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No completed or active order items recorded yet. Dish rankings populate automatically
              from real orders.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {topDishes.map((dish, idx) => (
                <div key={dish.key}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.88rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>
                      <strong style={{ color: 'var(--accent-gold)', marginRight: '0.45rem' }}>
                        #{idx + 1}
                      </strong>
                      {dish.itemName}
                    </span>
                    <span>
                      <strong>{dish.quantity} sold</strong> • {formatInr(dish.revenue)}
                    </span>
                  </div>
                  <div className="admin-progress-track">
                    <div
                      className="admin-progress-fill"
                      style={{ width: `${dish.sharePercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card" style={{ padding: '1.3rem' }}>
          <div className="admin-subhead-row" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="var(--accent-flame)" />
              <h3 className="display-heading" style={{ fontSize: '1.45rem' }}>
                Recent Activity
              </h3>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              onClick={() => onNavigateTab('customers')}
            >
              Order History
            </button>
          </div>

          {recentEvents.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No order or payment verification events yet.
            </p>
          ) : (
            <div className="admin-activity-list">
              {recentEvents.map((evt) => (
                <div key={evt.id} className="admin-activity-item">
                  <span className={`admin-activity-dot ${evt.type}`} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: '0.86rem' }}>{evt.title}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {evt.subtitle}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(evt.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
