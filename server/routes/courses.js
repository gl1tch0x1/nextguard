import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import { optionalAuth } from '../middleware/auth.js';
import { getFallbackCourses } from '../lib/fallbackContent.js';

const router = Router();

const isStaffRole = (role) => ['administrator', 'instructor'].includes(role);

/**
 * Strip paid/premium lesson payloads before a course is sent to a public or
 * non-enrolled caller. Mirrors the projection used for database records so the
 * static fallback catalogue cannot leak lesson content or quiz answers.
 */
function publicCourse(course, { includeLessons = false, isStaff = false } = {}) {
  if (!course || isStaff) return course;
  const safe = { ...course };
  if (Array.isArray(safe.lessons)) {
    if (includeLessons) {
      safe.lessons = safe.lessons.map((lesson) => ({
        ...lesson,
        content: undefined,
        quiz: Array.isArray(lesson.quiz)
          ? lesson.quiz.map((q) => ({ _id: q._id, question: q.question, options: q.options }))
          : lesson.quiz
      }));
    } else {
      delete safe.lessons;
    }
  }
  return safe;
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const isStaff = isStaffRole(req.user?.role);
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        courses: getFallbackCourses().map((c) => publicCourse(c, { isStaff })),
        source: 'fallback'
      });
    }
    const includeDrafts = req.query.includeDrafts === 'true' && isStaff;
    const filter = includeDrafts ? {} : { published: true };

    const records = await Course.find(filter)
      .select('-lessons')
      .sort({ title: 1 })
      .lean();
    if (!records || records.length === 0) {
      return res.json({
        courses: getFallbackCourses().map((c) => publicCourse(c, { isStaff })),
        source: 'fallback'
      });
    }
    res.json({ courses: records, source: 'database' });
  } catch (e) {
    console.warn('Falling back to static courses:', e.message);
    res.json({
      courses: getFallbackCourses().map((c) => publicCourse(c, { isStaff: isStaffRole(req.user?.role) })),
      source: 'fallback'
    });
  }
});

router.get('/:slug', optionalAuth, async (req, res, next) => {
  try {
    const { slug } = req.params;
    const isStaff = isStaffRole(req.user?.role);
    const fallbackList = getFallbackCourses();
    const fallbackMatch = fallbackList.find(c => c.slug === slug || c._id === slug);

    if (mongoose.connection.readyState !== 1) {
      if (fallbackMatch) {
        return res.json({
          course: publicCourse(fallbackMatch, { includeLessons: true, isStaff }),
          source: 'fallback'
        });
      }
      return res.status(404).json({ error: 'Course not found.' });
    }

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
      if (fallbackMatch) {
        return res.json({
          course: publicCourse(fallbackMatch, { includeLessons: true, isStaff }),
          source: 'fallback'
        });
      }
      return res.status(404).json({ error: 'Course not found.' });
    }
    res.json({ course, source: 'database' });
  } catch (e) {
    const fallbackList = getFallbackCourses();
    const fallbackMatch = fallbackList.find(c => c.slug === req.params.slug || c._id === req.params.slug);
    if (fallbackMatch) {
      return res.json({
        course: publicCourse(fallbackMatch, { includeLessons: true, isStaff: isStaffRole(req.user?.role) }),
        source: 'fallback'
      });
    }
    next(e);
  }
});

export default router;
