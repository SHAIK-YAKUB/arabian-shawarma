import apiClient, { extractApiError } from './apiClient';

/**
 * Guest order & confirmation service connected directly to Spring Boot REST APIs.
 * Never fabricates fake confirmations when the backend is unavailable.
 */
export const guestOrderService = {
  async submitGuestOrder(payload) {
    try {
      const response = await apiClient.post('/orders/guest', payload);
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },

  async getOrderByReference(orderReference, phone) {
    const normalizedRef = (orderReference || '').trim().toUpperCase();
    const cleanedPhone = (phone || '').trim();
    try {
      const response = await apiClient.get(
        `/orders/reference/${encodeURIComponent(normalizedRef)}`,
        { params: { phone: cleanedPhone } }
      );
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },
};
