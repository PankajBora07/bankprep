import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { ExamsPage } from './pages/ExamsPage';
import { ExamDashboardPage } from './pages/ExamDashboardPage';
import { SyllabusPage } from './pages/SyllabusPage';
import { TopicLearningPage } from './pages/TopicLearningPage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { PracticePage } from './pages/PracticePage';
import { MockTestsPage } from './pages/MockTestsPage';
import { MockTestPlayerPage } from './pages/MockTestPlayerPage';
import { YouTubePage } from './pages/YouTubePage';
import { CurrentAffairsPage } from './pages/CurrentAffairsPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { AdminPage } from './pages/AdminPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { DailyHubPage } from './pages/DailyHubPage';
import { PyqBankPage } from './pages/PyqBankPage';
import { RevisionPage } from './pages/RevisionPage';
import { LibraryPage } from './pages/LibraryPage';
import { CountdownPage } from './pages/CountdownPage';
import { PricingPage } from './pages/PricingPage';
import { BillingPage } from './pages/BillingPage';

export function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/daily" element={<DailyHubPage />} />
              <Route path="/ai-assistant" element={<AiAssistantPage />} />
              <Route path="/exams" element={<ExamsPage />} />
              <Route path="/exams/:examId" element={<ExamDashboardPage />} />
              <Route path="/countdown" element={<CountdownPage />} />
              <Route path="/syllabus" element={<SyllabusPage />} />
              <Route path="/topic/:slug" element={<TopicLearningPage />} />
              <Route path="/roadmaps" element={<RoadmapsPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/pyq-bank" element={<PyqBankPage />} />
              <Route path="/mock-tests" element={<MockTestsPage />} />
              <Route path="/mock-tests/play/:mockId" element={<MockTestPlayerPage />} />
              <Route path="/revision" element={<RevisionPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/youtube" element={<YouTubePage />} />
              <Route path="/current-affairs" element={<CurrentAffairsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/billing" element={<BillingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
