import React, { useState } from 'react';
import {
  ShieldCheck,
  BookOpen,
  FlaskConical,
  ArrowRight,
  ArrowUpRight,
  Award,
  Terminal,
  Activity,
  Layers,
  CheckCircle2,
  Clock,
  Compass,
  Table,
  LockKeyhole,
  Zap,
  Play
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function OverviewView({
  enrollments = [],
  labs = [],
  overview = null,
  onOpenCourse,
  onSwitchTab
}) {
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(' ')[0] : 'Member';
  const [viewMode, setViewMode] = useState('executive'); // 'executive' | 'comprehensive'

  const totalCompletedLessons = enrollments.reduce(
    (acc, e) => acc + (e.completedLessons?.length || 0),
    0
  );

  const completedLabsCount = labs.filter(
    (l) => l.session?.status === 'completed'
  ).length;

  const averageProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) /
          enrollments.length
      )
    : 0;

  const completedTracksCount = enrollments.filter(
    (e) => (e.progress || 0) === 100
  ).length;

  return (
    <div className="student-console-root">
      {/* 1. Header Banner & View Mode Toggle */}
      <div className="student-header-banner">
        <div className="student-header-info">
          <div className="student-header-badge">
            <span className="admin-status-dot" />
            <span>STUDENT WORKSPACE</span>
          </div>
          <h2>
            Welcome back, {firstName}.{' '}
            <span className="student-sub-greeting">Academic console ready.</span>
          </h2>
          <p>
            Track technical progression across enrolled cybersecurity curriculums, lesson modules, and interactive laboratory scenarios.
          </p>
        </div>

        <div className="student-header-controls">
          <div className="view-mode-segmented">
            <button
              type="button"
              className={`mode-btn ${viewMode === 'executive' ? 'active' : ''}`}
              onClick={() => setViewMode('executive')}
            >
              <Activity size={13} /> Summary Overview
            </button>
            <button
              type="button"
              className={`mode-btn ${viewMode === 'comprehensive' ? 'active' : ''}`}
              onClick={() => setViewMode('comprehensive')}
            >
              <Table size={13} /> Comprehensive Matrix
            </button>
          </div>
        </div>
      </div>

      {/* 2. Operational Metrics Grid */}
      <div className="student-kpi-grid">
        <div className="student-kpi-card" onClick={() => onSwitchTab('learning')}>
          <div className="skpi-head">
            <span className="skpi-label">ENROLLED TRACKS</span>
            <BookOpen size={16} className="skpi-icon cyan" />
          </div>
          <div className="skpi-body">
            <span className="skpi-val">{enrollments.length}</span>
            <span className="skpi-badge cyan">
              {averageProgress}% Velocity
            </span>
          </div>
          <div className="skpi-progress-bar">
            <div className="skpi-fill cyan" style={{ width: `${Math.max(5, averageProgress)}%` }} />
          </div>
        </div>

        <div className="student-kpi-card" onClick={() => onSwitchTab('learning')}>
          <div className="skpi-head">
            <span className="skpi-label">LESSONS COMPLETED</span>
            <CheckCircle2 size={16} className="skpi-icon green" />
          </div>
          <div className="skpi-body">
            <span className="skpi-val">{totalCompletedLessons}</span>
            <span className="skpi-badge green">Verified Syllabus</span>
          </div>
          <span className="skpi-subtext">Interactive theory & practical code</span>
        </div>

        <div className="student-kpi-card" onClick={() => onSwitchTab('labs')}>
          <div className="skpi-head">
            <span className="skpi-label">HANDS-ON LABS</span>
            <FlaskConical size={16} className="skpi-icon amber" />
          </div>
          <div className="skpi-body">
            <span className="skpi-val">{completedLabsCount} / {labs.length || 6}</span>
            <span className="skpi-badge amber">Hands-on Validated</span>
          </div>
          <span className="skpi-subtext">Containerized challenge scenarios</span>
        </div>

        <div className="student-kpi-card" onClick={() => onSwitchTab('learning')}>
          <div className="skpi-head">
            <span className="skpi-label">CERTIFICATION STATUS</span>
            <Award size={16} className="skpi-icon purple" />
          </div>
          <div className="skpi-body">
            <span className="skpi-val">{completedTracksCount}</span>
            <span className="skpi-badge purple">
              {completedTracksCount > 0 ? 'Certified' : 'In Progress'}
            </span>
          </div>
          <span className="skpi-subtext">
            {completedTracksCount > 0
              ? `${completedTracksCount} track(s) completed`
              : 'Complete all lessons to earn credentials'}
          </span>
        </div>
      </div>

      {/* 3. Comprehensive View Section: Curriculum & Labs Matrix */}
      {viewMode === 'comprehensive' && (
        <section className="comprehensive-section-box">
          <div className="section-toolbar">
            <div className="toolbar-left">
              <Table size={16} />
              <h3>Comprehensive Curriculum & Track Syllabus Matrix ({enrollments.length})</h3>
            </div>
            <button
              type="button"
              className="link-action-btn"
              onClick={() => onSwitchTab('learning')}
            >
              Browse Full Catalog <ArrowRight size={13} />
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>TRACK TITLE</th>
                  <th>CATEGORY</th>
                  <th>LEVEL</th>
                  <th>LESSON PROGRESS</th>
                  <th>STATE</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="table-empty">
                      No track enrollments found. Explore the academy to start a curriculum.
                    </td>
                  </tr>
                ) : (
                  enrollments.map((e) => {
                    const c = e.course || {};
                    const progress = e.progress || 0;
                    const done = e.completedLessons?.length || 0;
                    const total = c.lessons?.length || 4;

                    return (
                      <tr key={e._id || c._id}>
                        <td>
                          <b>{c.title || 'Curriculum Track'}</b>
                          <small style={{ display: 'block', color: '#64748b' }}>
                            {c.duration || 'Self-paced'}
                          </small>
                        </td>
                        <td>
                          <span className="badge badge-service">{c.category || 'Security'}</span>
                        </td>
                        <td>
                          <span className="mono">{c.level || 'Intermediate'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="sci-bar" style={{ width: '100px' }}>
                              <div className="sci-fill" style={{ width: `${Math.max(5, progress)}%` }} />
                            </div>
                            <span className="mono text-muted">{done}/{total} ({progress}%)</span>
                          </div>
                        </td>
                        <td>
                          <span className={`status-label-pill ${progress === 100 ? 'live' : 'draft'}`}>
                            {progress === 100 ? 'Completed' : 'In Progress'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-inspect-inquiry"
                            onClick={() => onOpenCourse(c)}
                          >
                            <Play size={12} /> {progress > 0 ? 'Resume' : 'Start'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Interactive Lab Scenarios Table */}
          <div style={{ marginTop: '24px' }}>
            <div className="section-toolbar">
              <div className="toolbar-left">
                <FlaskConical size={16} />
                <h3>Hands-On Laboratory Scenarios ({labs.length})</h3>
              </div>
              <button
                type="button"
                className="link-action-btn"
                onClick={() => onSwitchTab('labs')}
              >
                Open Lab Console <ArrowRight size={13} />
              </button>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>LAB OBJECTIVE</th>
                    <th>DIFFICULTY</th>
                    <th>EST. TIME</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {labs.slice(0, 6).map((lab) => {
                    const isCompleted = lab.session?.status === 'completed';
                    const inProgress = lab.session?.status === 'started';

                    return (
                      <tr key={lab.slug}>
                        <td>
                          <b>{lab.title}</b>
                          <small style={{ display: 'block', color: '#64748b' }}>{lab.objective}</small>
                        </td>
                        <td>
                          <span className="mono">{lab.level || 'Practice'}</span>
                        </td>
                        <td>
                          <span className="mono">{lab.estimatedMinutes || 25} min</span>
                        </td>
                        <td>
                          <span className={`status-label-pill ${isCompleted ? 'live' : 'draft'}`}>
                            {isCompleted ? 'Completed' : inProgress ? 'In Progress' : 'Ready'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-inspect-inquiry"
                            onClick={() => onSwitchTab('labs')}
                          >
                            Launch <ArrowUpRight size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 4. Active Enrolled Tracks & Labs (Executive Overview Mode) */}
      {viewMode === 'executive' && (
        <>
          <section className="student-active-section">
            <div className="section-toolbar">
              <div className="toolbar-left">
                <BookOpen size={16} />
                <h3>Active Learning Tracks ({enrollments.length})</h3>
              </div>
              <button
                type="button"
                className="link-action-btn"
                onClick={() => onSwitchTab('learning')}
              >
                Browse Full Curriculum <ArrowRight size={13} />
              </button>
            </div>

            {enrollments.length > 0 ? (
              <div className="student-courses-grid">
                {enrollments.map((e) => {
                  const course = e.course || {};
                  const progress = e.progress || 0;
                  const completedCount = e.completedLessons?.length || 0;
                  const totalCount = course.lessons?.length || 4;

                  return (
                    <article key={e._id || course._id} className="student-course-item">
                      <div className="sci-top">
                        <span className="sci-category">{course.category || 'ACADEMY'}</span>
                        <span className="sci-level">{course.level || 'Intermediate'}</span>
                      </div>

                      <h4>{course.title || 'Cybersecurity Engineering Track'}</h4>
                      <p>{course.summary || 'Rigorous hands-on offensive and defensive techniques.'}</p>

                      <div className="sci-progress-block">
                        <div className="sci-progress-info">
                          <span>Course Progress</span>
                          <b>{progress}% ({completedCount} of {totalCount} lessons)</b>
                        </div>
                        <div className="sci-bar">
                          <div className="sci-fill" style={{ width: `${Math.max(5, progress)}%` }} />
                        </div>
                      </div>

                      <div className="sci-actions">
                        <button
                          type="button"
                          className="btn-resume-course"
                          onClick={() => onOpenCourse(course)}
                        >
                          <Play size={13} /> Resume Lesson
                        </button>
                        <span className="sci-duration">
                          <Clock size={12} /> {course.duration || 'Self-paced'}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="student-empty-showcase">
                <div className="ses-copy">
                  <Compass size={28} />
                  <h4>Ready to begin your specialization?</h4>
                  <p>Enroll in a structured path from foundational TCP/IP security to kernel exploitation and sovereign AI defense.</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onSwitchTab('learning')}
                  >
                    Explore Course Tracks <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 5. Recommended Interactive Labs */}
          <section className="student-labs-section">
            <div className="section-toolbar">
              <div className="toolbar-left">
                <FlaskConical size={16} />
                <h3>Hands-On Cyber Labs Matrix ({labs.length})</h3>
              </div>
              <button
                type="button"
                className="link-action-btn"
                onClick={() => onSwitchTab('labs')}
              >
                View All Scenarios <ArrowRight size={13} />
              </button>
            </div>

            <div className="student-labs-grid">
              {labs.slice(0, 3).map((lab) => {
                const isCompleted = lab.session?.status === 'completed';
                const inProgress = lab.session?.status === 'started';

                return (
                  <article key={lab.slug} className="student-lab-card">
                    <div className="slc-head">
                      <span className={`slc-tier ${lab.level?.toLowerCase() || 'beginner'}`}>
                        {lab.level?.toUpperCase() || 'PRACTICE'}
                      </span>
                      {isCompleted ? (
                        <span className="slc-status completed">
                          <CheckCircle2 size={12} /> COMPLETED
                        </span>
                      ) : inProgress ? (
                        <span className="slc-status in-progress">
                          <Activity size={12} /> IN PROGRESS
                        </span>
                      ) : (
                        <span className="slc-status ready">READY</span>
                      )}
                    </div>

                    <h4>{lab.title}</h4>
                    <p>{lab.objective}</p>

                    <div className="slc-footer">
                      <span className="slc-time">
                        <Clock size={12} /> {lab.estimatedMinutes || 25} MIN GUIDED
                      </span>
                      <button
                        type="button"
                        className="btn-launch-lab"
                        onClick={() => onSwitchTab('labs')}
                      >
                        Launch Lab <ArrowUpRight size={13} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
