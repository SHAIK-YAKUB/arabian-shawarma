/**
 * Pure analytics & aggregation helpers computed strictly from real backend orders.
 * Never fabricates or defaults to fake numbers when orders are empty or unavailable.
 */

export const formatInr = (value) => {
  const num = Number(value || 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const ACTIVE_ORDER_STATUSES = [
  'NEW',
  'ACCEPTED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
];

export const normalizeStatus = (status) => String(status || '').trim().toUpperCase();

export const isOrderNew = (order) => normalizeStatus(order?.orderStatus) === 'NEW';

export const isOrderActive = (order) =>
  ACTIVE_ORDER_STATUSES.includes(normalizeStatus(order?.orderStatus));

export const isOrderDelivered = (order) =>
  normalizeStatus(order?.orderStatus) === 'DELIVERED';

export const isOrderRejected = (order) =>
  normalizeStatus(order?.orderStatus) === 'REJECTED';

const isSameLocalDay = (dateA, dateB) =>
  dateA.getFullYear() === dateB.getFullYear() &&
  dateA.getMonth() === dateB.getMonth() &&
  dateA.getDate() === dateB.getDate();

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Computes top-level KPI metrics from real orders.
 */
export function computeDashboardMetrics(orders) {
  const now = new Date();
  const validSalesOrders = orders.filter((o) => !isOrderRejected(o));

  const todaysOrders = orders.filter((o) => {
    const created = new Date(o.createdAt);
    return !Number.isNaN(created.getTime()) && isSameLocalDay(created, now);
  });

  const todaysSales = todaysOrders
    .filter((o) => !isOrderRejected(o))
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const totalRevenue = validSalesOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );

  const newOrders = orders.filter(isOrderNew);
  const activeOrders = orders.filter(
    (o) => isOrderActive(o) && !isOrderNew(o)
  );
  const completedOrders = orders.filter(isOrderDelivered);
  const rejectedOrders = orders.filter(isOrderRejected);
  const pendingUpiOrders = orders.filter(
    (o) =>
      normalizeStatus(o.paymentMethod) === 'UPI_QR' &&
      normalizeStatus(o.paymentStatus) === 'PAYMENT_VERIFICATION_PENDING'
  );
  const pendingCodOrders = orders.filter(
    (o) =>
      normalizeStatus(o.paymentMethod) === 'COD' &&
      normalizeStatus(o.paymentStatus) === 'PENDING_COLLECTION'
  );

  return {
    todaysSales,
    todaysOrderCount: todaysOrders.length,
    totalOrders: orders.length,
    totalRevenue,
    newCount: newOrders.length,
    activeCount: activeOrders.length,
    inProgressTotal: newOrders.length + activeOrders.length,
    completedCount: completedOrders.length,
    rejectedCount: rejectedOrders.length,
    pendingUpiCount: pendingUpiOrders.length,
    pendingCodCount: pendingCodOrders.length,
  };
}

/**
 * Builds daily (last 7 days), weekly (last 4 weeks), or monthly (last 6 months)
 * sales buckets strictly from actual backend orders.
 */
export function buildSalesAnalytics(orders, period = 'daily') {
  const now = new Date();
  const nonRejected = orders.filter((o) => o.orderStatus !== 'REJECTED');
  const buckets = [];

  if (period === 'daily') {
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const label =
        i === 0
          ? 'Today'
          : day.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
      buckets.push({
        key: `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`,
        label,
        start: startOfLocalDay(day).getTime(),
        end: startOfLocalDay(day).getTime() + 86400000,
        revenue: 0,
        orderCount: 0,
      });
    }
  } else if (period === 'weekly') {
    const todayStart = startOfLocalDay(now);
    const dayOfWeek = (todayStart.getDay() + 6) % 7; // Monday = 0
    const currentWeekStart = new Date(
      todayStart.getFullYear(),
      todayStart.getMonth(),
      todayStart.getDate() - dayOfWeek
    );

    for (let w = 3; w >= 0; w -= 1) {
      const start = new Date(
        currentWeekStart.getFullYear(),
        currentWeekStart.getMonth(),
        currentWeekStart.getDate() - w * 7
      );
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
      const label =
        w === 0
          ? 'This Week'
          : start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      buckets.push({
        key: `week-${w}`,
        label,
        start: start.getTime(),
        end: end.getTime(),
        revenue: 0,
        orderCount: 0,
      });
    }
  } else {
    for (let m = 5; m >= 0; m -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const label = start.toLocaleDateString('en-IN', { month: 'short' });
      buckets.push({
        key: `${start.getFullYear()}-${start.getMonth()}`,
        label,
        start: start.getTime(),
        end: end.getTime(),
        revenue: 0,
        orderCount: 0,
      });
    }
  }

  let periodRevenue = 0;
  let periodOrderCount = 0;
  let codRevenue = 0;
  let upiRevenue = 0;

  const rangeStart = buckets[0]?.start ?? 0;
  const rangeEnd = buckets[buckets.length - 1]?.end ?? Number.MAX_SAFE_INTEGER;

  nonRejected.forEach((order) => {
    const ts = new Date(order.createdAt).getTime();
    if (Number.isNaN(ts) || ts < rangeStart || ts >= rangeEnd) return;

    const amount = Number(order.totalAmount || 0);
    periodRevenue += amount;
    periodOrderCount += 1;

    if (order.paymentMethod === 'UPI_QR') {
      upiRevenue += amount;
    } else {
      codRevenue += amount;
    }

    const bucket = buckets.find((b) => ts >= b.start && ts < b.end);
    if (bucket) {
      bucket.revenue += amount;
      bucket.orderCount += 1;
    }
  });

  const maxBucketRevenue = Math.max(...buckets.map((b) => b.revenue), 0);
  const avgOrderValue = periodOrderCount > 0 ? periodRevenue / periodOrderCount : 0;

  return {
    buckets,
    maxBucketRevenue,
    periodRevenue,
    periodOrderCount,
    avgOrderValue,
    codRevenue,
    upiRevenue,
  };
}

