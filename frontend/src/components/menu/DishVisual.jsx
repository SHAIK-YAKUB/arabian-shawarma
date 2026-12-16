import { Flame, UtensilsCrossed } from 'lucide-react';
import './DishVisual.css';

/**
 * Renders an authentic dish photograph when available, or a consistent dark-glass
 * culinary card when a dedicated photo is pending so misleading images are never shown.
 */
export default function DishVisual({ item, compact = false, className = '', style }) {
  if (item?.image) {
    return (
      <img
        src={item.image}
        alt={item.name}
        loading="lazy"
        className={className}
        style={style}
      />
    );
  }

  const Icon = item?.category === 'special' ? Flame : UtensilsCrossed;

  return (
    <div
      className={`dish-visual-fallback ${compact ? 'compact' : ''} ${className}`}
      style={style}
      aria-label={item?.name || 'Arabian Shawarma dish'}
    >
      <span className="dish-visual-emblem" aria-hidden="true">
        <Icon size={compact ? 16 : 22} />
      </span>
      {!compact && (
        <>
          <span className="dish-visual-title">{item?.name}</span>
          <span className="dish-visual-note">Prepared Fresh to Order</span>
        </>
      )}
    </div>
  );
}
