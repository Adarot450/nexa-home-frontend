import { Outlet } from 'react-router'
import AuthHero from '../components/auth/AuthHero.jsx'

// Public auth shell (Login, Register): brand hero beside a centred column where the
// page renders its AuthCard. As a route layout, the hero stays mounted when the user
// switches between /login and /register.
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-wrap bg-bg">
      <AuthHero />

      <main className="flex flex-[999_1_560px] items-center justify-center px-10 py-18">
        <Outlet />
      </main>
    </div>
  )
}
