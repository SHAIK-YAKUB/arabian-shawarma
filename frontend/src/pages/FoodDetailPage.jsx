import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Flame } from 'lucide-react';
import { getMenuItemById, MENU_ITEMS } from '../data/menuData';
import { menuService } from '../services/menuService';
import FoodCustomizationPanel from '../components/menu/FoodCustomizationPanel';
import FoodCard from '../components/menu/FoodCard';
import DishVisual from '../components/menu/DishVisual';

export default function FoodDetailPage() {
  const { itemId } = useParams();
  const [item, setItem] = useState(() => getMenuItemById(itemId) || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    menuService.getItemDetails(itemId).then((res) => {
      if (!active) return;
      setItem(res.item);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [itemId]);

  if (!loading && !item) {
    return (
      <div className="container section-spacing" style={{ textAlign: 'center' }}>
        <h1 className="display-heading" style={{ fontSize: '2.4rem', marginBottom: '0.8rem' }}>
          Dish Not Found
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          The requested item could not be found in our confirmed menu.
        </p>
        <Link to="/menu" className="btn btn-primary">
          Return to Menu
        </Link>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container section-spacing" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading dish details...</p>
      </div>
    );
  }

  const relatedItems = MENU_ITEMS.filter(
    (entry) => entry.category === item.category && entry.id !== item.id
  ).slice(0, 3);

  return (
    <div className="container section-spacing" style={{ paddingTop: '2rem' }}>
      <Link
        to="/menu"
        className="btn btn-ghost"
        style={{ marginBottom: '1.5rem', paddingLeft: '0.25rem' }}
      >
        <ArrowLeft size={17} />
        <span>Back to Menu</span>
      </Link>

      <div
        className="surface-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          overflow: 'hidden',
        }}
      >
        <div style={{ minHeight: '320px', background: '#120f0c', padding: '0.85rem' }}>
          <div
            style={{
              width: '100%',
              height: '100%',
              minHeight: '300px',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <DishVisual
              item={item}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>

        <div style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <span className="badge badge-gold">{item.categoryLabel}</span>
            <span style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
              ₹{item.price}
            </span>
          </div>

          <h1 className="display-heading" style={{ fontSize: '2.5rem', marginBlock: '0.85rem 0.65rem' }}>
            {item.name}
          </h1>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{item.fullDescription}</p>

          <p
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.84rem',
              color: 'var(--accent-flame)',
              marginBottom: '1.75rem',
            }}
          >
            <Flame size={15} />
            <span>{item.preparationNote}</span>
          </p>

          <FoodCustomizationPanel item={item} />
        </div>
      </div>

      {relatedItems.length > 0 && (
        <section style={{ marginTop: '4rem' }}>
          <h2 className="display-heading" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>
            More from {item.categoryLabel}
          </h2>
          <div className="menu-grid">
            {relatedItems.map((entry) => (
              <FoodCard key={entry.id} item={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
