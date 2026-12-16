import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import DishVisual from './DishVisual';
import './FoodCard.css';

export default function FoodCard({ item }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = () => {
    addItem(item, 1, {});
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="surface-card food-card">
      <Link to={`/menu/${item.id}`} className="food-card-media" aria-label={`View ${item.name} details`}>
        <DishVisual item={item} />
        <div className="food-card-overlay" />
        <div className="food-card-top">
          <span className="badge badge-gold">{item.categoryLabel}</span>
          <span className="food-price-pill">₹{item.price}</span>
        </div>
      </Link>

      <div className="food-card-body">
        <Link to={`/menu/${item.id}`}>
          <h3 className="food-card-title">{item.name}</h3>
        </Link>
        <p className="food-card-desc">{item.shortDescription}</p>

        <div className="food-card-actions">
          <button type="button" className="btn btn-primary" onClick={handleQuickAdd}>
            {justAdded ? (
              <>
                <Check size={16} />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus size={16} />
                <span>Add • ₹{item.price}</span>
              </>
            )}
          </button>

          <Link
            to={`/menu/${item.id}`}
            className="btn btn-secondary"
            style={{ paddingInline: '0.9rem' }}
            title="View details & customize"
            aria-label={`Customize ${item.name}`}
          >
            <SlidersHorizontal size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
