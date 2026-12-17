import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GEO_ERROR_CODE,
  buildLocationDisplayValue,
  getGeolocationErrorInfo,
  requestBrowserLocation,
} from '../geolocationHelper.js';

test('buildLocationDisplayValue populates GPS coordinates and updates previous GPS values', () => {
  assert.equal(buildLocationDisplayValue('', 16.748812, 80.641935), 'GPS (16.748812, 80.641935)');
  assert.equal(
    buildLocationDisplayValue('Mylavaram', 16.748812, 80.641935),
    'Mylavaram — GPS (16.748812, 80.641935)'
  );
  assert.equal(
    buildLocationDisplayValue('Mylavaram — GPS (16.0, 80.0)', 16.748812, 80.641935),
    'Mylavaram — GPS (16.748812, 80.641935)'
  );
});

test('getGeolocationErrorInfo provides browser settings instructions when permission is denied', () => {
  const denied = getGeolocationErrorInfo({ code: GEO_ERROR_CODE.PERMISSION_DENIED });
  assert.equal(denied.type, 'error');
  assert.match(denied.message, /permission was denied/i);
  assert.match(denied.hint, /Android Chrome/i);
  assert.match(denied.hint, /iPhone Safari/i);

  const unavailable = getGeolocationErrorInfo({ code: GEO_ERROR_CODE.POSITION_UNAVAILABLE });
  assert.equal(unavailable.type, 'error');
  assert.match(unavailable.message, /GPS|Location Services/i);

  const timeout = getGeolocationErrorInfo({ code: GEO_ERROR_CODE.TIMEOUT });
  assert.equal(timeout.type, 'warning');
  assert.match(timeout.message, /timed out/i);
});

test('requestBrowserLocation rejects cleanly when browser geolocation is unsupported', async () => {
  await assert.rejects(
    () => requestBrowserLocation(null),
    (err) => err.type === 'error' && /does not support/i.test(err.message)
  );
});

test('requestBrowserLocation falls back to network accuracy after high-accuracy timeout', async () => {
  const calls = [];
  const mockGeo = {
    getCurrentPosition(success, error, options) {
      calls.push(options);
      if (options.enableHighAccuracy) {
        error({ code: GEO_ERROR_CODE.TIMEOUT });
      } else {
        success({ coords: { latitude: 16.7488123, longitude: 80.6419354, accuracy: 35 } });
      }
    },
  };

  const result = await requestBrowserLocation(mockGeo);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].enableHighAccuracy, true);
  assert.equal(calls[1].enableHighAccuracy, false);
  assert.equal(result.lat, 16.748812);
  assert.equal(result.lng, 80.641935);
});

test('requestBrowserLocation does not retry when permission is denied', async () => {
  let callCount = 0;
  const mockGeo = {
    getCurrentPosition(_success, error) {
      callCount += 1;
      error({ code: GEO_ERROR_CODE.PERMISSION_DENIED });
    },
  };

  await assert.rejects(
    () => requestBrowserLocation(mockGeo),
    (err) => err.type === 'error' && /permission was denied/i.test(err.message)
  );
  assert.equal(callCount, 1);
});
