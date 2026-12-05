import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { fallbackCourses } from '../lib/fallbackContent.js';

const router = Router();
router.use(requireAuth, requireRole('instructor', 'administrator'));
router.get('/courses', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ courses: fallbackCourses });
    }
    const filter = req.user.role === 'administrator' ? {} : { instructor: req.user.id };
    res.json({ courses: await Course.find(filter).sort({ updatedAt: -1 }).lean() });
  } catch (e) {
    res.json({ courses: fallbackCourses });
  }
});
router.patch('/courses/:id/lessons', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid course.' });
    if (!Array.isArray(req.body?.lessons) || req.body.lessons.length > 100) return res.status(400).json({ error: 'Lessons must be an array of up to 100 items.' });
    const filter = { _id: req.params.id };
    if (req.user.role !== 'administrator') filter.instructor = req.user.id;
    
    // Fetch existing course to preserve lesson IDs
    const existingCourse = await Course.findOne(filter);
    if (!existingCourse) return res.status(404).json({ error: 'Course not found or not assigned to this instructor.' });
    
    // Create a map of existing lesson IDs by order for preservation
    const existingLessonsMap = new Map();
    (existingCourse.lessons || []).forEach(lesson => {
      if (lesson._id) {
        existingLessonsMap.set(lesson.order, lesson._id);
      }
    });
    
    // Build lessons array, preserving _id for existing lessons
    const lessons = req.body.lessons.map((l, i) => {
      const existingId = existingLessonsMap.get(l.order !== undefined ? l.order : i);
      return {
        _id: existingId || new mongoose.Types.ObjectId(),
        title: String(l.title || '').trim().slice(0, 180),
        summary: String(l.summary || '').trim().slice(0, 600),
        content: String(l.content || '').trim().slice(0, 20000),
        order: Number.isFinite(Number(l.order)) ? Number(l.order) : i,
        durationMinutes: Math.max(1, Math.min(600, Number(l.durationMinutes) || 10)),
        quiz: Array.isArray(l.quiz) ? l.quiz.slice(0, 20).map(q => {
          const options = Array.isArray(q.options) ? q.options.slice(0, 8).map(x => String(x).slice(0, 240)) : [];
          const rawIndex = Number(q.correctIndex) || 0;
          return {
            _id: mongoose.isValidObjectId(q._id) ? q._id : new mongoose.Types.ObjectId(),
            question: String(q.question || '').slice(0, 500),
            options,
            correctIndex: Math.max(0, Math.min(Math.max(0, options.length - 1), rawIndex)),
            explanation: String(q.explanation || '').slice(0, 1000)
          };
        }) : []
      };
    });
    
    if (lessons.some(l => l.title.length < 2)) return res.status(400).json({ error: 'Each lesson needs a title.' });
    
    existingCourse.lessons = lessons;
    await existingCourse.save();
    
    res.json({ course: existingCourse });
  } catch (e) {
    next(e);
  }
});
// Course publication toggle for instructors & administrators
router.patch('/courses/:id/publish', requireRole('instructor', 'administrator'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid course.' });
    const filter = { _id: req.params.id };
    if (req.user.role !== 'administrator') filter.instructor = req.user.id;
    const course = await Course.findOneAndUpdate(filter, { $set: { published: Boolean(req.body?.published) } }, { new: true });
    if (!course) return res.status(404).json({ error: 'Course not found or not assigned to this instructor.' });
    res.json({ course });
  } catch (e) { next(e); }
});
export default router;
