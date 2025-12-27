import { Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn, SignIn, SignUp } from '@clerk/clerk-react'
import OnboardingPage from './features/onboarding/OnboardingPage'
import ResumeAnalyzer from './features/resume/ResumeAnalyzer'
import MockInterview from './features/mock-interview/MockInterview'
import CareerGuidance from './features/guidance/CareerGuidance'
import DashboardPage from './features/dashboard/DashboardPage'
import SettingsPage from './features/settings/SettingsPage'
import HistoryPage from './features/history/HistoryPage'
import GoalsPage from './features/goals/GoalsPage'
import AppLayout from './components/AppLayout'

// Placeholder components - will replace with real ones
import LandingPage from './pages/LandingPage'

import { AuthWrapper } from './components/AuthWrapper'

function App() {
  return (
    <Routes>
      <Route path="/" element={
        <>
          <SignedOut>
            <LandingPage />
          </SignedOut>
          <SignedIn>
            <AuthWrapper>
                <Navigate to="/dashboard" />
            </AuthWrapper>
          </SignedIn>
        </>
      } />
      
      <Route path="/sign-in/*" element={<div className="flex justify-center items-center min-h-screen"><SignIn routing="path" path="/sign-in" /></div>} />
      <Route path="/sign-up/*" element={<div className="flex justify-center items-center min-h-screen"><SignUp routing="path" path="/sign-up" /></div>} />
      
      <Route path="/dashboard" element={
        <SignedIn>
          <AuthWrapper>
            <DashboardPage />
          </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/onboarding" element={
        <SignedIn>
            <AuthWrapper>
                <OnboardingPage />
            </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/resume" element={
        <SignedIn>
           <AuthWrapper>
                <ResumeAnalyzer />
           </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/mock-interview" element={
        <SignedIn>
            <AuthWrapper>
                <MockInterview />
            </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/guidance" element={
        <SignedIn>
            <AuthWrapper>
                <CareerGuidance />
            </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/settings" element={
        <SignedIn>
            <AuthWrapper>
                <SettingsPage />
            </AuthWrapper>
        </SignedIn>
      } />

      <Route path="/history" element={
        <SignedIn>
            <AuthWrapper>
                <HistoryPage />
            </AuthWrapper>
        </SignedIn>
      } />
      
      {/* Goals placeholder - will implement next */}
      <Route path="/goals" element={
        <SignedIn>
            <AuthWrapper>
                <GoalsPage />
            </AuthWrapper>
        </SignedIn>
      } />
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
