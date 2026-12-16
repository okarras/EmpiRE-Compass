import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminGuard from './auth/AdminGuard';
import ErrorFallback from './pages/ErrorFallback';
import CommunityQuestions from './pages/CommunityQuestions';

const Home = lazy(() => import('./pages/Home'));
const Statistics = lazy(() => import('./pages/Statistics'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Layout = lazy(() => import('./pages/Layout'));
const QuestionPage = lazy(() => import('./pages/QuestionPage'));
const QuestionDashboardPage = lazy(
  () => import('./pages/QuestionDashboardPage')
);
const DynamicQuestionPage = lazy(() => import('./pages/DynamicQuestionPage'));
const TemplateGraphPage = lazy(() => import('./pages/TemplateGraphPage'));
const Team = lazy(() => import('./pages/Team'));
const News = lazy(() => import('./pages/News'));
const NewsDetail = lazy(() => import('./pages/NewsDetail'));
const AccessibilityStatement = lazy(
  () => import('./pages/AccessibilityStatement')
);
const DataProtection = lazy(() => import('./pages/DataProtection'));
const Imprint = lazy(() => import('./pages/Imprint'));
const TermsOfUse = lazy(() => import('./pages/TermsOfUse'));
const DataProtectionInfoSheet = lazy(
  () => import('./pages/DataProtectionInfoSheet')
);
const AdminBackup = lazy(() => import('./pages/AdminBackup'));
const AdminBackupMetadata = lazy(() => import('./pages/AdminBackupMetadata'));
const AdminDataManagement = lazy(() => import('./pages/AdminDataManagement'));
const AdminHomeContent = lazy(() => import('./pages/AdminHomeContent'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminRequestMonitor = lazy(() => import('./pages/AdminRequestMonitor'));
const AdminNews = lazy(() => import('./pages/AdminNews'));
const AdminPapers = lazy(() => import('./pages/AdminPapers'));
const AdminContributions = lazy(() => import('./pages/AdminContributions'));
const AdminTeam = lazy(() => import('./pages/AdminTeam'));

const CommunityQuestionDetailsPage = lazy(
  () => import('./pages/CommunityQuestionDetailsPage')
);
const ScidQuestPage = lazy(() => import('./pages/ScidQuestPage'));
const PaperVerificationPage = lazy(
  () => import('./pages/PaperVerificationPage')
);

const Router = () => {
  return (
    <>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/:templateId/" element={<Layout />}>
            <Route
              path=""
              element={<Home />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="statistics"
              element={<Statistics />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="questions/:id"
              element={<QuestionPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="allquestions"
              element={<QuestionDashboardPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="dynamic-question"
              element={<DynamicQuestionPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="schema"
              element={<TemplateGraphPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="team"
              element={<Team />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="news"
              element={<News />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="news/:newsId"
              element={<NewsDetail />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="accessibility-statement"
              element={<AccessibilityStatement />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="imprint"
              element={<Imprint />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="terms-of-use"
              element={<TermsOfUse />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="data-protection"
              element={<DataProtection />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="data-protection/info-sheet"
              element={<DataProtectionInfoSheet />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="community-questions"
              element={<CommunityQuestions />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="community-questions/:id"
              element={<CommunityQuestionDetailsPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="scid-quest"
              element={
                <AdminGuard>
                  <ScidQuestPage />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="verify/:token"
              element={<PaperVerificationPage />}
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin"
              element={
                <AdminGuard>
                  <AdminDashboard />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/backup"
              element={
                <AdminGuard>
                  <AdminBackup />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/backup-metadata"
              element={
                <AdminGuard>
                  <AdminBackupMetadata />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/data"
              element={
                <AdminGuard>
                  <AdminDataManagement />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/home-content"
              element={
                <AdminGuard>
                  <AdminHomeContent />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/request-monitor"
              element={
                <AdminGuard>
                  <AdminRequestMonitor />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/news"
              element={
                <AdminGuard>
                  <AdminNews />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/papers"
              element={
                <AdminGuard>
                  <AdminPapers />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/team"
              element={
                <AdminGuard>
                  <AdminTeam />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
            <Route
              path="admin/contributions"
              element={
                <AdminGuard>
                  <AdminContributions />
                </AdminGuard>
              }
              errorElement={<ErrorFallback />}
            />
          </Route>

          <Route path="/" element={<Navigate to="/R186491/" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
};

export default Router;
