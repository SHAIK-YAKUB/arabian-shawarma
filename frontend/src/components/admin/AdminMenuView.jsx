import { useMemo, useState } from 'react';
import { Search, Utensils } from 'lucide-react';
import { formatInr } from '../../utils/adminAnalytics';
import { getMenuItemById } from '../../data/menuData';
import DishVisual from '../menu/DishVisual';
import AdminEmptyState from './AdminEmptyState';

export default function AdminMenuView({
  menuItems,
  actionBusyId,
  apiUnavailable,
  onToggleAvailability,
  onRetry,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const map = new Map([['all', 'All Dishes']]);
    menuItems.forEach((item) => {
      if (!map.has(item.category)) {
        map.set(item.category, item.categoryLabel);
      }
    });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
      const matchesQuery =
        !q ||
        item.itemName.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [menuItems, categoryFilter, searchQuery]);

  if (apiUnavailable && menuItems.length === 0) {
    return (
      <AdminEmptyState
        isError
        title="Menu Management Unavailable"
        description="Unable to load menu items from MySQL. Ensure the backend server is running."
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
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`category-tab ${categoryFilter === cat.id ? 'active' : ''}`}
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                onClick={() => setCategoryFilter(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="search-box" style={{ minWidth: '210px', maxWidth: '280px' }}>
            <Search size={15} />
            <input
              type="search"
              className="input-field"
              style={{ paddingBlock: '0.58rem', fontSize: '0.86rem' }}
              placeholder="Search dish name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={Utensils}
          title="No Menu Items Match"
          description="Try clearing your search or switching category filters."
        />
      ) : (
        <div className="admin-menu-grid">
          {filteredItems.map((item) => {
            const busy = actionBusyId === `menu-${item.id}`;
            return (
              <div key={item.id} className="surface-card admin-menu-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '58px',
                      height: '58px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      flexShrink: 0,
                    }}
                  >
                    <DishVisual
                      item={{
                        name: item.itemName,
                        image: item.imagePath || getMenuItemById(item.slug)?.image || null,
                        category: item.category,
                      }}
                      compact
                      style={{ width: '58px', height: '58px', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.98rem' }}>{item.itemName}</strong>
                    <span style={{ fontSize: '0.84rem', color: 'var(--accent-gold)' }}>
                      {formatInr(item.price)} • {item.categoryLabel}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  className={`btn ${item.available ? 'btn-secondary' : 'btn-danger-outline'}`}
                  style={{ padding: '0.52rem 1rem', fontSize: '0.82rem', minWidth: '112px' }}
                  onClick={() => onToggleAvailability(item)}
                >
                  {busy ? 'Saving...' : item.available ? 'Available' : 'Paused'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
