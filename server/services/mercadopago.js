/**
 * Mercado Pago Checkout Pro & Webhook service.
 * Uses native fetch against the Mercado Pago REST API when
 * MERCADOPAGO_ACCESS_TOKEN is configured, and falls back to a
 * local sandbox/mock mode when no token is set.
 */

import crypto from 'node:crypto';

const MP_API_BASE = 'https://api.mercadopago.com';

export function isMercadoPagoConfigured() {
  return Boolean(globalThis.process?.env?.MERCADOPAGO_ACCESS_TOKEN?.trim());
}

export async function createMercadoPagoPreference({ order, items, payerEmail, baseUrl }) {
  const token = globalThis.process?.env?.MERCADOPAGO_ACCESS_TOKEN?.trim();

  if (!token) {
    return {
      mode: 'sandbox',
      preferenceId: `mock_pref_${order.id}_${Date.now()}`,
      initPoint: `${baseUrl}/perfil?payment=sandbox_approved&orderId=${order.id}`,
      sandboxInitPoint: `${baseUrl}/perfil?payment=sandbox_approved&orderId=${order.id}`,
    };
  }

  const webhookUrl = globalThis.process?.env?.MERCADOPAGO_WEBHOOK_URL?.trim();

  const payload = {
    external_reference: String(order.id),
    items: items.map((item) => ({
      id: String(item.productId),
      title: item.title || `Produto #${item.productId}`,
      quantity: item.quantity,
      unit_price: Number(item.price),
      currency_id: 'BRL',
    })),
    payer: payerEmail ? { email: payerEmail } : undefined,
    back_urls: {
      success: `${baseUrl}/perfil?payment=success&orderId=${order.id}`,
      failure: `${baseUrl}/perfil?payment=failure&orderId=${order.id}`,
      pending: `${baseUrl}/perfil?payment=pending&orderId=${order.id}`,
    },
    auto_return: 'approved',
    ...(webhookUrl ? { notification_url: webhookUrl } : {}),
  };

  const response = await fetch(`${MP_API_BASE}/checkout/preferences`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Mercado Pago preference error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return {
    mode: 'live',
    preferenceId: data.id,
    initPoint: data.init_point,
    sandboxInitPoint: data.sandbox_init_point,
  };
}

export function verifyMercadoPagoSignature({
  xSignature,
  xRequestId,
  dataId,
  secret = globalThis.process?.env?.MERCADOPAGO_WEBHOOK_SECRET?.trim(),
}) {
  if (!secret) {
    return true;
  }
  if (!xSignature || !dataId) {
    return false;
  }

  const parts = Object.fromEntries(
    String(xSignature)
      .split(',')
      .map((part) => part.trim().split('='))
      .filter(([k, v]) => k && v)
  );

  if (!parts.ts || !parts.v1) {
    return false;
  }

  const manifest = `id:${dataId};request-id:${xRequestId || ''};ts:${parts.ts};`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(manifest)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(parts.v1, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export async function fetchMercadoPagoPayment(paymentId) {
  const token = globalThis.process?.env?.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!token) {
    return null;
  }

  const response = await fetch(`${MP_API_BASE}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Mercado Pago payment lookup error (${response.status}): ${errorText}`);
  }

  return response.json();
}