/**
 * Aggregates best-selling dishes from real order line items (excluding rejected orders).
 */
export function computeTopDishes(orders) {
  const map = new Map();
  let totalUnits = 0;

  orders
    .filter((o) => o.orderStatus !== 'REJECTED')
    .forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.slug || item.itemName;
        const qty = Number(item.quantity || 0);
        const rev = Number(item.lineTotal || 0);
        totalUnits += qty;

        const existing = map.get(key);
        if (existing) {
          existing.quantity += qty;
          existing.revenue += rev;
          existing.orderHits += 1;
        } else {
          map.set(key, {
            key,
            slug: item.slug,
            itemName: item.itemName,
            quantity: qty,
            revenue: rev,
            orderHits: 1,
          });
        }
      });
    });

  const list = Array.from(map.values()).sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue);
  const topQty = list[0]?.quantity || 0;

  return list.map((entry) => ({
    ...entry,
    sharePercent: topQty > 0 ? Math.round((entry.quantity / topQty) * 100) : 0,
    totalUnitShare: totalUnits > 0 ? Math.round((entry.quantity / totalUnits) * 100) : 0,
  }));
}

/**
 * Builds unique customer profiles with full order history from real orders.
 */
export function buildCustomerDirectory(orders) {
  const map = new Map();

  orders.forEach((order) => {
    const normalizedPhone = String(order.phone || '').replace(/[^0-9]/g, '');
    const key = normalizedPhone || `${order.customerName}-${order.phone}`;
    const amount = order.orderStatus !== 'REJECTED' ? Number(order.totalAmount || 0) : 0;

    const existing = map.get(key);
    if (existing) {
      existing.orders.push(order);
      existing.orderCount += 1;
      existing.totalSpent += amount;
      if (new Date(order.createdAt) > new Date(existing.lastOrderAt)) {
        existing.lastOrderAt = order.createdAt;
        existing.customerName = order.customerName;
        existing.deliveryLocation = order.deliveryLocation;
        existing.streetAddress = order.streetAddress;
      }
    } else {
      map.set(key, {
        key,
        customerName: order.customerName,
        phone: order.phone,
        deliveryLocation: order.deliveryLocation,
        streetAddress: order.streetAddress,
        lastOrderAt: order.createdAt,
        orderCount: 1,
        totalSpent: amount,
        orders: [order],
      });
    }
  });

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.lastOrderAt).getTime() - new Date(a.lastOrderAt).getTime()
  );
}

/**
 * Generates chronological recent activity events from real order/payment timestamps.
 */
export function buildRecentActivity(orders) {
  const events = [];

  orders.forEach((order) => {
    events.push({
      id: `placed-${order.id}`,
      timestamp: order.createdAt,
      type: order.orderStatus === 'NEW' ? 'new' : 'order',
      title: `Order ${order.orderReference} placed by ${order.customerName}`,
      subtitle: `${formatInr(order.totalAmount)} • ${
        order.paymentMethod === 'UPI_QR' ? 'UPI QR' : 'COD'
      } • ${order.orderStatus.replace(/_/g, ' ')}`,
    });

    if (order.verifiedAt) {
      events.push({
        id: `pay-${order.id}`,
        timestamp: order.verifiedAt,
        type: 'payment',
        title:
          order.paymentMethod === 'UPI_QR'
            ? `UPI payment verified for ${order.orderReference}`
            : `COD cash collected for ${order.orderReference}`,
        subtitle: `${formatInr(order.totalAmount)}${
          order.transactionReference ? ` • UTR ${order.transactionReference}` : ''
        }`,
      });
    }
  });

  return events
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 12);
}
