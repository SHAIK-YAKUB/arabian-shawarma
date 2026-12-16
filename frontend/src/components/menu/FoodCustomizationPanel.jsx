import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import { CUSTOMIZATION_OPTIONS } from '../../data/menuData';
import { useCart } from '../../context/CartContext';
import './FoodCustomizationPanel.css';

export default function FoodCustomizationPanel({ item }) {
  const { addItem, openDrawer } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState(
    item.customizable ? CUSTOMIZATION_OPTIONS.spiceLevels[1] : null
  );
  const [garlicSauce, setGarlicSauce] = useState(
    item.customizable ? CUSTOMIZATION_OPTIONS.garlicSauce[0] : null
  );
  const [notes, setNotes] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAddToCart = () => {
    addItem(item, quantity, {
      spiceLevel: item.customizable ? spiceLevel : null,
      garlicSauce: item.customizable ? garlicSauce : null,
      notes,
    });
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
      openDrawer();
    }, 350);
  };

  return (
    <div>
      {item.customizable && (
        <>
          <div className="custom-group">
            <span className="custom-label">Spice Preference (Included)</span>
            <div className="chip-row">
              {CUSTOMIZATION_OPTIONS.spiceLevels.map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`option-chip ${spiceLevel === level ? 'selected' : ''}`}
                  onClick={() => setSpiceLevel(level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="custom-group">
            <span className="custom-label">Garlic Sauce Preference (Included)</span>
            <div className="chip-row">
              {CUSTOMIZATION_OPTIONS.garlicSauce.map((sauce) => (
                <button
                  key={sauce}
                  type="button"
                  className={`option-chip ${garlicSauce === sauce ? 'selected' : ''}`}
                  onClick={() => setGarlicSauce(sauce)}
                >
                  {sauce}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="custom-group">
        <label htmlFor="kitchen-note" className="custom-label">
          Kitchen Instructions (Optional)
        </label>
        <textarea
          id="kitchen-note"
          rows={2}
          className="input-field"
          placeholder="E.g., well-toasted wrap, less oil, extra napkins..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '1.5rem',
        }}
      >
        <div
          className="qty-controls"
          style={{ padding: '0.4rem 0.65rem', borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            className="qty-btn"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>{quantity}</span>
          <button
            type="button"
            className="qty-btn"
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 1, minWidth: '220px', paddingBlock: '0.95rem' }}
          onClick={handleAddToCart}
        >
          {addedFeedback ? <Check size={18} /> : <ShoppingBag size={18} />}
          <span>Add to Cart — ₹{item.price * quantity}</span>
        </button>
      </div>
    </div>
  );
}
