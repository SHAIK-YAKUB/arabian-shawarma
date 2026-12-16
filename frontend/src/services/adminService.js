import apiClient, { extractApiError } from './apiClient';

export const adminService = {
  async listOrders(status = '') {
    try {
      const params = status ? { status } : undefined;
      const response = await apiClient.get('/admin/orders', { params });
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },

  async updateOrderStatus(orderId, orderStatus) {
    try {
      const response = await apiClient.patch(`/admin/orders/${orderId}/status`, { orderStatus });
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },

  async updatePaymentStatus(orderId, paymentStatus) {
    try {
      const response = await apiClient.patch(`/admin/orders/${orderId}/payment-status`, {
        paymentStatus,
      });
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },

  async listAdminMenu() {
    try {
      const response = await apiClient.get('/admin/menu');
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },

  async updateMenuAvailability(itemId, available) {
    try {
      const response = await apiClient.patch(`/admin/menu/${itemId}/availability`, { available });
      return response.data;
    } catch (error) {
      throw extractApiError(error);
    }
  },
};
