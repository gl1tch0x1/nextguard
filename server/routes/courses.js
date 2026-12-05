import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import { optionalAuth } from '../middleware/auth.js';
import { getFallbackCourses } from '../lib/fallbackContent.js';

const router = Router();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ courses: getFallbackCourses(), source: 'fallback' });
    }
    const isStaff = ['administrator', 'instructor'].includes(req.user?.role);
    const includeDrafts = req.query.includeDrafts === 'true' && isStaff;
    const filter = includeDrafts ? {} : { published: true };

    const records = await Course.find(filter)
      .select('-lessons')
      .sort({ title: 1 })
      .lean();
    if (!records || records.length === 0) {
      return res.json({ courses: getFallbackCourses(), source: 'fallback' });
    }
    res.json({ courses: records, source: 'database' });
  } catch (e) {
    console.warn('Falling back to static courses:', e.message);
    res.json({ courses: getFallbackCourses(), source: 'fallback' });
  }
});

router.get('/:slug', optionalAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const fallbackList = getFallbackCourses();
    const fallbackMatch = fallbackList.find(c => c.slug === slug || c._id === slug);

    if (mongoose.connection.readyState !== 1) {
      if (fallbackMatch) return res.json({ course: fallbackMatch, source: 'fallback' });
      return res.status(404).json({ error: 'Course not found.' });
    }

    const isStaff = ['administrator', 'instructor'].includes(req.user?.role);
    let query = isStaff ? { slug } : { slug, published: true };
    if (mongoose.isValidObjectId(slug)) {
      query = isStaff ? { $or: [{ slug }, { _id: slug }] } : { $or: [{ slug }, { _id: slug }], published: true };
    }
    
    // For public (non-staff) access, project out lesson content and quiz answers
    const projection = isStaff ? {} : {
      'lessons.content': 0,
      'lessons.quiz.correctIndex': 0,
      'lessons.quiz.explanation': 0
    };
    
    const course = await Course.findOne(query)
      .populate('instructor', 'name email')
      .select(projection)
      .lean();
    if (!course) {
      if (fallbackMatch) return res.json({ course: fallbackMatch, source: 'fallback' });
      return res.status(404).json({ error: 'Course not found.' });
    }
    res.json({ course, source: 'database' });
  } catch (e) {
    const fallbackList = getFallbackCourses();
    const fallbackMatch = fallbackList.find(c => c.slug === req.params.slug || c._id === req.params.slug);
    if (fallbackMatch) return res.json({ course: fallbackMatch, source: 'fallback' });
    next(e);
  }
});

export default router;
