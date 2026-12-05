import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { fallbackCourses } from '../lib/fallbackContent.js';

const router = Router();
router.use(requireAuth);

// In development, allow GET requests to use fallback data when DB is offline.
// In production or for mutations, always require the database.
router.use((req, res, next) => {
  const isMutation = ['POST', 'PATCH', 'DELETE'].includes(req.method);
  const dbDown = mongoose.connection.readyState !== 1;
  if (dbDown && (isMutation || process.env.NODE_ENV === 'production')) {
    return res.status(503).json({ error: 'Learning records are unavailable while the database is offline.' });
  }
  next();
});
router.get('/my-courses', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // In development without DB, return empty enrollments rather than 503
      return res.json({ enrollments: [], source: 'unavailable' });
    }
    const isStaff = ['administrator', 'instructor'].includes(req.user.role);
    const projection = isStaff ? {} : { 'lessons.content': 0, 'lessons.quiz.correctIndex': 0, 'lessons.quiz.explanation': 0 };
    const enrollments = await Enrollment.find({ user: req.user.id }).populate({
      path: 'course',
      match: { published: true },
      select: projection
    }).lean();
    res.json({ enrollments: enrollments.filter(e => e.course).map(e => ({ ...e, progress: e.course.lessons?.length ? Math.round(e.completedLessons.length / e.course.lessons.length * 100) : 0 })) });
  } catch (e) {
    res.json({ enrollments: [], source: 'error' });
  }
});
router.post('/enroll/:courseId', async (req, res, next) => {
  try { 
    if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ error: 'Invalid course.' });
    const course = await Course.findOne({ _id: req.params.courseId, published: true }); 
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    
    // Check if user has a completed order for this course
    const Order = (await import('../models/Order.js')).default;
    const hasOrder = await Order.findOne({
      user: req.user.id,
      'items.itemId': course._id,
      'items.type': 'course',
      status: 'completed'
    });
    
    // Allow enrollment if user has purchased the course OR is staff
    const isStaff = ['administrator', 'instructor'].includes(req.user.role);
    if (!hasOrder && !isStaff) {
      return res.status(403).json({ error: 'You must purchase this course before enrolling.' });
    }
    
    const enrollment = await Enrollment.findOneAndUpdate({ user: req.user.id, course: course.id }, { $setOnInsert: { user: req.user.id, course: course.id } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    res.status(201).json({ enrollment });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ error: 'Already enrolled.' }); next(e); }
});
router.get('/courses/:courseId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ error: 'Invalid course.' });

    if (mongoose.connection.readyState !== 1) {
      // In development without DB, try to serve from fallback content
      const fallback = fallbackCourses.find(c => c._id === req.params.courseId || c.slug === req.params.courseId);
      if (fallback) {
        const lessons = (fallback.lessons || []).map(l => ({ ...l, quiz: (l.quiz || []).map(q => ({ _id: q._id, question: q.question, options: q.options })) }));
        return res.json({ course: { ...fallback, lessons }, enrollment: null, source: 'fallback' });
      }
      return res.status(404).json({ error: 'Course not found.' });
    }

    const course = await Course.findOne({ _id: req.params.courseId, published: true }).lean();
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    const enrollment = await Enrollment.findOne({ user: req.user.id, course: course._id }).lean();
    if (!enrollment && !['instructor', 'administrator'].includes(req.user.role)) return res.status(403).json({ error: 'Enroll in this course to view its lessons.' });
    const lessons = (course.lessons || []).map(l => ({ ...l, quiz: (l.quiz || []).map(q => ({ _id: q._id, question: q.question, options: q.options })) }));
    res.json({ course: { ...course, lessons }, enrollment });
  } catch (e) { next(e); }
});
router.get('/courses/:courseId/certificate', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Certificate issuance is unavailable while the database is offline.' });
    }
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) return res.status(400).json({ error: 'Invalid course.' });

    const course = await Course.findOne({ _id: courseId, published: true }).lean();
    if (!course) return res.status(404).json({ error: 'Course not found.' });

    const enrollment = await Enrollment.findOne({ user: req.user.id, course: course._id });
    if (!enrollment) return res.status(403).json({ error: 'Enroll in this course before requesting a certificate.' });

    const totalLessons = course.lessons?.length || 0;
    const completedLessons = enrollment.completedLessons?.length || 0;
    if (totalLessons === 0 || completedLessons < totalLessons) {
      return res.status(409).json({ error: 'Complete every lesson in this track to unlock your certificate.' });
    }

    if (!enrollment.certificateId) {
      enrollment.certificateId = `NG-${new Date().getUTCFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      enrollment.certificateIssuedAt = new Date();
      if (!enrollment.completedAt) enrollment.completedAt = new Date();
      await enrollment.save();
    }

    const fingerprint = crypto
      .createHash('sha256')
      .update(`${enrollment.certificateId}|${req.user.id}|${course._id}|${course.slug}|${enrollment.completedAt?.toISOString?.() || ''}`)
      .digest('hex');

    res.json({
      certificate: {
        id: enrollment.certificateId,
        recipient: req.user.name || 'Nexguard Graduate',
        courseTitle: course.title,
        courseSlug: course.slug,
        issuedAt: enrollment.certificateIssuedAt,
        verificationHash: fingerprint,
        verificationUrl: `/api/certificates/${enrollment.certificateId}`
      }
    });
  } catch (e) {
    next(e);
  }
});

router.post('/courses/:courseId/lessons/:lessonId/complete', async (req, res, next) => {  try { const { courseId, lessonId } = req.params; if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(lessonId)) return res.status(400).json({ error: 'Invalid course or lesson.' });
    const course = await Course.findOne({ _id: courseId, published: true }); if (!course) return res.status(404).json({ error: 'Course not found.' });
    const lesson = course.lessons.id(lessonId); if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
    const enrollment = await Enrollment.findOne({ user: req.user.id, course: courseId }); if (!enrollment) return res.status(403).json({ error: 'Enroll before tracking progress.' });
    if (!enrollment.completedLessons.some(id => id.equals(lesson._id))) enrollment.completedLessons.push(lesson._id);
    if (enrollment.completedLessons.length >= course.lessons.length) enrollment.completedAt = new Date();
    await enrollment.save(); res.json({ enrollment, progress: Math.round(enrollment.completedLessons.length / Math.max(1, course.lessons.length) * 100) });
  } catch (e) { next(e); }
});
router.post('/courses/:courseId/lessons/:lessonId/quiz', async (req, res, next) => {
  try { const { courseId, lessonId } = req.params; if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(lessonId)) return res.status(400).json({ error: 'Invalid course or lesson.' });
    const course = await Course.findOne({ _id: courseId, published: true }); const enrollment = await Enrollment.findOne({ user: req.user.id, course: courseId });
    if (!course || !enrollment) return res.status(403).json({ error: 'A valid course enrollment is required.' });
    const lesson = course.lessons.id(lessonId); if (!lesson || !lesson.quiz?.length) return res.status(404).json({ error: 'Quiz not found.' });
    const answers = req.body?.answers;
    const answersValid = Array.isArray(answers) &&
      answers.length === lesson.quiz.length &&
      answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < (lesson.quiz[i]?.options?.length || 0));
    if (!answersValid) return res.status(400).json({ error: 'Submit one selected option per question.' });
    const score = lesson.quiz.reduce((n, q, i) => n + (q.correctIndex === answers[i] ? 1 : 0), 0);
    enrollment.quizAttempts.push({ lessonId: lesson._id, score, total: lesson.quiz.length, submittedAt: new Date() }); await enrollment.save();
    res.json({ score, total: lesson.quiz.length, percentage: Math.round(score / lesson.quiz.length * 100), passed: score / lesson.quiz.length >= 0.7, explanations: lesson.quiz.map((q, i) => ({ correctIndex: q.correctIndex, explanation: q.explanation, selected: answers[i] })) });
  } catch (e) { next(e); }
});
export default router;
