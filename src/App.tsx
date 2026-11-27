/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { CourseDetailPage, CoursesListPage, LessonReaderPage } from './pages/CoursesPages';
import {
  DashboardPage,
  LearningPathDetailPage,
  LearningPathsPage,
} from './pages/PathsAndDashboardPages';
import {
  ForensicsLabPage,
  LabsHubPage,
  LinuxTerminalPage,
  NetworkingLabPage,
  PythonPlaygroundPage,
} from './pages/PracticeArenaPages';
import { CtfArenaPage, SocSimulatorPage } from './pages/CtfAndSocPages';
import { QuizzesPage, ToolRunnerPage, ToolsHubPage } from './pages/QuizzesAndToolsPages';
import {
  AuthPage,
  BlogDetailPage,
  BlogListPage,
  CertificatesPage,
  ContactPage,
  InterviewPrepPage,
  LeaderboardPage,
  NotFoundPage,
  ProfilePage,
  PublicProfilePage,
  ResourcesPage,
  StaticInfoPage,
  VerifyCertificatePage,
} from './pages/CommunityAndAccountPages';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#64748B]">
                Loading Cybersmart India...
              </div>
            }
          >
            <Routes>
              {/* Public Core */}
              <Route path="/" element={<HomePage />} />
              <Route path="/courses" element={<CoursesListPage />} />
              <Route path="/courses/:slug" element={<CourseDetailPage />} />
              <Route path="/courses/:slug/lessons/:lessonSlug" element={<LessonReaderPage />} />
              <Route path="/learning-paths" element={<LearningPathsPage />} />
              <Route path="/learning-paths/:slug" element={<LearningPathDetailPage />} />

              {/* Practice Arena */}
              <Route path="/labs" element={<LabsHubPage />} />
              <Route path="/labs/terminal" element={<LinuxTerminalPage />} />
              <Route path="/labs/python" element={<PythonPlaygroundPage />} />
              <Route path="/labs/networking" element={<NetworkingLabPage />} />
              <Route path="/labs/soc" element={<SocSimulatorPage />} />
              <Route path="/labs/forensics" element={<ForensicsLabPage />} />
              <Route path="/ctf" element={<CtfArenaPage />} />

              {/* Quizzes & 32 Tools */}
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/tools" element={<ToolsHubPage />} />
              <Route path="/tools/:slug" element={<ToolRunnerPage />} />

              {/* Community, Resources & Certificates */}
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
              <Route path="/verify-certificate/:id" element={<VerifyCertificatePage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/interview-prep" element={<InterviewPrepPage />} />
              <Route path="/blog" element={<BlogListPage />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />

              {/* Account, Dashboard & Admin */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/u/:username" element={<PublicProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
              <Route path="/reset-password" element={<AuthPage mode="reset" />} />

              {/* Static & Legal */}
              <Route path="/about" element={<StaticInfoPage kind="about" />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<StaticInfoPage kind="faq" />} />
              <Route path="/privacy-policy" element={<StaticInfoPage kind="privacy" />} />
              <Route path="/terms" element={<StaticInfoPage kind="terms" />} />
              <Route path="/responsible-use" element={<StaticInfoPage kind="responsible" />} />

              {/* Fallback 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}
