import { useMemo, useState } from 'react';
import { BarChart3, Award, Banknote, QrCode } from 'lucide-react';
import {
  buildSalesAnalytics,
  computeTopDishes,
  formatInr,
} from '../../utils/adminAnalytics';
import AdminEmptyState from './AdminEmptyState';

export default function AdminAnalyticsView({ orders, apiUnavailable, onRetry }) {
  const [period, setPeriod] = useState('daily');

  const analytics = useMemo(() => buildSalesAnalytics(orders, period), [orders, period]);
  const topDishes = useMemo(() => computeTopDishes(orders), [orders]);

  if (apiUnavailable && orders.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Sales Analytics Unavailable"
        description="Real sales analytics require a live connection to the Spring Boot order API."
        onRetry={onRetry}
      />
    );
  }

  const totalPaymentVol = analytics.codRevenue + analytics.upiRevenue;
  const upiPercent =
    totalPaymentVol > 0 ? Math.round((analytics.upiRevenue / totalPaymentVol) * 100) : 0;
  const codPercent = totalPaymentVol > 0 ? 100 - upiPercent : 0;

  return (
    <div className="admin-section-stack">
      {/* Period Selector & Summary Strip */}
      <div className="surface-card" style={{ padding: '1.3rem' }}>
        <div className="admin-subhead-row" style={{ marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart3 size={18} color="var(--accent-gold)" />
              <h2 className="display-heading" style={{ fontSize: '1.65rem' }}>
                Sales Analytics
              </h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Computed exclusively from non-rejected orders in MySQL.
            </p>
          </div>

          <div className="admin-period-pills" role="tablist" aria-label="Sales period filter">
            {[
              { id: 'daily', label: 'Daily (7D)' },
              { id: 'weekly', label: 'Weekly (4W)' },
              { id: 'monthly', label: 'Monthly (6M)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={period === item.id}
                className={`category-tab ${period === item.id ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                onClick={() => setPeriod(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-kpi-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="admin-stat-inset">
            <span>Period Revenue</span>
            <strong>{formatInr(analytics.periodRevenue)}</strong>
          </div>
          <div className="admin-stat-inset">
            <span>Period Orders</span>
            <strong>{analytics.periodOrderCount}</strong>
          </div>
          <div className="admin-stat-inset">
            <span>Avg Order Value</span>
            <strong>{formatInr(analytics.avgOrderValue)}</strong>
          </div>
          <div className="admin-stat-inset">
            <span>UPI vs COD Split</span>
            <strong>
              {totalPaymentVol > 0 ? `${upiPercent}% / ${codPercent}%` : '—'}
            </strong>
          </div>
        </div>

        {/* Frosted Bar Chart */}
        {analytics.periodOrderCount === 0 ? (
          <AdminEmptyState
            icon={BarChart3}
            title="No Sales Recorded for This Period"
            description="Once customers place orders in this timeframe, revenue bars and averages will appear here automatically."
          />
        ) : (
          <div className="admin-chart-shell">
            <div className="admin-bar-grid">
              {analytics.buckets.map((bucket) => {
                const heightPct =
                  analytics.maxBucketRevenue > 0
                    ? Math.max(8, Math.round((bucket.revenue / analytics.maxBucketRevenue) * 100))
                    : 0;
                return (
                  <div key={bucket.key} className="admin-bar-col">
                    <span className="admin-bar-value">
                      {bucket.revenue > 0 ? formatInr(bucket.revenue) : '₹0'}
                    </span>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{ height: bucket.revenue > 0 ? `${heightPct}%` : '4px', opacity: bucket.revenue > 0 ? 1 : 0.25 }}
                        title={`${bucket.label}: ${formatInr(bucket.revenue)} (${bucket.orderCount} orders)`}
                      />
                    </div>
                    <span className="admin-bar-label">{bucket.label}</span>
                    <span className="admin-bar-sub">{bucket.orderCount} ord</span>
                  </div>
                );
              })}
            </div>

            <div className="admin-payment-split-row">
              <div className="admin-split-chip">
                <QrCode size={16} color="var(--accent-gold)" />
                <span>
                  UPI QR: <strong>{formatInr(analytics.upiRevenue)}</strong> ({upiPercent}%)
                </span>
              </div>
              <div className="admin-split-chip">
                <Banknote size={16} color="var(--accent-flame)" />
                <span>
                  Cash on Delivery: <strong>{formatInr(analytics.codRevenue)}</strong> ({codPercent}%)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Best-Selling Dishes */}
      <section className="surface-card" style={{ padding: '1.3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <Award size={19} color="var(--accent-gold)" />
          <h3 className="display-heading" style={{ fontSize: '1.6rem' }}>
            Best-Selling Dishes (All Confirmed Orders)
          </h3>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Ranked by actual units sold and item revenue across non-rejected guest orders.
        </p>

        {topDishes.length === 0 ? (
          <AdminEmptyState
            icon={Award}
            title="No Dish Sales Data Yet"
            description="Item rankings will populate automatically as orders are submitted."
          />
        ) : (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {topDishes.map((dish, idx) => (
              <div key={dish.key} className="admin-dish-rank-row">
                <div className="admin-dish-rank-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span className="admin-rank-num">#{idx + 1}</span>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>{dish.itemName}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Ordered in {dish.orderHits} order(s) • {dish.totalUnitShare}% of total units
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ display: 'block', color: 'var(--accent-gold)' }}>
                      {dish.quantity} sold
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatInr(dish.revenue)}
                    </span>
                  </div>
                </div>
                <div className="admin-progress-track">
                  <div className="admin-progress-fill" style={{ width: `${dish.sharePercent}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
