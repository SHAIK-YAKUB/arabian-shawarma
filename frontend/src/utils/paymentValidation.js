export const UTR_MIN_LENGTH = 6;
export const UTR_MAX_LENGTH = 100;

/**
 * Validates a UPI Transaction Reference / UTR string entered by a guest customer.
 * Returns { valid, cleaned, error }.
 */
export function validateUtr(rawValue) {
  const cleaned = String(rawValue ?? '').trim();
  if (!cleaned) {
    return {
      valid: false,
      cleaned,
      error: 'Please enter your UPI Transaction Reference / UTR before placing a UPI order.',
    };
  }
  if (cleaned.length < UTR_MIN_LENGTH) {
    return {
      valid: false,
      cleaned,
      error: `Please enter a valid UPI Transaction Reference / UTR (minimum ${UTR_MIN_LENGTH} characters).`,
    };
  }
  if (cleaned.length > UTR_MAX_LENGTH) {
    return {
      valid: false,
      cleaned,
      error: `UPI Transaction Reference / UTR cannot exceed ${UTR_MAX_LENGTH} characters.`,
    };
  }
  if (/\s/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'UPI Transaction Reference / UTR should not contain spaces.',
    };
  }
  return { valid: true, cleaned, error: '' };
}
