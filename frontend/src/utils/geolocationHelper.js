/**
 * Browser geolocation helpers tailored for Android Chrome & iPhone Safari over HTTPS.
 */

export const GEO_ERROR_CODE = {
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
};

/**
 * Formats GPS latitude and longitude into the deliveryLocation input while preserving
 * any area/locality text the user already typed and replacing previous GPS coordinates.
 */
export function buildLocationDisplayValue(existingValue, lat, lng) {
  const gpsLabel = `GPS (${lat}, ${lng})`;
  const trimmed = String(existingValue || '').trim();
  if (!trimmed) {
    return gpsLabel;
  }
  const withoutOldGps = trimmed.replace(/\s*[—-]?\s*GPS\s*\([^)]*\)/gi, '').trim();
  return withoutOldGps ? `${withoutOldGps} — ${gpsLabel}` : gpsLabel;
}

/**
 * Returns a user-friendly status object { type: 'error' | 'warning', message, hint }
 * based on GeolocationPositionError codes.
 */
export function getGeolocationErrorInfo(error) {
  const code = error?.code;

  if (code === GEO_ERROR_CODE.PERMISSION_DENIED) {
    return {
      type: 'error',
      message: 'Location permission was denied.',
      hint:
        'To enable location: On Android Chrome, tap the tune/lock icon beside the URL → Permissions → Location → Allow. On iPhone Safari, open iPhone Settings → Privacy & Security → Location Services → Safari Websites → While Using the App, then reload this page.',
    };
  }

  if (code === GEO_ERROR_CODE.POSITION_UNAVAILABLE) {
    return {
      type: 'error',
      message: 'Unable to detect your location because GPS or device Location Services appear to be off.',
      hint: 'Turn on Location/GPS in your phone quick settings and tap "Use Current Location" again, or type your area manually.',
    };
  }

  if (code === GEO_ERROR_CODE.TIMEOUT) {
    return {
      type: 'warning',
      message: 'Location request timed out due to a weak GPS signal.',
      hint: 'Try again near a window/outdoors, or type your area and street address manually.',
    };
  }

  return {
    type: 'error',
    message: 'Could not detect your current location.',
    hint: 'Please type your delivery area/locality manually.',
  };
}

/**
 * Requests current GPS position on user tap.
 * Attempts high-accuracy GPS first, then falls back to network/Wi-Fi location
 * if high-accuracy times out or is unavailable indoors on mobile devices.
 */
export function requestBrowserLocation(geolocation = globalThis.navigator?.geolocation) {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      reject({
        type: 'error',
        message: 'Location access requires a secure HTTPS connection.',
        hint: 'Open the deployed HTTPS site or enter your delivery area manually.',
      });
      return;
    }

    if (!geolocation || typeof geolocation.getCurrentPosition !== 'function') {
      reject({
        type: 'error',
        message: 'Your browser does not support automatic location detection.',
        hint: 'Please type your delivery area/locality manually below.',
      });
      return;
    }

    const onSuccess = (position) => {
      const lat = Number(position.coords.latitude.toFixed(6));
      const lng = Number(position.coords.longitude.toFixed(6));
      resolve({ lat, lng, accuracy: position.coords.accuracy ?? null });
    };

    // High-accuracy GPS first (short cache allowed so repeat taps on mobile respond quickly)
    geolocation.getCurrentPosition(
      onSuccess,
      (primaryError) => {
        if (primaryError?.code === GEO_ERROR_CODE.PERMISSION_DENIED) {
          reject(getGeolocationErrorInfo(primaryError));
          return;
        }

        // Retry with network/Wi-Fi accuracy for indoor Android Chrome & iPhone Safari reliability
        geolocation.getCurrentPosition(
          onSuccess,
          (fallbackError) => {
            reject(getGeolocationErrorInfo(fallbackError || primaryError));
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}
