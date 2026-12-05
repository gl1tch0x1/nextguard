import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';
import { fallbackOrders } from '../lib/fallbackContent.js';

const router = Router();
router.use(requireAuth);

// POST /api/orders - Create a new order from cart items
router.post('/', async (req, res, next) => {
  try {
    const { items } = req.body || {};
    
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item.' });
    }

    // Validate items and calculate total
    const validatedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      if (item.type !== 'course') {
        return res.status(400).json({ error: 'Only course purchases are currently supported.' });
      }

      if (!mongoose.isValidObjectId(item.itemId)) {
        return res.status(400).json({ error: 'Invalid course ID.' });
      }

      const course = await Course.findOne({ _id: item.itemId, published: true });
      if (!course) {
        return res.status(404).json({ error: `Course not found: ${item.itemId}` });
      }

      // Check if already enrolled
      const existingEnrollment = await Enrollment.findOne({
        user: req.user.id,
        course: item.itemId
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

    // Create order
    const order = await Order.create({
      user: req.user.id,
      items: validatedItems,
      totalAmount,
      currency: 'USD',
      status: 'pending',
      paymentMethod: 'demo', // Can be updated to stripe/paypal later
      metadata: {
        itemCount: validatedItems.length
      }
    });

    // For demo purposes, auto-complete the order
    // In production, this would integrate with Stripe/PayPal
    order.status = 'completed';
    order.paidAt = new Date();
    order.paymentId = `demo_payment_${Date.now()}`;
    await order.save();

    // Create enrollments for all purchased courses
    const enrollments = [];
    for (const item of validatedItems) {
      const enrollment = await Enrollment.findOneAndUpdate(
        { user: req.user.id, course: item.itemId },
        { $setOnInsert: { user: req.user.id, course: item.itemId } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      enrollments.push(enrollment);
    }

    res.status(201).json({
      order,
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

// GET /api/orders - Get user's order history
router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ orders: fallbackOrders });
    }
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ orders });
  } catch (e) {
    res.json({ orders: fallbackOrders });
  }
});

// GET /api/orders/:id - Get specific order details
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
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
