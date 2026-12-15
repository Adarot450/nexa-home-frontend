import { Link, useLocation } from 'react-router'

// Link between the auth screens (/login ↔ /register) that keeps the current query,
// so ?redirectTo= survives the switch and the user still lands where they meant to.
export default function AuthSwitchLink({
  to,
  className = 'font-semibold text-accent hover:text-accent-hover',
  children,
}) {
  const { search } = useLocation()
  return (
    <Link to={{ pathname: to, search }} className={className}>
      {children}
    </Link>
  )
}
