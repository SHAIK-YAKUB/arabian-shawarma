import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  QrCode,
  MapPin,
  Phone,
  User,
  Info,
  Clock,
  AlertCircle,
  Smartphone,
  Navigation,
  LocateFixed,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { RESTAURANT_INFO } from '../config/restaurantInfo';
import { guestOrderService } from '../services/guestOrderService';
import { UTR_MAX_LENGTH, UTR_MIN_LENGTH, validateUtr } from '../utils/paymentValidation';
import {
  buildLocationDisplayValue,
  requestBrowserLocation,
} from '../utils/geolocationHelper';
import './CheckoutPage.css';

const formatItemCustomization = (customization) => {
  if (!customization) return null;
  const parts = [customization.spiceLevel, customization.garlicSauce, customization.notes].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(' | ') : null;
};

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [formState, setFormState] = useState({
    fullName: '',
    phone: '',
    streetAddress: '',
    deliveryLocation: '',
    landmark: '',
    upiTxnRef: '',
  });
  const [coordinates, setCoordinates] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState(null);
  const [formError, setFormError] = useState('');
  const [utrError, setUtrError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (field === 'upiTxnRef' && utrError) {
      setUtrError('');
    }
    if (formError) {
      setFormError('');
    }
  };

  const handlePaymentMethodChange = (nextMethod) => {
    setPaymentMethod(nextMethod);
    setUtrError('');
    setFormError('');
  };

  const handleDetectLocation = async () => {
    if (isLocating) return;

    setIsLocating(true);
    setLocationFeedback({
      type: 'loading',
      message: 'Requesting location permission and detecting GPS coordinates...',
      hint: '',
    });

    try {
      const result = await requestBrowserLocation();
      setCoordinates({ lat: result.lat, lng: result.lng });
      setFormState((prev) => ({
        ...prev,
        deliveryLocation: buildLocationDisplayValue(
          prev.deliveryLocation,
          result.lat,
          result.lng
        ),
      }));
      setLocationFeedback({
        type: 'success',
        message: `GPS location captured (${result.lat}, ${result.lng}).`,
        hint: 'You can keep these coordinates or add your area/building name alongside them.',
      });
    } catch (geoError) {
      setLocationFeedback({
        type: geoError.type || 'error',
        message: geoError.message || 'Could not detect your current location.',
        hint: geoError.hint || 'Please enter your delivery area/locality manually.',
      });
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const customerName = formState.fullName.trim();
    const phone = formState.phone.trim();
    const streetAddress = formState.streetAddress.trim();
    const deliveryLocation = formState.deliveryLocation.trim();
    let cleanedUtr = null;

    if (!customerName || !phone || !streetAddress || !deliveryLocation) {
      setFormError('Please fill in your name, mobile number, delivery address, and delivery location.');
      return;
    }

    if (paymentMethod === 'UPI_QR') {
      const utrCheck = validateUtr(formState.upiTxnRef);
      if (!utrCheck.valid) {
        setUtrError(utrCheck.error);
        return;
      }
      cleanedUtr = utrCheck.cleaned;
    }

    setIsSubmitting(true);
    setFormError('');
    setUtrError('');

    try {
      const confirmation = await guestOrderService.submitGuestOrder({
        customerName,
        phone,
        deliveryLocation,
        streetAddress,
        landmark: formState.landmark.trim() || null,
        latitude: coordinates?.lat ?? null,
        longitude: coordinates?.lng ?? null,
        paymentMethod,
        transactionReference: paymentMethod === 'UPI_QR' ? cleanedUtr : null,
        items: items.map((item) => ({
          slug: item.id,
          quantity: item.quantity,
          customizationNote: formatItemCustomization(item.customization),
        })),
      });

      clearCart();
      navigate(`/order-confirmation/${confirmation.orderReference}`, {
        state: { order: confirmation, verifiedPhone: phone },
      });
    } catch (apiError) {
      if (apiError.errorCode === 'DUPLICATE_UTR' || apiError.errorCode === 'UTR_REQUIRED') {
        setUtrError(apiError.message);
      } else if (apiError.fieldErrors?.transactionReference) {
        setUtrError(apiError.fieldErrors.transactionReference);
      } else if (apiError.fieldErrors && Object.keys(apiError.fieldErrors).length > 0) {
        const firstFieldMessage = Object.values(apiError.fieldErrors)[0];
        setFormError(firstFieldMessage);
      } else {
        setFormError(apiError.message || 'Unable to place your order right now.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container section-spacing" style={{ textAlign: 'center' }}>
        <h1 className="display-heading" style={{ fontSize: '2.3rem', marginBottom: '0.75rem' }}>
          Guest Checkout
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Your cart is currently empty. Add items from the menu to proceed directly to guest
          checkout — no account or login needed.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <Link to="/menu" className="btn btn-primary">
            Go to Menu
          </Link>
          <Link to="/order-confirmation" className="btn btn-secondary">
            Look Up Existing Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-spacing" style={{ paddingTop: '2.5rem' }}>
      <span className="eyebrow">No Account Required • Direct Guest Ordering</span>
      <h1 className="display-heading section-title" style={{ marginBottom: '1.5rem' }}>
        Guest Checkout
      </h1>

      <div className="notice-banner" style={{ marginBottom: '1.8rem' }}>
        <Info size={18} />
        <div>
          <strong>Server-Verified Guest Checkout:</strong> Prices and totals are calculated
          securely on the backend server. No customer login or password is required.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="checkout-grid">
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Guest Customer & Delivery Location */}
          <section className="surface-card" style={{ padding: '1.6rem' }}>
            <h2 className="display-heading" style={{ fontSize: '1.7rem', marginBottom: '1.1rem' }}>
              Delivery Details
            </h2>

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="custom-label" htmlFor="checkout-name">
                  <User size={13} style={{ display: 'inline', marginRight: '0.35rem' }} />
                  Customer Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Enter your name"
                  value={formState.fullName}
                  onChange={handleChange('fullName')}
                />
              </div>

              <div>
                <label className="custom-label" htmlFor="checkout-phone">
                  <Phone size={13} style={{ display: 'inline', marginRight: '0.35rem' }} />
                  Mobile Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  className="input-field"
                  placeholder="10-digit mobile number for delivery & order lookup"
                  value={formState.phone}
                  onChange={handleChange('phone')}
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <label className="custom-label" htmlFor="checkout-location" style={{ marginBottom: 0 }}>
                    <Navigation size={13} style={{ display: 'inline', marginRight: '0.35rem' }} />
                    Delivery Location (Area / Locality / Pin) *
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary location-detect-btn"
                    onClick={handleDetectLocation}
                    disabled={isLocating}
                    aria-busy={isLocating}
                  >
                    {isLocating ? (
                      <>
                        <Loader2 size={14} className="location-spin" />
                        <span>Detecting Location...</span>
                      </>
                    ) : (
                      <>
                        <LocateFixed size={14} />
                        <span>Use Current Location</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  id="checkout-location"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Area, neighborhood, or tap Use Current Location"
                  value={formState.deliveryLocation}
                  onChange={handleChange('deliveryLocation')}
                />
                {locationFeedback && (
                  <div
                    className={`location-feedback ${locationFeedback.type}`}
                    role={locationFeedback.type === 'error' ? 'alert' : 'status'}
                  >
                    {locationFeedback.type === 'success' ? (
                      <CheckCircle2 size={15} />
                    ) : locationFeedback.type === 'loading' ? (
                      <Loader2 size={15} className="location-spin" />
                    ) : (
                      <AlertCircle size={15} />
                    )}
                    <div>
                      <strong>{locationFeedback.message}</strong>
                      {locationFeedback.hint && <p>{locationFeedback.hint}</p>}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="custom-label" htmlFor="checkout-address">
                  <MapPin size={13} style={{ display: 'inline', marginRight: '0.35rem' }} />
                  Full Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  className="input-field"
                  placeholder="House / Flat No., Floor, Building, Street"
                  value={formState.streetAddress}
                  onChange={handleChange('streetAddress')}
                />
              </div>

              <div>
                <label className="custom-label" htmlFor="checkout-landmark">
                  Nearby Landmark (Optional)
                </label>
                <input
                  id="checkout-landmark"
                  type="text"
                  className="input-field"
                  placeholder="Opposite park, near masjid, etc."
                  value={formState.landmark}
                  onChange={handleChange('landmark')}
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="surface-card" style={{ padding: '1.6rem' }}>
            <h2 className="display-heading" style={{ fontSize: '1.7rem', marginBottom: '1.1rem' }}>
              Payment Method
            </h2>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <label className={`payment-option-card ${paymentMethod === 'COD' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => handlePaymentMethodChange('COD')}
                />
                <Banknote size={22} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ display: 'block' }}>Cash on Delivery</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Pay in cash upon order delivery.
                  </span>
                </div>
              </label>

              <label className={`payment-option-card ${paymentMethod === 'UPI_QR' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="UPI_QR"
                  checked={paymentMethod === 'UPI_QR'}
                  onChange={() => handlePaymentMethodChange('UPI_QR')}
                />
                <QrCode size={22} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ display: 'block' }}>UPI QR Payment (Scan &amp; Pay)</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Scan using PhonePe, Google Pay, or any UPI app. Orders stay{' '}
                    <strong>PAYMENT VERIFICATION PENDING</strong> until verified by the owner.
                  </span>
                </div>
              </label>
            </div>

            {paymentMethod === 'UPI_QR' && (
              <div className="upi-qr-panel">
                <div className="upi-qr-header">
                  <strong
                    style={{
                      color: 'var(--accent-gold)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                    }}
                  >
                    <Smartphone size={16} />
                    Shop PhonePe / UPI QR
                  </strong>
                  <span className="badge badge-warning">
                    <Clock size={12} />
                    PAYMENT VERIFICATION PENDING
                  </span>
                </div>

                <div className="upi-qr-stage">
                  <div className="upi-qr-image-frame">
                    <img
                      src={RESTAURANT_INFO.upiQrImage}
                      alt="Arabian Shawarma Shop PhonePe UPI QR Code"
                    />
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    Pay <strong style={{ color: 'var(--accent-gold)' }}>₹{subtotal}</strong> via{' '}
                    <strong>PhonePe, Google Pay, Paytm, or any UPI app</strong>.
                  </p>
                </div>

                <div className="upi-steps-list">
                  <div className="upi-step-row">
                    <span className="upi-step-num">1</span>
                    <span>
                      Open <strong>PhonePe, Google Pay, or any UPI app</strong> and scan the QR code
                      above.
                    </span>
                  </div>
                  <div className="upi-step-row">
                    <span className="upi-step-num">2</span>
                    <span>
                      Complete payment of <strong>₹{subtotal}</strong> and copy your{' '}
                      <strong>UTR / Transaction Reference ID</strong> from the payment receipt.
                    </span>
                  </div>
                  <div className="upi-step-row">
                    <span className="upi-step-num">3</span>
                    <span>
                      Enter the UTR below. Your order will be marked{' '}
                      <strong>PAYMENT VERIFICATION PENDING</strong> until the restaurant owner
                      manually confirms receipt.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="custom-label" htmlFor="upi-ref">
                    UPI Transaction Reference / UTR *
                  </label>
                  <input
                    id="upi-ref"
                    type="text"
                    required
                    minLength={UTR_MIN_LENGTH}
                    maxLength={UTR_MAX_LENGTH}
                    className="input-field"
                    placeholder="Enter 12-digit UTR or UPI transaction reference"
                    value={formState.upiTxnRef}
                    onChange={handleChange('upiTxnRef')}
                    aria-invalid={Boolean(utrError)}
                  />
                  {utrError && (
                    <p className="field-error-text" role="alert">
                      <AlertCircle size={15} />
                      <span>{utrError}</span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary */}
        <aside className="surface-card" style={{ padding: '1.6rem' }}>
          <h2 className="display-heading" style={{ fontSize: '1.7rem', marginBottom: '1rem' }}>
            Order Summary
          </h2>

          <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
            {items.map((item) => (
              <div
                key={item.cartKey}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.9rem',
                  paddingBottom: '0.6rem',
                  borderBottom: '1px solid var(--border-dark)',
                }}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>₹{item.price * item.quantity}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Estimated Subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Delivery Charge</span>
              <span style={{ color: 'var(--accent-gold)', fontSize: '0.82rem' }}>
                Temporary ₹0 (configurable)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Payment Mode</span>
              <span className="badge badge-gold">
                {paymentMethod === 'UPI_QR' ? 'UPI QR' : 'Cash on Delivery'}
              </span>
            </div>
          </div>

          {formError && (
            <p className="field-error-text" role="alert" style={{ marginBottom: '0.9rem' }}>
              <AlertCircle size={15} />
              <span>{formError}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {isSubmitting
              ? 'Submitting Order...'
              : paymentMethod === 'UPI_QR'
              ? 'Place Guest Order (Verification Pending)'
              : 'Place Guest Order (Cash on Delivery)'}
          </button>
        </aside>
      </form>
    </div>
  );
}
