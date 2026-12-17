const PRODUCTION_API_ORIGIN = 'https://arabian-shawarma-production.up.railway.app';

const resolveApiBaseUrl = () => {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (raw) {
    const trimmed = raw.replace(/\/+$/, '');
    return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
  }
  return `${PRODUCTION_API_ORIGIN}/api/v1`;
};

/**
 * Centralized environment configuration.
 * All API URLs are sourced from import.meta.env.VITE_API_BASE_URL.
 */
export const env = {
  apiBaseUrl: resolveApiBaseUrl(),
  appName: import.meta.env.VITE_APP_NAME || 'Arabian Shawarma',
};
