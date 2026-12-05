import crypto from 'node:crypto';
import Order from '../models/Order.js';
import Enrollment from '../models/Enrollment.js';
import { getClientOrigins } from './clientOrigins.js';

const STRIPE_API = 'https://api.stripe.com/v1';

export function demoCheckoutEnabled() {
  if (process.env.ENABLE_DEMO_CHECKOUT === 'true') return true;
  if (process.env.ENABLE_DEMO_CHECKOUT === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

export function stripeEnabled() {
  return Boolean((process.env.STRIPE_SECRET_KEY || '').trim());
}

/**
 * Resolve a promotional code to a percentage discount. Configure codes with
 * `PROMO_CODES=CODE:PERCENT,OTHERCODE:PERCENT`. The default list matches the
 * codes advertised in the storefront.
 */
export function resolvePromo(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return null;
  const configured = process.env.PROMO_CODES || 'OFFENSIVE20:20,NEXGUARD20:20,HACKER20:20,CYBER50:50';
  for (const entry of configured.split(',')) {
    const [name, value] = entry.split(':');
    if (String(name || '').trim().toUpperCase() !== clean) continue;
    const percent = Math.max(0, Math.min(100, Number(value) || 0));
    return percent > 0 ? { code: clean, percent } : null;
  }
  return null;
}

export function allowedOrigin(req) {
  const configured = getClientOrigins();
  const requestOrigin = req?.headers?.origin;
  if (requestOrigin && configured.includes(requestOrigin)) return requestOrigin;
  if (configured.length) return configured[0];
  if (process.env.NODE_ENV !== 'production') return 'http://localhost:5173';
  throw new Error('Set CLIENT_ORIGIN to the public application origin before enabling Stripe checkout.');
}

/**
 * Create a Stripe Checkout Session for a pending order.
 */
export async function createStripeCheckoutSession(order, origin) {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key) throw new Error('Stripe is not configured.');

  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('success_url', `${origin}/#platform`);
  params.set('cancel_url', `${origin}/#academy`);
  params.set('client_reference_id', String(order._id));
  params.set('metadata[orderId]', String(order._id));
  params.set('metadata[userId]', String(order.user));

  order.items.forEach((item, index) => {
    params.set(`line_items[${index}][quantity]`, '1');
    params.set(`line_items[${index}][price_data][currency]`, (item.currency || order.currency || 'usd').toLowerCase());
    // Promotional discounts are applied proportionally so Stripe charges the
    // same payable amount stored on the order.
    const ratio = order.originalAmount ? order.totalAmount / order.originalAmount : 1;
    params.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(Number(item.price) * ratio * 100)));
    params.set(`line_items[${index}][price_data][product_data][name]`, item.title);
    if (item.slug) {
      params.set(`line_items[${index}][price_data][product_data][description]`, `Nexguard Academy track: ${item.slug}`);
    }
  });

  const response = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.url) {
    const message = data?.error?.message || 'Stripe could not create a checkout session.';
    throw new Error(message);
  }
  return { id: data.id, url: data.url };
}

export async function retrieveStripeSession(sessionId) {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key || !sessionId) return null;
  const response = await fetch(`${STRIPE_API}/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${key}` }
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

/**
 * Mark an order paid and provision enrollments. Idempotent.
 */
export async function completeOrder(orderId, { paymentId, paymentMethod = 'stripe' } = {}) {
  const order = await Order.findById(orderId);
  if (!order) return null;

  if (order.status !== 'completed') {
    order.status = 'completed';
    order.paidAt = new Date();
    order.paymentId = paymentId || order.paymentId || `${paymentMethod}_${Date.now()}`;
    order.paymentMethod = paymentMethod;
    await order.save();
  }

  for (const item of order.items) {
    if (item.type !== 'course') continue;
    await Enrollment.findOneAndUpdate(
      { user: order.user, course: item.itemId },
      { $setOnInsert: { user: order.user, course: item.itemId } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  return order;
}

/**
 * Revoke enrollments that came from a refunded order.
 */
export async function revokeOrderEnrollments(order) {
  if (!order?.items?.length) return;
  const courseIds = order.items.filter((i) => i.type === 'course').map((i) => i.itemId);
  if (courseIds.length) {
    await Enrollment.deleteMany({ user: order.user, course: { $in: courseIds } });
  }
}

export async function syncOrderFromStripe(order) {
  if (!order || order.status === 'completed') return order;
  const sessionId = order.metadata?.stripeSessionId;
  if (!sessionId) return order;
  const session = await retrieveStripeSession(sessionId);
  if (session?.payment_status === 'paid') {
    return completeOrder(order._id, {
      paymentId: session.payment_intent || session.id,
      paymentMethod: 'stripe'
    });
  }
  return order;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyStripeSignature(rawBody, signatureHeader, secret) {
  if (!secret || !signatureHeader || !rawBody) return false;
  const parts = String(signatureHeader).split(',').reduce((acc, part) => {
    const [key, value] = part.split('=');
    if (key && value) acc[key] = value;
    return acc;
  }, {});
  const timestamp = Number(parts.t);
  if (!timestamp || !parts.v1) return false;
  // Reject events older than five minutes (replay protection).
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;

  const payload = `${timestamp}.${Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return safeEqual(expected, parts.v1);
}

/**
 * Express handler. Must be mounted with express.raw() so the raw payload is
 * available for signature verification.
 */
export async function stripeWebhookHandler(req, res) {
  const secret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!secret) return res.status(503).json({ error: 'Stripe webhook is not configured.' });

  if (!verifyStripeSignature(req.body, req.headers['stripe-signature'], secret)) {
    return res.status(400).json({ error: 'Invalid Stripe signature.' });
  }

  let event;
  try {
    event = JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString('utf8') : req.body);
  } catch {
    return res.status(400).json({ error: 'Invalid webhook payload.' });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data?.object || {};
      const orderId = session.metadata?.orderId || session.client_reference_id;
      if (orderId) {
        await completeOrder(orderId, {
          paymentId: session.payment_intent || session.id,
          paymentMethod: 'stripe'
        });
      }
    }
    return res.json({ received: true });
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', event: 'stripe_webhook_failed', message: error.message }));
    return res.status(500).json({ error: 'Webhook processing failed.' });
  }
}
