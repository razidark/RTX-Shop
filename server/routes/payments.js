import express from 'express';
import prisma from '../db.js';
import { verifyToken } from './auth.js';
import {
  createMercadoPagoPreference,
  fetchMercadoPagoPayment,
  isMercadoPagoConfigured,
  verifyMercadoPagoSignature,
} from '../services/mercadopago.js';

const router = express.Router();

// Check payment provider status
router.get('/status', (_req, res) => {
  res.json({
    provider: 'mercadopago',
    mode: isMercadoPagoConfigured() ? 'live' : 'sandbox',
  });
});

// Create a Mercado Pago Checkout Pro preference for an existing order
router.post('/mercadopago/preference', verifyToken, async (req, res) => {
  try {
    const orderId = Number(req.body?.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: 'ID do pedido inválido' });
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: req.user.userId },
      include: {
        items: { include: { product: true } },
        user: { select: { email: true } },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const baseUrl =
      globalThis.process?.env?.FRONTEND_URL?.trim() || 'http://localhost:5173';

    const preference = await createMercadoPagoPreference({
      order,
      items: order.items.map((item) => ({
        productId: item.productId,
        title: item.product?.name,
        quantity: item.quantity,
        price: item.price,
      })),
      payerEmail: order.user?.email,
      baseUrl,
    });

    res.json(preference);
  } catch (error) {
    console.error('Error creating Mercado Pago preference:', error);
    res.status(500).json({ error: 'Erro ao iniciar pagamento no Mercado Pago' });
  }
});

// Webhook endpoint for Mercado Pago payment notifications
router.post('/mercadopago/webhook', async (req, res) => {
  try {
    const topic = req.query?.topic || req.body?.type;
    const paymentId = req.query?.id || req.body?.data?.id;

    if (topic !== 'payment' || !paymentId) {
      return res.status(200).json({ received: true, ignored: true });
    }

    const isValidSig = verifyMercadoPagoSignature({
      xSignature: req.headers['x-signature'],
      xRequestId: req.headers['x-request-id'],
      dataId: paymentId,
    });

    if (!isValidSig) {
      return res.status(401).json({ error: 'Assinatura do webhook inválida' });
    }

    const payment = await fetchMercadoPagoPayment(paymentId);
    if (!payment || !payment.external_reference) {
      return res.status(200).json({ received: true, skipped: true });
    }

    const orderId = Number(payment.external_reference);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(200).json({ received: true, invalidReference: true });
    }

    let nextStatus = null;
    if (payment.status === 'approved') {
      nextStatus = 'PAID';
    } else if (payment.status === 'rejected' || payment.status === 'cancelled') {
      nextStatus = 'CANCELLED';
    }

    if (nextStatus) {
      await prisma.order.updateMany({
        where: { id: orderId },
        data: { status: nextStatus },
      });
    }

    res.status(200).json({ received: true, orderId, status: nextStatus || payment.status });
  } catch (error) {
    console.error('Error processing Mercado Pago webhook:', error);
    res.status(500).json({ error: 'Erro ao processar webhook' });
  }
});

export default router;
