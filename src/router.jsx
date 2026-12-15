import { createBrowserRouter } from 'react-router'
import RootLayout from './layouts/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import {
  redirectIfAuthenticatedLoader,
  requireAuthLoader,
  revalidateOnPageChange,
} from './routes/authLoaders.js'

export const router = createBrowserRouter([
  // Auth screens are full-bleed, outside the app shell, and public.
  { path: '/login', element: <LoginPage />, loader: redirectIfAuthenticatedLoader },
  { path: '/register', element: <RegisterPage />, loader: redirectIfAuthenticatedLoader },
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
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
