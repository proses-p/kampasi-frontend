import { LoaderCircle } from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { LoginPage } from '../../modules/auth/pages/LoginPage'
import { RegisterPage } from '../../modules/auth/pages/RegisterPage'
import { DashboardPage } from '../../modules/dashboard/pages/DashboardPage'
import { WorkspacePlaceholderPage } from '../../modules/dashboard/pages/WorkspacePlaceholderPage'
import { NotFoundPage } from '../../modules/dashboard/pages/NotFoundPage'
import { LibraryPage } from '../../modules/academic-library/pages/LibraryPage'
import { AdminLibraryModerationPage } from '../../modules/academic-library/pages/AdminLibraryModerationPage'
import { AssistancePage } from '../../modules/academic-assistance/pages/AssistancePage'
import { AssistanceRequestDetailPage } from '../../modules/academic-assistance/pages/AssistanceRequestDetailPage'
import { AdminServicesManagementPage } from '../../modules/academic-assistance/pages/AdminServicesManagementPage'
import { ProviderWorkspacePage } from '../../modules/academic-assistance/pages/ProviderWorkspacePage'
import { StudioPage } from '../../modules/creative-studio/pages/StudioPage'
import { StudioRequestDetailPage } from '../../modules/creative-studio/pages/StudioRequestDetailPage'
import { FoodMarketplacePage } from '../../modules/food-marketplace/pages/FoodMarketplacePage'
import { VendorWorkspacePage } from '../../modules/food-marketplace/pages/VendorWorkspacePage'
import { PaymentsHistoryPage } from '../../modules/payments/pages/PaymentsHistoryPage'
import { AdminOverviewPage } from '../../modules/admin/pages/AdminOverviewPage'
import { AdminUsersPage } from '../../modules/admin/pages/AdminUsersPage'
import { ContributorDashboardPage } from '../../modules/contributor/pages/ContributorDashboardPage'
import { ContributorMaterialsPage } from '../../modules/contributor/pages/ContributorMaterialsPage'
import { ContributorAcademicsPage } from '../../modules/contributor/pages/ContributorAcademicsPage'
import { ContributorVendorsPage } from '../../modules/contributor/pages/ContributorVendorsPage'
import { ProfilePage } from '../../modules/profile/pages/ProfilePage'
import { LandingPage } from '../../modules/landing/pages/LandingPage'
import { useAuth } from '../../hooks/useAuth'
import { getDefaultRoute } from './roleRouting'

function RoleHomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) {
    return <main className="grid min-h-screen place-items-center bg-offwhite"><LoaderCircle aria-label="Loading account" className="size-6 animate-spin text-emerald" /></main>
  }
  if (user) return <Navigate to={getDefaultRoute(user)} replace />
  return <LandingPage />
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RoleHomeRedirect />} />
      <Route
        path="/login"
        element={(
          <ProtectedRoute guestOnly>
            <LoginPage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/register"
        element={(
          <ProtectedRoute guestOnly>
            <RegisterPage />
          </ProtectedRoute>
        )}
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedRoute contributorDefault><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<ProtectedRoute requiredRole="student"><DashboardPage /></ProtectedRoute>} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/assistance" element={<AssistancePage />} />
          <Route path="/assistance/requests/:id" element={<AssistanceRequestDetailPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/studio/requests/:id" element={<StudioRequestDetailPage />} />
          <Route path="/workspace/provider" element={<ProviderWorkspacePage />} />
          <Route
            path="/workspace/vendor"
            element={(
              <ProtectedRoute requiredRole="vendor">
                <VendorWorkspacePage />
              </ProtectedRoute>
            )}
          />
          <Route path="/food" element={<FoodMarketplacePage />} />
          <Route path="/payments" element={<ProtectedRoute requiredRole="student"><PaymentsHistoryPage /></ProtectedRoute>} />
          <Route
            path="/contributor/dashboard"
            element={(
              <ProtectedRoute requiredRole="contributor" excludedRole="admin">
                <ContributorDashboardPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/contributor/materials"
            element={(
              <ProtectedRoute requiredRole="contributor" excludedRole="admin">
                <ContributorMaterialsPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/contributor/academics"
            element={(
              <ProtectedRoute requiredRole="contributor" excludedRole="admin">
                <ContributorAcademicsPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/contributor/vendors"
            element={(
              <ProtectedRoute requiredRole="contributor" excludedRole="admin">
                <ContributorVendorsPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/services"
            element={(
              <ProtectedRoute requiredRole="admin">
                <AdminServicesManagementPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/library"
            element={(
              <ProtectedRoute requiredRole="admin">
                <AdminLibraryModerationPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/overview"
            element={(
              <ProtectedRoute requiredRole="admin">
                <AdminOverviewPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/users"
            element={(
              <ProtectedRoute requiredRole="admin">
                <AdminUsersPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/admin/*"
            element={(
              <ProtectedRoute requiredRole="admin">
                <NotFoundPage />
              </ProtectedRoute>
            )}
          />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/workspace/:role" element={<WorkspacePlaceholderPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
