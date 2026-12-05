import React from 'react';
import { BookOpen, ArrowUpRight, Plus, Award } from 'lucide-react';

export default function LearningView({
  courses = [],
  enrollments = [],
  onEnroll,
  onOpenCourse,
  onCertificate
}) {
  return (
    <>
      <p className="platform-muted">
        Enroll in a published course. Lessons and quiz questions are served from the API; your progress is saved to your account.
      </p>

      <div className="platform-course-list">
        {courses.map((c) => {
          const enrollment = enrollments.find((x) => x.course?._id === c._id);

          return (
            <article className="platform-course-card" key={c._id || c.slug}>
              <div className="platform-card-icon">
                <BookOpen size={20} />
              </div>
              <div className="platform-card-content">
                <small>{c.category} · {c.level}</small>
                <h4>{c.title}</h4>
                <p>{c.summary}</p>
                <span>
                  {enrollment
                    ? `${enrollment.progress || 0}% complete · ${enrollment.completedLessons?.length || 0} lessons done`
                    : c.duration || 'Self-paced'}
                </span>
              </div>

              {enrollment ? (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button onClick={() => onOpenCourse(enrollment.course || c)}>
                    Continue <ArrowUpRight size={13} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '3px' }} />
                  </button>
                  {(enrollment.progress || 0) >= 100 && onCertificate && (
                    <button onClick={() => onCertificate(enrollment.course || c)}>
                      Certificate <Award size={13} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '3px' }} />
                    </button>
                  )}
                </div>
              ) : c._id ? (
                <button onClick={() => onEnroll(c)}>
                  Enroll <Plus size={13} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: '3px' }} />
                </button>
              ) : (
                <span className="platform-sample-tag">SAMPLE TRACK</span>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
