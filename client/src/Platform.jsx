import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  ShieldCheck,
  LogOut,
  BookOpen,
  FlaskConical,
  LayoutDashboard,
  Users,
  ClipboardList,
  Layers3,
  FileText,
  RefreshCw,
  Sliders,
  GraduationCap,
  Sparkles,
  Command,
  ChevronRight,
  Maximize2,
  Minimize2,
  Activity,
  Radio,
  Clock,
  LockKeyhole
} from 'lucide-react';
import { apiRequest, postJson, patchJson } from './api/client.js';
import { useAuth } from './context/AuthContext.jsx';
import { useToast } from './context/ToastContext.jsx';

// Modular Platform Views
import AuthView from './components/platform/AuthView.jsx';
import OverviewView from './components/platform/OverviewView.jsx';
import LearningView from './components/academy/LearningView.jsx';
import CourseDetailView from './components/academy/CourseDetailView.jsx';
import LabsView from './components/labs/LabsView.jsx';
import LabDetailView from './components/labs/LabDetailView.jsx';
import InstructorStudioView from './components/admin/InstructorStudioView.jsx';
import AdminView from './components/admin/AdminView.jsx';

export default function Platform({ onClose, initialCourse = null }) {
  const { user, logout, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  // If user is administrator, default tab to 'admin', instructor to 'instructor', else 'overview'
  const [tab, setTab] = useState(() => (
    user?.role === 'administrator' ? 'admin' :
      user?.role === 'instructor' ? 'instructor' : 'overview'
  ));
  const [menuLayout, setMenuLayout] = useState('focused'); // 'focused' | 'all'
  const [loadingData, setLoadingData] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));



  // Monitor Native Fullscreen State
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => { });
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
      }
    }
  };

  // Sync default tab if user role changes after initial render
  useEffect(() => {
    if (user?.role === 'administrator' && tab === 'overview') {
      setTab('admin');
    }
  }, [user?.role]);

  // Platform Data
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [labs, setLabs] = useState([]);
  const [instructorCourses, setInstructorCourses] = useState([]);
  const [overview, setOverview] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [adminCourses, setAdminCourses] = useState([]);
  const [adminLabs, setAdminLabs] = useState([]);
  const [services, setServices] = useState([]);
  const [research, setResearch] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  // Active items
  const [activeCourse, setActiveCourse] = useState(null);
  const [activeLab, setActiveLab] = useState(null);

  // Fetch relevant workspace data
  const refresh = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);

    try {
      const promises = [
        apiRequest('/courses').then((d) => setCourses(d.courses || [])),
        apiRequest('/lms/my-courses').then((d) => setEnrollments(d.enrollments || [])),
        apiRequest('/labs').then((d) => setLabs(d.labs || []))
      ];

      if (['instructor', 'administrator'].includes(user.role)) {
        promises.push(
          apiRequest('/instructor/courses').then((d) => setInstructorCourses(d.courses || []))
        );
      }

      if (user.role === 'administrator') {
        promises.push(
          apiRequest('/admin/overview').then((d) => setOverview(d || null)),
          apiRequest('/admin/inquiries').then((d) => setInquiries(d.inquiries || [])),
          apiRequest('/admin/users').then((d) => setUsers(d.users || [])),
          apiRequest('/admin/courses').then((d) => setAdminCourses(d.courses || [])),
          apiRequest('/admin/labs').then((d) => setAdminLabs(d.labs || [])),
          apiRequest('/admin/services').then((d) => setServices(d.services || [])),
          apiRequest('/admin/research').then((d) => setResearch(d.research || [])),
          apiRequest('/admin/orders').then((d) => setOrders(d.orders || [])),
          apiRequest('/admin/stats/orders').then((d) => {
            setOverview((prev) => ({ ...(prev || {}), orderStats: d }));
          })
        );
      }

      const results = await Promise.allSettled(promises);
      
      // Check for failed requests and report them
      const failedRequests = results.filter(r => r.status === 'rejected');
      if (failedRequests.length > 0) {
        const errors = failedRequests.map(f => f.reason?.message || 'Unknown error').join('; ');
        showToast(`Some data failed to load: ${errors}`, 'error');
      }
    } catch (err) {
      showToast(err.message || 'Failed to sync platform records.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user) {
      refresh();
    }
  }, [user, refresh]);

  // Reconcile a Stripe checkout that returned to the app before the webhook
  // was processed. This is a no-op for demo checkouts.
  useEffect(() => {
    if (!user) return;
    const pendingOrder = localStorage.getItem('nexguard_pending_order');
    if (!pendingOrder) return;
    let cancelled = false;
    postJson(`/orders/${pendingOrder}/confirm`, {})
      .then((data) => {
        if (cancelled || !data?.paid) return;
        localStorage.removeItem('nexguard_pending_order');
        showToast('Payment confirmed. Your enrollment is active.', 'success');
        refresh();
      })
      .catch(() => {
        // Keep the id for a later retry; the webhook may still complete it.
      });
    return () => { cancelled = true; };
  }, [user, refresh, showToast]);

  // Open initial course if requested from landing page
  useEffect(() => {
    if (initialCourse && user) {
      openCourse(initialCourse);
    }
  }, [initialCourse, user]);

  // LMS actions
  const enroll = async (course) => {
    try {
      await postJson(`/lms/enroll/${course._id}`, {});
      showToast(`Enrolled in ${course.title}.`, 'success');
      await refresh();
      await openCourse(course);
    } catch (err) {
      showToast(err.message || 'Failed to enroll.', 'error');
    }
  };

  const openCourse = async (course) => {
    try {
      const data = await apiRequest(`/lms/courses/${course._id}`);
      setActiveCourse({ ...data.course, enrollment: data.enrollment || null });
      setTab('course');
    } catch (err) {
      showToast(err.message || 'Unable to open course syllabus.', 'error');
    }
  };

  const completeLesson = async (lesson) => {
    if (!activeCourse) return;
    try {
      await postJson(`/lms/courses/${activeCourse._id}/lessons/${lesson._id}/complete`, {});
      showToast('Lesson marked complete.', 'success');
      await refresh();
      const updated = await apiRequest(`/lms/courses/${activeCourse._id}`);
      setActiveCourse({ ...updated.course, enrollment: updated.enrollment || null });
    } catch (err) {
      showToast(err.message || 'Could not update lesson progress.', 'error');
    }
  };

  // Issue and print a verifiable completion certificate.
  const downloadCertificate = async (course) => {
    const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
    try {
      const data = await apiRequest(`/lms/courses/${course._id}/certificate`);
      const cert = data.certificate;
      const verifyUrl = `${window.location.origin}${cert.verificationUrl}`;
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        showToast('Allow pop-ups to print your certificate.', 'error');
        return;
      }
      printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Nexguard Certificate ${escape(cert.id)}</title>
        <style>
          body{font-family:Georgia,serif;margin:0;padding:48px;color:#0f172a;background:#fff}
          .cert{border:10px solid #0f172a;padding:56px;text-align:center;max-width:820px;margin:0 auto}
          h1{font-size:30px;letter-spacing:3px;margin:0 0 8px}
          h2{font-size:22px;margin:36px 0 8px}
          .name{font-size:38px;font-weight:700;margin:18px 0;border-bottom:2px solid #0f172a;display:inline-block;padding:0 24px 8px}
          .meta{color:#475569;font-size:13px;margin-top:34px;word-break:break-all}
          .sig{margin-top:44px;font-style:italic}
        </style></head><body onload="window.print()">
        <div class="cert">
          <h1>NEXGUARD SECURITY ACADEMY</h1>
          <p>Certificate of Completion</p>
          <h2>This certifies that</h2>
          <div class="name">${escape(cert.recipient)}</div>
          <h2>has successfully completed</h2>
          <p style="font-size:20px;font-weight:700">${escape(cert.courseTitle)}</p>
          <p>Issued ${new Date(cert.issuedAt).toLocaleDateString()}</p>
          <div class="sig">Nexguard Academic Directorate</div>
          <p class="meta">Certificate ID: ${escape(cert.id)}<br>Verification: ${escape(verifyUrl)}<br>SHA-256: ${escape(cert.verificationHash)}</p>
        </div></body></html>`);
      printWindow.document.close();
    } catch (err) {
      showToast(err.message || 'Certificate is not available yet.', 'error');
    }
  };

  // Lab actions
  const startLab = async (lab) => {
    try {
      const data = await postJson(`/labs/${lab.slug}/start`, {});
      setActiveLab({ ...lab, session: data.session });
      setTab('lab');
    } catch (err) {
      showToast(err.message || 'Could not start lab session.', 'error');
    }
  };

  const saveLabNotes = async (notes, status) => {
    if (!activeLab?.session?._id) return;
    try {
      const data = await patchJson(`/labs/${activeLab.session._id}`, { notes, status });
      setActiveLab({ ...activeLab, session: data.session });
      showToast(status === 'completed' ? 'Lab marked complete!' : 'Notes saved.', 'success');
      await refresh();
    } catch (err) {
      showToast(err.message || 'Could not save lab progress.', 'error');
    }
  };

  const isAdmin = user?.role === 'administrator';
  const isInstructor = user?.role === 'instructor' || isAdmin;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const currentMode =
    (tab === 'admin' || tab.startsWith('admin-')) ? 'admin' :
      (tab === 'instructor' || tab.startsWith('instructor-')) ? 'instructor' : 'student';

  return (
    <div className="platform-backdrop" role="dialog" aria-modal="true" aria-label="Nexguard platform">
      <section className="platform-shell">
        {/* Top Header Bar */}
        <header className="platform-header">
          <div className="platform-brand">
            <span className="brand-shield-glow">
              <ShieldCheck size={20} />
            </span>
            <div>
              <div className="brand-title-wrap">
                <b>NEXGUARD</b>
                <span className="platform-env-badge">ENTERPRISE</span>
              </div>
              <small>SECURITY PLATFORM & ACADEMY</small>
            </div>
          </div>

          <div className="platform-header-center">
            {(isAdmin || isInstructor) && (
              <div className="admin-view-toggle">
                {isAdmin && (
                  <button
                    className={`toggle-tab ${currentMode === 'admin' ? 'active' : ''}`}
                    onClick={() => {
                      setTab('admin');
                      setActiveCourse(null);
                      setActiveLab(null);
                    }}
                    title="Operations Command"
                  >
                    <Command size={13} /> Operations Command
                  </button>
                )}

                <button
                  className={`toggle-tab ${currentMode === 'instructor' ? 'active' : ''}`}
                  onClick={() => {
                    setTab('instructor');
                    setActiveCourse(null);
                    setActiveLab(null);
                  }}
                  title="Instructor Studio"
                >
                  <Sliders size={13} /> Instructor Studio
                </button>

                <button
                  className={`toggle-tab ${currentMode === 'student' ? 'active' : ''}`}
                  onClick={() => {
                    setTab('overview');
                    setActiveCourse(null);
                    setActiveLab(null);
                  }}
                  title="Student Workspace"
                >
                  <GraduationCap size={13} /> Student Workspace
                </button>
              </div>
            )}
          </div>
          <div className="platform-header-actions">
            {user && (
              <div className="platform-user-pill">
                <div className="user-avatar-circle">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="user-meta">
                  <b>{user.name}</b>
                  <span className={`user-role-badge badge-${user.role}`}>
                    {user.role.toUpperCase()}
                  </span>
                </div>
                <button className="btn-icon-signout" onClick={logout} title="Sign out of platform">
                  <LogOut size={15} />
                </button>
              </div>
            )}

            <button
              className="platform-icon-btn"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen (F11 / Esc)' : 'Enter Fullscreen (F11)'}
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>

            <button
              className="platform-exit-btn"
              onClick={onClose}
              title="Close and return to public website"
              aria-label="Exit Console"
            >
              <X size={17} />
              <span className="exit-btn-label">Exit</span>
            </button>
          </div>
        </header>

        {authLoading ? (
          <div className="platform-empty">
            <div className="loading-spinner" />
            <span>Validating enterprise session…</span>
          </div>
        ) : !user ? (
          <AuthView onSuccess={refresh} />
        ) : (
          <div className="platform-content">
            {/* Left Sidebar Navigation */}
            <aside className="platform-sidebar">
              {/* Sidebar Header & Layout Toggle */}
              {(isAdmin || isInstructor) && (
                <div className="platform-side-header">
                  <span className="platform-side-caption">
                    {menuLayout === 'all'
                      ? 'ALL WORKSPACES'
                      : currentMode === 'admin'
                        ? 'ADMINISTRATION & OPS'
                        : currentMode === 'instructor'
                          ? 'INSTRUCTOR STUDIO'
                          : 'STUDENT WORKSPACE'}
                  </span>
                  <button
                    className="btn-menu-layout-toggle"
                    onClick={() => setMenuLayout((m) => (m === 'focused' ? 'all' : 'focused'))}
                    title={menuLayout === 'focused' ? 'Show all sections in menu' : 'Focus menu to active mode'}
                  >
                    {menuLayout === 'focused' ? 'Expand All' : 'Focus View'}
                  </button>
                </div>
              )}

              {/* 1. ADMINISTRATION & OPS (Shown when in Admin mode, or when 'all' is selected) */}
              {isAdmin && (menuLayout === 'all' || currentMode === 'admin') && (
                <>
                  {menuLayout === 'all' && (
                    <div className="platform-side-caption">ADMINISTRATION & OPS</div>
                  )}
                  <button
                    className={`platform-nav-item ${tab === 'admin' ? 'active' : ''}`}
                    onClick={() => {
                      setTab('admin');
                      setActiveCourse(null);
                      setActiveLab(null);
                    }}
                  >
                    <Command size={16} />
                    <span>Command Center</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-courses' ? 'active' : ''}`}
                    onClick={() => setTab('admin-courses')}
                  >
                    <BookOpen size={16} />
                    <span>Course Catalog</span>
                    {adminCourses.length > 0 && (
                      <span className="nav-counter">{adminCourses.length}</span>
                    )}
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-labs' ? 'active' : ''}`}
                    onClick={() => setTab('admin-labs')}
                  >
                    <FlaskConical size={16} />
                    <span>Lab Scenarios</span>
                    {adminLabs.length > 0 && (
                      <span className="nav-counter">{adminLabs.length}</span>
                    )}
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-inquiries' ? 'active' : ''}`}
                    onClick={() => setTab('admin-inquiries')}
                  >
                    <ClipboardList size={16} />
                    <span>Inquiries Desk</span>
                    {newInquiriesCount > 0 && (
                      <span className="nav-counter urgent">{newInquiriesCount}</span>
                    )}
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-services' ? 'active' : ''}`}
                    onClick={() => setTab('admin-services')}
                  >
                    <Layers3 size={16} />
                    <span>Services</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-research' ? 'active' : ''}`}
                    onClick={() => setTab('admin-research')}
                  >
                    <FileText size={16} />
                    <span>Research Papers</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-users' ? 'active' : ''}`}
                    onClick={() => setTab('admin-users')}
                  >
                    <Users size={16} />
                    <span>Users & RBAC</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'admin-security' ? 'active' : ''}`}
                    onClick={() => setTab('admin-security')}
                  >
                    <LockKeyhole size={16} />
                    <span>Security & Password</span>
                  </button>
                </>
              )}

              {/* 2. INSTRUCTOR STUDIO (Separated into its own first-class workspace) */}
              {isInstructor && (menuLayout === 'all' || currentMode === 'instructor') && (
                <>
                  <div className={`platform-side-caption ${menuLayout === 'all' ? 'platform-side-gap' : ''}`}>
                    INSTRUCTOR STUDIO
                  </div>
                  <button
                    className={`platform-nav-item ${tab === 'instructor' || tab.startsWith('instructor-') ? 'active' : ''}`}
                    onClick={() => {
                      setTab('instructor');
                      setActiveCourse(null);
                      setActiveLab(null);
                    }}
                  >
                    <Sliders size={16} />
                    <span>Instructor Studio</span>
                    {instructorCourses.length > 0 && (
                      <span className="nav-counter">{instructorCourses.length}</span>
                    )}
                  </button>
                </>
              )}

              {/* 3. STUDENT & ACADEMIC LEARNING */}
              {(menuLayout === 'all' || currentMode === 'student') && (
                <>
                  <div className={`platform-side-caption ${menuLayout === 'all' ? 'platform-side-gap' : ''}`}>
                    {isAdmin ? 'ACADEMIC & LEARNING' : 'STUDENT WORKSPACE'}
                  </div>

                  <button
                    className={`platform-nav-item ${tab === 'overview' ? 'active' : ''}`}
                    onClick={() => {
                      setTab('overview');
                      setActiveCourse(null);
                      setActiveLab(null);
                    }}
                  >
                    <LayoutDashboard size={16} />
                    <span>My Progress</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'learning' || tab === 'course' ? 'active' : ''}`}
                    onClick={() => {
                      setTab('learning');
                      setActiveCourse(null);
                    }}
                  >
                    <GraduationCap size={16} />
                    <span>Enrolled LMS</span>
                  </button>

                  <button
                    className={`platform-nav-item ${tab === 'labs' || tab === 'lab' ? 'active' : ''}`}
                    onClick={() => {
                      setTab('labs');
                      setActiveLab(null);
                    }}
                  >
                    <FlaskConical size={16} />
                    <span>Practice Labs</span>
                  </button>
                </>
              )}

              <div className="platform-sidebar-footer">
                <div className="sidebar-workspace-status">
                  <div className="workspace-status-indicator">
                    <span className="status-dot-pulse" />
                    <span className="workspace-status-label">Platform Connected</span>
                  </div>
                  <span className="workspace-role-tag">{user?.role?.toUpperCase()}</span>
                </div>
              </div>
            </aside>

            {/* Main Content View Area */}
            <main className="platform-main">
              {/* Dynamic Views */}
              {tab === 'overview' && (
                <OverviewView
                  enrollments={enrollments}
                  labs={labs}
                  overview={overview}
                  onOpenCourse={openCourse}
                  onSwitchTab={setTab}
                />
              )}

              {tab === 'learning' && (
                <LearningView
                  courses={courses}
                  enrollments={enrollments}
                  onEnroll={enroll}
                  onOpenCourse={openCourse}
                  onCertificate={downloadCertificate}
                />
              )}

              {tab === 'course' && activeCourse && (
                <CourseDetailView
                  course={activeCourse}
                  enrollment={activeCourse.enrollment}
                  onBack={() => setTab('learning')}
                  onCompleteLesson={completeLesson}
                  onQuizCompleted={refresh}
                  onCertificate={downloadCertificate}
                />
              )}

              {tab === 'labs' && <LabsView labs={labs} onStartLab={startLab} />}

              {tab === 'lab' && activeLab && (
                <LabDetailView
                  lab={activeLab}
                  onBack={() => setTab('labs')}
                  onSaveLab={saveLabNotes}
                />
              )}

              {tab === 'instructor' && (
                <InstructorStudioView
                  instructorCourses={instructorCourses}
                  onRefresh={refresh}
                />
              )}

              {(tab === 'admin' || tab.startsWith('admin-')) && (
                <AdminView
                  tab={tab}
                  overview={overview}
                  adminCourses={adminCourses}
                  adminLabs={adminLabs}
                  inquiries={inquiries}
                  services={services}
                  research={research}
                  users={users}
                  orders={orders}
                  onRefresh={refresh}
                  onSwitchTab={setTab}
                />
              )}
            </main>
          </div>
        )}
      </section>
    </div>
  );
}
