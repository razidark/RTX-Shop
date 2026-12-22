import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyMercadoPagoSignature } from '../services/mercadopago.js';

test('verifyMercadoPagoSignature allows requests when no secret is configured', () => {
  assert.equal(
    verifyMercadoPagoSignature({ xSignature: '', xRequestId: '', dataId: '123', secret: '' }),
    true
  );
});

test('verifyMercadoPagoSignature accepts a valid HMAC-SHA256 signature', () => {
  const secret = 'test_webhook_secret_123456';
  const dataId = '987654321';
  const xRequestId = 'req-abc-123';
  const ts = '1700000000';
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
  const v1 = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  assert.equal(
    verifyMercadoPagoSignature({
      xSignature: `ts=${ts},v1=${v1}`,
      xRequestId,
      dataId,
      secret,
    }),
    true
  );
});

test('verifyMercadoPagoSignature rejects tampered signatures', () => {
  assert.equal(
    verifyMercadoPagoSignature({
      xSignature: 'ts=1700000000,v1=deadbeef',
      xRequestId: 'req-abc-123',
      dataId: '987654321',
      secret: 'test_webhook_secret_123456',
    }),
    false
  );
});
