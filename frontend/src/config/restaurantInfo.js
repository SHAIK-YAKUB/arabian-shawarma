/**
 * Centralized restaurant metadata and payment/delivery configuration.
 */
export const RESTAURANT_INFO = {
  brandName: 'Arabian Shawarma',
  tagline: 'Flame-Roasted Craft & Authentic Charcoal Grill',
  address: 'Mylavaram, Near Alfa Mart',
  cityRegion: 'Mylavaram',
  phone: '9000978165',
  phoneHref: 'tel:9000978165',
  openingHours: 'Daily, 4:30 PM to 10:00 PM',
  whatsappStatus: 'Order notifications via WhatsApp planned for a future phase.',
  upiQrImage: '/images/phonepe-shop-qr.jpg',
  deliveryFeePolicy:
    'Distance-based delivery charges will be calculated automatically once store coordinates and rate slabs are configured.',
  paymentMethods: [
    {
      id: 'COD',
      title: 'Cash on Delivery',
      subtitle: 'Pay in cash when your order arrives at your doorstep.',
    },
    {
      id: 'UPI_QR',
      title: 'UPI QR Payment',
      subtitle:
        'Scan the shop QR using PhonePe, Google Pay, or any UPI app. Orders stay PAYMENT VERIFICATION PENDING until verified by the owner.',
    },
  ],
};
