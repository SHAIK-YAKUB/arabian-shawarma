import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Info, AlertTriangle } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { menuService } from '../services/menuService';
import FoodCard from '../components/menu/FoodCard';
import './MenuPage.css';
import './HomePage.css';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('default');
  const [menuItems, setMenuItems] = useState(MENU_ITEMS);
  const [backendStatus, setBackendStatus] = useState({ online: true, error: null });

  useEffect(() => {
    let active = true;
    menuService.getMenu().then((res) => {
      if (!active) return;
      setMenuItems(res.items);
      setBackendStatus({ online: res.isBackendOnline, error: res.error });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    if (categoryId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: categoryId });
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sortOrder === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [menuItems, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="container section-spacing" style={{ paddingTop: '2.5rem' }}>
      <div>
        <span className="eyebrow">Centralized Confirmed Menu</span>
        <h1 className="display-heading section-title">Arabian Shawarma Menu</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '60ch', marginTop: '0.5rem' }}>
          All {menuItems.length} confirmed dishes and prices. Select any item to customize spice
          and garlic sauce preferences or add directly to your cart.
        </p>
      </div>

      {!backendStatus.online && (
        <div className="notice-banner" style={{ marginTop: '1.25rem' }}>
          <AlertTriangle size={18} />
          <div>
            <strong>Backend API Unavailable:</strong> {backendStatus.error} Showing confirmed
            offline catalog for browsing; placing an order requires the backend server.
          </div>
        </div>
      )}

      <div className="surface-card menu-controls">
        <div className="category-tabs" role="tablist" aria-label="Menu categories">
          {MENU_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category.id}
              className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="menu-search-sort">
          <div className="search-box">
            <Search size={16} />
            <input
              type="search"
              className="input-field"
              placeholder="Search shawarma, grill, kabab..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search menu items"
            />
          </div>

          <select
            className="input-field"
            style={{ width: 'auto', minWidth: '160px' }}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            aria-label="Sort menu items"
          >
            <option value="default">Sort: Featured Order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="surface-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>
            No confirmed menu items match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery('');
              handleCategoryChange('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <div className="notice-banner" style={{ marginTop: '2.5rem' }}>
        <Info size={18} />
        <div>
          <strong>Upcoming Menu Additions:</strong> Cool drinks and additional items will be added
          here once confirmed by the restaurant owner.
        </div>
      </div>
    </div>
  );
}
