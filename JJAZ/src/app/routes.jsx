import { Link, Route, Routes } from 'react-router-dom'
import PublicLayout from '../components/layout/PublicLayout.jsx'
import RequireRole from '../features/auth/RequireRole.jsx'
import About from '../pages/About.jsx'
import AdminMarketplace from '../pages/AdminMarketplace.jsx'
import BeneficiaryDashboard from '../pages/BeneficiaryDashboard.jsx'
import Home from '../pages/Home.jsx'
import Login from '../pages/Login.jsx'
import Marketplace from '../pages/Marketplace.jsx'
import Opportunities from '../pages/Opportunities.jsx'
import ProfileSettings from '../pages/ProfileSettings.jsx'
import Register from '../pages/Register.jsx'
import RoutePlaceholder from '../pages/RoutePlaceholder.jsx'

function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto min-h-[50vh] max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
    >
      <h1
        id="not-found-title"
        className="text-3xl font-bold text-[#49316F] sm:text-4xl"
      >
        Page not found
      </h1>
      <p className="mt-4 text-lg text-slate-600">
        The page you requested does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456]"
      >
        Return to the home page
      </Link>
    </section>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about-us" element={<About />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route
          path="skills-training"
          element={<RoutePlaceholder title="Skills & Training" />}
        />
        <Route path="marketplace" element={<Marketplace />} />
        <Route
          path="success-stories"
          element={<RoutePlaceholder title="Success Stories" />}
        />
        <Route
          path="contact-us"
          element={<RoutePlaceholder title="Contact Us" />}
        />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<RequireRole allowedRoles={['beneficiary']} />}>
          <Route
            path="beneficiary/dashboard"
            element={<BeneficiaryDashboard />}
          />
        </Route>
        <Route element={<RequireRole allowedRoles={['admin']} />}>
          <Route
            path="admin/dashboard"
            element={<RoutePlaceholder title="Admin Dashboard" />}
          />
          <Route path="admin/marketplace" element={<AdminMarketplace />} />
        </Route>
        <Route
          element={
            <RequireRole allowedRoles={['beneficiary', 'admin']} />
          }
        >
          <Route
            path="profile-settings"
            element={<ProfileSettings />}
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
