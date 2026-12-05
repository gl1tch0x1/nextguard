import { Router } from 'express';
import mongoose from 'mongoose';
import Service from '../models/Service.js';
import Research from '../models/Research.js';
import Enrollment from '../models/Enrollment.js';
import { fallbackServices, fallbackResearch } from '../lib/fallbackContent.js';

const router = Router();

// Public certificate verification (no authentication required so employers can
// validate a credential without an account).
router.get('/certificates/:certificateId', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ valid: false, error: 'Verification service unavailable.' });
    }
    const { certificateId } = req.params;
    const enrollment = await Enrollment.findOne({ certificateId })
      .populate('user', 'name')
      .populate('course', 'title slug')
      .lean();
    if (!enrollment || !enrollment.course) {
      return res.status(404).json({ valid: false, error: 'Certificate not found.' });
    }
    res.json({
      valid: true,
      certificate: {
        id: enrollment.certificateId,
        recipient: enrollment.user?.name || 'Nexguard Graduate',
        courseTitle: enrollment.course.title,
        courseSlug: enrollment.course.slug,
        issuedAt: enrollment.certificateIssuedAt
      }
    });
  } catch (e) {
    next(e);
  }
});

router.get('/services', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ services: fallbackServices, source: 'fallback' });
    }
    const services = await Service.find({ published: true })
      .sort({ number: 1, title: 1 })
      .lean();
    if (!services || services.length === 0) {
      return res.json({ services: fallbackServices, source: 'fallback' });
    }
    res.json({ services, source: 'database' });
  } catch (e) {
    console.warn('Falling back to static services:', e.message);
    res.json({ services: fallbackServices, source: 'fallback' });
  }
});

router.get('/services/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    if (mongoose.connection.readyState !== 1) {
      const match = fallbackServices.find(s => s.slug === slug);
      if (match) return res.json({ service: match, source: 'fallback' });
      return res.status(404).json({ error: 'Service not found.' });
    }
    let query = { slug, published: true };
    if (mongoose.isValidObjectId(slug)) {
      query = { $or: [{ slug }, { _id: slug }], published: true };
    }
    const service = await Service.findOne(query).lean();
    if (!service) {
      const match = fallbackServices.find(s => s.slug === slug);
      if (match) return res.json({ service: match, source: 'fallback' });
      return res.status(404).json({ error: 'Service not found.' });
    }
    res.json({ service });
  } catch (e) {
    const match = fallbackServices.find(s => s.slug === req.params.slug);
    if (match) return res.json({ service: match, source: 'fallback' });
    next(e);
  }
});

router.get('/research', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ research: fallbackResearch, source: 'fallback' });
    }
    const research = await Research.find({ status: 'published' })
      .select('title slug category summary tags keyFindings readTimeMinutes url authorName authorRole publishedAt')
      .sort({ publishedAt: -1 })
      .limit(100)
      .lean();
    if (!research || research.length === 0) {
      return res.json({ research: fallbackResearch, source: 'fallback' });
    }
    res.json({ research, source: 'database' });
  } catch (e) {
    console.warn('Falling back to static research:', e.message);
    res.json({ research: fallbackResearch, source: 'fallback' });
  }
});

export default router;
