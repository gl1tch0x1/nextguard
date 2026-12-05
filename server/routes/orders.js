import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';
import {
  allowedOrigin,
  completeOrder,
  createStripeCheckoutSession,
  demoCheckoutEnabled,
  resolvePromo,
  stripeEnabled,
  syncOrderFromStripe
} from '../lib/payments.js';

const router = Router();
router.use(requireAuth);

// POST /api/orders - Create a new order from cart items
router.post('/', async (req, res, next) => {
  try {
    const { items } = req.body || {};

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Checkout is temporarily unavailable. Please try again shortly.' });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 25) {
      return res.status(400).json({ error: 'Order must contain between 1 and 25 items.' });
    }

    if (!stripeEnabled() && !demoCheckoutEnabled()) {
      return res.status(503).json({
        error: 'Online payments are not configured yet. Please contact support to complete enrollment.'
      });
    }

    // Validate items and calculate total
    const validatedItems = [];
    const seenCourseIds = new Set();
    let totalAmount = 0;

    for (const item of items) {
      if (item?.type !== 'course') {
        return res.status(400).json({ error: 'Only course purchases are currently supported.' });
      }

      const rawId = item.itemId || item.slug || item.id;
      if (!rawId || typeof rawId !== 'string') {
        return res.status(400).json({ error: 'Invalid course reference.' });
      }

      const course = mongoose.isValidObjectId(rawId)
        ? await Course.findOne({ _id: rawId, published: true })
        : await Course.findOne({ slug: rawId.trim().toLowerCase(), published: true });

      if (!course) {
        return res.status(404).json({ error: `Course not found: ${rawId}` });
      }

      if (seenCourseIds.has(String(course._id))) {
        return res.status(400).json({ error: `Duplicate course in order: ${course.title}` });
      }
      seenCourseIds.add(String(course._id));

      // Check if already enrolled
      const existingEnrollment = await Enrollment.findOne({
        user: req.user.id,
        course: course._id
      });

      if (existingEnrollment) {
        return res.status(409).json({ error: `Already enrolled in: ${course.title}` });
      }

      const price = Number(course.price) || 199;
      validatedItems.push({
        type: 'course',
        itemId: course._id,
        title: course.title,
        price,
        slug: course.slug
      });
      totalAmount += price;
    }

    const paymentMethod = stripeEnabled() ? 'stripe' : 'demo';

    // Validate promotional codes server-side so the client cannot grant itself
    // an arbitrary discount.
    const submittedPromo = typeof req.body?.promoCode === 'string' ? req.body.promoCode : '';
    const promo = resolvePromo(submittedPromo);
    if (submittedPromo.trim() && !promo) {
      return res.status(400).json({ error: 'That promotional code is invalid or expired.' });
    }
    const discountAmount = promo ? Math.round((totalAmount * promo.percent) / 100) : 0;
    const payableAmount = Math.max(0, totalAmount - discountAmount);

    // Create the order in a pending state first. It is only marked paid after
    // Stripe confirms payment or, in explicitly enabled demo mode, immediately.
    const order = await Order.create({
      user: req.user.id,
      items: validatedItems,
      totalAmount: payableAmount,
      originalAmount: totalAmount,
      discountAmount,
      promoCode: promo?.code || '',
      currency: 'USD',
      status: 'pending',
      paymentMethod,
      metadata: { itemCount: validatedItems.length }
    });

    // A fully discounted order does not need a payment provider.
    if (payableAmount === 0) {
      const completed = await completeOrder(order._id, {
        paymentId: `promo_${Date.now()}`,
        paymentMethod: 'demo'
      });
      const enrollments = await Enrollment.find({ user: req.user.id, course: { $in: validatedItems.map((i) => i.itemId) } });
      return res.status(201).json({
        order: completed,
        enrollments,
        message: 'Promotional code applied. You are now enrolled in your courses.'
      });
    }

    if (stripeEnabled()) {
      try {
        const session = await createStripeCheckoutSession(order, allowedOrigin(req));
        order.metadata = { ...(order.metadata || {}), stripeSessionId: session.id };
        await order.save();
        return res.status(201).json({
          order,
          requiresPayment: true,
          checkoutUrl: session.url,
          message: 'Redirecting to secure checkout.'
        });
      } catch (error) {
        order.status = 'failed';
        order.failedAt = new Date();
        await order.save();
        return res.status(502).json({ error: error.message || 'Could not start secure checkout.' });
      }
    }

    // Demo mode: complete without a real payment provider.
    const completed = await completeOrder(order._id, {
      paymentId: `demo_payment_${Date.now()}`,
      paymentMethod: 'demo'
    });
    const enrollments = await Enrollment.find({ user: req.user.id, course: { $in: validatedItems.map((i) => i.itemId) } });

    return res.status(201).json({
      order: completed,
      enrollments,
      message: 'Order completed successfully. You are now enrolled in your courses.'
    });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: 'Duplicate order detected.' });
    }
    next(e);
  }
});

// POST /api/orders/:id/confirm - Reconcile a pending Stripe order after redirect
router.post('/:id/confirm', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Payment reconciliation is temporarily unavailable.' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const synced = await syncOrderFromStripe(order);
    const enrollments = await Enrollment.find({
      user: req.user.id,
      course: { $in: (synced.items || []).map((i) => i.itemId) }
    });
    res.json({ order: synced, enrollments, paid: synced.status === 'completed' });
  } catch (e) {
    next(e);
  }
});

// GET /api/orders - Get user's order history
router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ orders: [] });
    }
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ orders });
  } catch (e) {
    res.json({ orders: [] });
  }
});

// GET /api/orders/:id - Get specific order details
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Order details are temporarily unavailable.' });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    }).lean();

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ order });
  } catch (e) {
    next(e);
  }
});

// POST /api/orders/:id/enroll - Manually trigger enrollment for completed orders
router.post('/:id/enroll', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Enrollment is temporarily unavailable.' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (order.status !== 'completed') {
      return res.status(400).json({ error: 'Order must be completed before enrollment.' });
    }

    // Create enrollments for all items
    const enrollments = [];
    for (const item of order.items) {
      if (item.type === 'course') {
        const enrollment = await Enrollment.findOneAndUpdate(
          { user: req.user.id, course: item.itemId },
          { $setOnInsert: { user: req.user.id, course: item.itemId } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        enrollments.push(enrollment);
      }
    }

    res.json({
      message: 'Enrollments created successfully.',
      enrollments
    });
  } catch (e) {
    next(e);
  }
});

export default router;
