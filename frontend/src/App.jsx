import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchCurrentUser } from './features/auth/authSlice';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Public
import { LandingPage } from './pages/public/LandingPage';
import { InteractiveDemoPage } from './pages/public/InteractiveDemoPage';
import { JobsExplorePage } from './pages/public/JobsExplorePage';
import { JobDetailPage } from './pages/public/JobDetailPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';

// Candidate
import { CandidateOverview } from './pages/candidate/CandidateOverview';
import { CandidateProfile } from './pages/candidate/CandidateProfile';
import { CandidateResumes } from './pages/candidate/CandidateResumes';
import { CandidateApplications } from './pages/candidate/CandidateApplications';
import { CandidateSavedJobs } from './pages/candidate/CandidateSavedJobs';
import { CandidateInterviews } from './pages/candidate/CandidateInterviews';
import { CareerToolsPage } from './pages/candidate/ai/CareerToolsPage';
import { GeminiDemoPage } from './pages/candidate/ai/GeminiDemoPage';
import { ResumeAnalyzerPage } from './pages/candidate/ai/ResumeAnalyzerPage';
import { JobMatcherPage } from './pages/candidate/ai/JobMatcherPage';
import { MockInterviewPage } from './pages/candidate/ai/MockInterviewPage';
import { CoverLetterPage } from './pages/candidate/ai/CoverLetterPage';
import { SkillGapPage } from './pages/candidate/ai/SkillGapPage';
import { CareerRoadmapPage } from './pages/candidate/ai/CareerRoadmapPage';

// Recruiter
import { RecruiterOverview } from './pages/recruiter/RecruiterOverview';
import { RecruiterProfile } from './pages/recruiter/RecruiterProfile';
import { RecruiterJobs } from './pages/recruiter/RecruiterJobs';
import { CreateEditJobPage } from './pages/recruiter/CreateEditJobPage';
import { RecruiterApplicants } from './pages/recruiter/RecruiterApplicants';
import { RecruiterInterviews } from './pages/recruiter/RecruiterInterviews';
import { RecruiterAnalytics } from './pages/recruiter/RecruiterAnalytics';

// Admin
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminJobs } from './pages/admin/AdminJobs';
import { AdminReports } from './pages/admin/AdminReports';

// Shared
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { NotFoundPage } from './pages/shared/NotFoundPage';

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<InteractiveDemoPage />} />
        <Route path="/jobs" element={<JobsExplorePage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Candidate Routes */}
        <Route
          path="/candidate"
          element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CandidateOverview />} />
          <Route path="profile" element={<CandidateProfile />} />
          <Route path="resumes" element={<CandidateResumes />} />
          <Route path="applications" element={<CandidateApplications />} />
          <Route path="saved-jobs" element={<CandidateSavedJobs />} />
          <Route path="interviews" element={<CandidateInterviews />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="ai" element={<CareerToolsPage />} />
          <Route path="ai/gemini-demo" element={<GeminiDemoPage />} />
          <Route path="ai/resume-analyzer" element={<ResumeAnalyzerPage />} />
          <Route path="ai/job-matcher" element={<JobMatcherPage />} />
          <Route path="ai/mock-interview" element={<MockInterviewPage />} />
          <Route path="ai/cover-letter" element={<CoverLetterPage />} />
          <Route path="ai/skill-gap" element={<SkillGapPage />} />
          <Route path="ai/career-roadmap" element={<CareerRoadmapPage />} />
        </Route>

        {/* Recruiter Routes */}
        <Route
          path="/recruiter"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<RecruiterOverview />} />
          <Route path="profile" element={<RecruiterProfile />} />
          <Route path="jobs" element={<RecruiterJobs />} />
          <Route path="jobs/new" element={<CreateEditJobPage />} />
          <Route path="jobs/:id/edit" element={<CreateEditJobPage />} />
          <Route path="applicants" element={<RecruiterApplicants />} />
          <Route path="interviews" element={<RecruiterInterviews />} />
          <Route path="analytics" element={<RecruiterAnalytics />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
