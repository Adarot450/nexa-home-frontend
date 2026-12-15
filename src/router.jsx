import { createBrowserRouter } from 'react-router'
import AuthLayout from './layouts/AuthLayout.jsx'
import AlertsPage from './pages/AlertsPage.jsx'
import RootLayout from './layouts/RootLayout.jsx'
import AutomationsPage from './pages/AutomationsPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DeviceDetailPage from './pages/DeviceDetailPage.jsx'
import DevicesPage from './pages/DevicesPage.jsx'
import EnergyPage from './pages/EnergyPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import HouseholdPage from './pages/HouseholdPage.jsx'
import HouseholdsPage from './pages/HouseholdsPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import RoomsPage from './pages/RoomsPage.jsx'
import RuleEditorPage from './pages/RuleEditorPage.jsx'
import ScenesPage from './pages/ScenesPage.jsx'
import SubscriptionsPage from './pages/SubscriptionsPage.jsx'
import {
  redirectIfAuthenticatedLoader,
  requireAuthLoader,
  revalidateOnPageChange,
} from './routes/authLoaders.js'

export const router = createBrowserRouter([
  {
    // Auth screens share the hero layout, sit outside the app shell, and are public.
    element: <AuthLayout />,
    loader: redirectIfAuthenticatedLoader,
    // Re-run the check on /login ↔ /register too, as when each route had its own loader.
    shouldRevalidate: revalidateOnPageChange,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    // Everything under here requires a signed-in user. Pages can read
    // { user, households } with useRouteLoaderData('root').
    id: 'root',
    path: '/',
    element: <RootLayout />,
    loader: requireAuthLoader,
    shouldRevalidate: revalidateOnPageChange,
    hydrateFallbackElement: <div className="min-h-screen bg-bg" aria-busy="true" />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'devices', element: <DevicesPage /> },
      { path: 'devices/:deviceId', element: <DeviceDetailPage /> },
      { path: 'rooms', element: <RoomsPage /> },
      { path: 'scenes', element: <ScenesPage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'automations', element: <AutomationsPage /> },
      { path: 'automations/new', element: <RuleEditorPage /> },
      { path: 'automations/:ruleId', element: <RuleEditorPage /> },
      { path: 'alerts', element: <AlertsPage /> },
      { path: 'energy', element: <EnergyPage /> },
      { path: 'household', element: <HouseholdPage /> },
      { path: 'households', element: <HouseholdsPage /> },
      { path: 'subscriptions', element: <SubscriptionsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
