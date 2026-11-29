import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { RequireAdmin, RequireAuth, RequireTrainer } from './components/RouteGuards'
import { VerifyEmailBanner } from './components/VerifyEmailBanner'
import { AuthProvider } from './context/AuthProvider'
import AdminImages from './pages/admin/AdminImages'
import AdminLayout from './pages/admin/AdminLayout'
import AdminMembers from './pages/admin/AdminMembers'
import AdminPlans from './pages/admin/AdminPlans'
import AdminTimings from './pages/admin/AdminTimings'
import AdminTrainers from './pages/admin/AdminTrainers'
import About from './pages/About'
import AuthForm from './pages/AuthForm'
import Contact from './pages/Contact'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Plans from './pages/Plans'
import ResetPassword from './pages/ResetPassword'
import Timetable from './pages/Timetable'
import TrainerLayout from './pages/trainer/TrainerLayout'
import TrainerOverview from './pages/trainer/TrainerOverview'
import TrainerProfile from './pages/trainer/TrainerProfile'
import TrainerSchedule from './pages/trainer/TrainerSchedule'
import Trainers from './pages/Trainers'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <VerifyEmailBanner />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/classes" element={<Timetable />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/contact" element={<Contact />} />
            {/* keys make /login and /signup separate instances, so errors and typed values don't carry over */}
            <Route path="/login" element={<AuthForm key="login" mode="login" />} />
            <Route path="/signup" element={<AuthForm key="signup" mode="signup" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/action" element={<ResetPassword />} />

            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route element={<RequireTrainer />}>
                <Route path="/trainer" element={<TrainerLayout />}>
                  <Route index element={<TrainerOverview />} />
                  <Route path="schedule" element={<TrainerSchedule />} />
                  <Route path="profile" element={<TrainerProfile />} />
                </Route>
              </Route>
              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminMembers />} />
                  <Route path="trainers" element={<AdminTrainers />} />
                  <Route path="plans" element={<AdminPlans />} />
                  <Route path="timings" element={<AdminTimings />} />
                  <Route path="images" element={<AdminImages />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </main>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  )
}
