import test from 'node:test';
import assert from 'node:assert/strict';
import { UTR_MAX_LENGTH, UTR_MIN_LENGTH, validateUtr } from '../paymentValidation.js';
import { computeDashboardMetrics } from '../adminAnalytics.js';

test('validateUtr rejects empty or whitespace-only UTR', () => {
  assert.equal(validateUtr('').valid, false);
  assert.equal(validateUtr('     ').valid, false);
});

test('validateUtr enforces minimum length of 6 characters', () => {
  assert.equal(UTR_MIN_LENGTH, 6);
  assert.equal(validateUtr('12345').valid, false);
  assert.equal(validateUtr('  12345  ').valid, false);
  assert.equal(validateUtr('123456').valid, true);
});

test('validateUtr enforces maximum length of 100 characters', () => {
  assert.equal(UTR_MAX_LENGTH, 100);
  const exactMax = 'A'.repeat(100);
  const overMax = 'A'.repeat(101);
  assert.equal(validateUtr(exactMax).valid, true);
  assert.equal(validateUtr(overMax).valid, false);
});

test('validateUtr rejects internal whitespace and trims outer spaces', () => {
  assert.equal(validateUtr('UTR 123456').valid, false);
  const res = validateUtr('  UTR445566778899  ');
  assert.equal(res.valid, true);
  assert.equal(res.cleaned, 'UTR445566778899');
});

test('computeDashboardMetrics counts pending UPI verification orders accurately', () => {
  const sampleOrders = [
    {
      id: 10,
      orderReference: 'AS-261216-TEST1',
      orderStatus: 'NEW',
      paymentMethod: 'UPI_QR',
      paymentStatus: 'PAYMENT_VERIFICATION_PENDING',
      transactionReference: 'UTR1234567890',
      totalAmount: 250,
      createdAt: new Date().toISOString(),
    },
    {
      id: 11,
      orderReference: 'AS-261216-TEST2',
      orderStatus: 'DELIVERED',
      paymentMethod: 'UPI_QR',
      paymentStatus: 'VERIFIED',
      transactionReference: 'UTR0987654321',
      totalAmount: 150,
      createdAt: new Date().toISOString(),
    },
  ];

  const metrics = computeDashboardMetrics(sampleOrders);
  assert.equal(metrics.pendingUpiCount, 1);
  assert.equal(metrics.newCount, 1);
  assert.equal(metrics.completedCount, 1);
});
