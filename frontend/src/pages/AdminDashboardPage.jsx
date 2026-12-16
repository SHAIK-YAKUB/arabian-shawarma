import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BellRing,
  BarChart3,
  CreditCard,
  Truck,
  Users,
  History,
  Utensils,
  AlertTriangle,
  ArrowLeft,
  Flame,
  LogOut,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import { useOwnerAuth } from '../context/OwnerAuthContext';
import { adminService } from '../services/adminService';
import { computeDashboardMetrics } from '../utils/adminAnalytics';
import OwnerLoginPage from './OwnerLoginPage';
import AdminOverviewView from '../components/admin/AdminOverviewView';
import AdminOrdersView from '../components/admin/AdminOrdersView';
import AdminAnalyticsView from '../components/admin/AdminAnalyticsView';
import AdminPaymentsView from '../components/admin/AdminPaymentsView';
import AdminCustomersView from '../components/admin/AdminCustomersView';
import AdminMenuView from '../components/admin/AdminMenuView';
import './AdminDashboardPage.css';

const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Live Orders', icon: BellRing },
  { id: 'analytics', label: 'Sales & Dishes', icon: BarChart3 },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'delivery', label: 'Delivery', icon: Truck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'history', label: 'Order History', icon: History },
  { id: 'menu', label: 'Menu', icon: Utensils },
];

export default function AdminDashboardPage() {
  const { isOwnerAuthenticated, ownerSession, logoutOwner } = useOwnerAuth();

  if (!isOwnerAuthenticated) {
    return <OwnerLoginPage />;
  }

  return <AdminDashboardContent ownerSession={ownerSession} onLogout={logoutOwner} />;
}

