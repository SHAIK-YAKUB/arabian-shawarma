import apiClient, { extractApiError } from './apiClient';
import { MENU_ITEMS, MENU_CATEGORIES, getMenuItemById } from '../data/menuData';

const mapBackendMenuItem = (item) => {
  const localMeta = getMenuItemById(item.slug);
  return {
    id: item.slug,
    backendId: item.id,
    name: item.itemName,
    price: Number(item.price),
    category: item.category,
    categoryLabel: item.categoryLabel,
    image: item.imagePath || localMeta?.image || null,
    shortDescription: item.description || localMeta?.shortDescription || '',
    fullDescription: item.description || localMeta?.fullDescription || '',
    featured: localMeta?.featured ?? false,
    customizable: localMeta?.customizable ?? true,
    preparationNote: localMeta?.preparationNote || 'Prepared fresh to order.',
    available: item.available,
  };
};

/**
 * Menu service connected to Spring Boot GET /api/v1/menu.
 * Reports clearly if the backend is unavailable instead of hiding connection failures.
 */
export const menuService = {
  async getMenu() {
    try {
      const response = await apiClient.get('/menu');
      const items = Array.isArray(response.data) ? response.data.map(mapBackendMenuItem) : [];
      return {
        items,
        isBackendOnline: true,
        error: null,
      };
    } catch (error) {
      const parsed = extractApiError(error);
      return {
        items: MENU_ITEMS,
        isBackendOnline: false,
        error: parsed.message,
      };
    }
  },

  async getItemDetails(slug) {
    try {
      const response = await apiClient.get(`/menu/${encodeURIComponent(slug)}`);
      return {
        item: mapBackendMenuItem(response.data),
        isBackendOnline: true,
        error: null,
      };
    } catch (error) {
      const parsed = extractApiError(error);
      if (parsed.status === 404) {
        return { item: null, isBackendOnline: true, error: parsed.message };
      }
      return {
        item: getMenuItemById(slug) || null,
        isBackendOnline: false,
        error: parsed.message,
      };
    }
  },

  getCategories() {
    return MENU_CATEGORIES;
  },
};