function AdminDashboardContent({ ownerSession, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBusyId, setActionBusyId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    setApiUnavailable(false);
    try {
      const [ordersData, menuData] = await Promise.all([
        adminService.listOrders(),
        adminService.listAdminMenu(),
      ]);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setMenuItems(Array.isArray(menuData) ? menuData : []);
      setLastSyncedAt(new Date());
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onLogout();
        return;
      }
      setApiUnavailable(Boolean(err.isNetworkError));
      setErrorMessage(err.message || 'Unable to load dashboard data from the backend.');
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const metrics = useMemo(() => computeDashboardMetrics(orders), [orders]);

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setActionBusyId(`order-${orderId}`);
    setErrorMessage('');
    try {
      const updated = await adminService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onLogout();
        return;
      }
      setErrorMessage(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  const handlePaymentStatusChange = async (orderId, nextPaymentStatus) => {
    setActionBusyId(`pay-${orderId}`);
    setErrorMessage('');
    try {
      const updated = await adminService.updatePaymentStatus(orderId, nextPaymentStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onLogout();
        return;
      }
      setErrorMessage(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleMenuAvailability = async (menuItem) => {
    setActionBusyId(`menu-${menuItem.id}`);
    setErrorMessage('');
    try {
      const updated = await adminService.updateMenuAvailability(menuItem.id, !menuItem.available);
      setMenuItems((prev) => prev.map((item) => (item.id === menuItem.id ? updated : item)));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onLogout();
        return;
      }
      setErrorMessage(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileDrawerOpen(false);
  };

  const renderBadgeCount = (sectionId) => {
    if (sectionId === 'orders' && metrics.newCount > 0) {
      return <span className="admin-nav-pill">{metrics.newCount}</span>;
    }
    if (sectionId === 'payments' && metrics.pendingUpiCount > 0) {
      return <span className="admin-nav-pill warning">{metrics.pendingUpiCount}</span>;
    }
    return null;
  };

  const activeSectionTitle =
    ADMIN_SECTIONS.find((s) => s.id === activeTab)?.label || 'Owner Dashboard';

  return (
    <div className="admin-shell">
      {/* Desktop Sidebar */}
      <aside className="admin-sidebar" aria-label="Owner Admin Sidebar">
        <div className="brand-link">
          <span className="brand-crest">
            <Flame size={20} />
          </span>
          <div className="brand-text">
            <span className="brand-title" style={{ fontSize: '1.25rem' }}>
              Arabian Shawarma
            </span>
            <span className="brand-subtitle">
              Owner • {ownerSession?.username || 'ROLE_ADMIN'}
            </span>
          </div>
        </div>

        <nav className="admin-nav-list">
          {ADMIN_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                type="button"
                className={`admin-nav-btn ${activeTab === section.id ? 'active' : ''}`}
                onClick={() => selectTab(section.id)}
              >
                <span className="admin-nav-btn-left">
                  <Icon size={18} />
                  <span>{section.label}</span>
                </span>
                {renderBadgeCount(section.id)}
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'grid', gap: '0.55rem' }}>
          <Link to="/" className="btn btn-secondary" style={{ fontSize: '0.84rem' }}>
            <ArrowLeft size={16} />
            <span>Customer Storefront</span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ fontSize: '0.84rem', justifyContent: 'flex-start' }}
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="admin-drawer-backdrop"
          onClick={() => setMobileDrawerOpen(false)}
          role="presentation"
        >
          <aside
            className="admin-drawer-panel"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile admin drawer"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="brand-link">
                <span className="brand-crest">
                  <Flame size={19} />
                </span>
                <div className="brand-text">
                  <span className="brand-title" style={{ fontSize: '1.18rem' }}>
                    Owner Portal
                  </span>
                  <span className="brand-subtitle">{ownerSession?.username || 'ROLE_ADMIN'}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-ghost btn"
                style={{ padding: '0.4rem' }}
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation drawer"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="admin-nav-list">
              {ADMIN_SECTIONS.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    type="button"
                    className={`admin-nav-btn ${activeTab === section.id ? 'active' : ''}`}
                    onClick={() => selectTab(section.id)}
                  >
                    <span className="admin-nav-btn-left">
                      <Icon size={18} />
                      <span>{section.label}</span>
                    </span>
                    {renderBadgeCount(section.id)}
                  </button>
                );
              })}
            </nav>

            <div style={{ display: 'grid', gap: '0.55rem' }}>
              <Link to="/" className="btn btn-secondary" style={{ fontSize: '0.84rem' }}>
                <ArrowLeft size={16} />
                <span>Storefront</span>
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: '0.84rem', justifyContent: 'flex-start' }}
                onClick={onLogout}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div>
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <button
              type="button"
              className="admin-mobile-trigger"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open owner menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <strong style={{ display: 'block', fontSize: '1.02rem' }}>{activeSectionTitle}</strong>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {apiUnavailable
                  ? 'API Disconnected'
                  : lastSyncedAt
                  ? `Synced ${lastSyncedAt.toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : 'Syncing with MySQL...'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem' }}
              onClick={loadAdminData}
              disabled={loading}
              aria-label="Refresh orders and analytics"
            >
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              <span>{loading ? 'Refreshing' : 'Refresh'}</span>
            </button>
          </div>
        </header>

        <main className="admin-content">
          {errorMessage && !(apiUnavailable && orders.length === 0) && (
            <div
              className="notice-banner"
              role="alert"
              style={{
                marginBottom: '1.25rem',
                background: 'rgba(239, 68, 68, 0.1)',
                borderColor: 'rgba(239, 68, 68, 0.35)',
              }}
            >
              <AlertTriangle size={18} style={{ color: '#fca5a5' }} />
              <div>
                <strong>Notice:</strong> {errorMessage}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminOverviewView
              orders={orders}
              metrics={metrics}
              loading={loading}
              actionBusyId={actionBusyId}
              apiUnavailable={apiUnavailable}
              onOrderStatusChange={handleOrderStatusChange}
              onNavigateTab={selectTab}
              onRetry={loadAdminData}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersView
              key="orders-view"
              orders={orders}
              loading={loading}
              actionBusyId={actionBusyId}
              apiUnavailable={apiUnavailable}
              onOrderStatusChange={handleOrderStatusChange}
              onNavigateTab={selectTab}
              onRetry={loadAdminData}
              initialStage="all"
            />
          )}

          {activeTab === 'delivery' && (
            <AdminOrdersView
              key="delivery-view"
              orders={orders}
              loading={loading}
              actionBusyId={actionBusyId}
              apiUnavailable={apiUnavailable}
              onOrderStatusChange={handleOrderStatusChange}
              onNavigateTab={selectTab}
              onRetry={loadAdminData}
              initialStage="delivery"
            />
          )}

          {activeTab === 'analytics' && (
            <AdminAnalyticsView
              orders={orders}
              apiUnavailable={apiUnavailable}
              onRetry={loadAdminData}
            />
          )}

          {activeTab === 'payments' && (
            <AdminPaymentsView
              orders={orders}
              actionBusyId={actionBusyId}
              apiUnavailable={apiUnavailable}
              onPaymentStatusChange={handlePaymentStatusChange}
              onRetry={loadAdminData}
            />
          )}

          {activeTab === 'customers' && (
            <AdminCustomersView
              key="customers-view"
              orders={orders}
              apiUnavailable={apiUnavailable}
              onRetry={loadAdminData}
              initialSubView="customers"
            />
          )}

          {activeTab === 'history' && (
            <AdminCustomersView
              key="history-view"
              orders={orders}
              apiUnavailable={apiUnavailable}
              onRetry={loadAdminData}
              initialSubView="history"
            />
          )}

          {activeTab === 'menu' && (
            <AdminMenuView
              menuItems={menuItems}
              actionBusyId={actionBusyId}
              apiUnavailable={apiUnavailable}
              onToggleAvailability={handleToggleMenuAvailability}
              onRetry={loadAdminData}
            />
          )}
        </main>
      </div>

      {/* Mobile Compact Bottom Quick Dock */}
      <nav className="admin-mobile-dock" aria-label="Mobile quick admin navigation">
        <button
          type="button"
          className={`admin-dock-item ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => selectTab('overview')}
        >
          <LayoutDashboard size={18} />
          <span>Overview</span>
        </button>

        <button
          type="button"
          className={`admin-dock-item ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => selectTab('orders')}
        >
          <BellRing size={18} />
          {metrics.newCount > 0 && <span className="admin-dock-badge">{metrics.newCount}</span>}
          <span>Orders</span>
        </button>

        <button
          type="button"
          className={`admin-dock-item ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => selectTab('payments')}
        >
          <CreditCard size={18} />
          {metrics.pendingUpiCount > 0 && (
            <span className="admin-dock-badge">{metrics.pendingUpiCount}</span>
          )}
          <span>Payments</span>
        </button>

        <button
          type="button"
          className={`admin-dock-item ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => selectTab('analytics')}
        >
          <BarChart3 size={18} />
          <span>Sales</span>
        </button>

        <button
          type="button"
          className={`admin-dock-item ${mobileDrawerOpen ? 'active' : ''}`}
          onClick={() => setMobileDrawerOpen(true)}
        >
          <Menu size={18} />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
