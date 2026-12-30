import { ArrowUpRight, GraduationCap, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../../hooks/useAuth'
import { getDefaultRoute } from '../../../app/routes/roleRouting'

const links = [
  { label: 'Services', href: '#services' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For providers', href: '#providers' },
  { label: 'Pricing', href: '#pricing' },
]

export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const destination = user ? getDefaultRoute(user) : '/register'
  const cta = user ? 'My dashboard' : 'Get started'

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="landing-nav-wrap">
      <nav className="landing-nav" aria-label="Main navigation">
        <Link className="landing-brand" to="/" aria-label="Kampasi home" onClick={closeMenu}>
          <span className="landing-brand-mark"><GraduationCap size={21} strokeWidth={2.2} /></span>
          <span>kampasi<span className="landing-brand-dot">.</span></span>
        </Link>

        <div className="landing-nav-links">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </div>

        <div className="landing-nav-actions">
          {!user && <Link className="landing-signin" to="/login">Sign in</Link>}
          <Link className="landing-nav-cta" to={destination}>
            {cta}<ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="landing-menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {menuOpen && (
        <motion.div
          className="landing-mobile-menu"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
        >
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>
          ))}
          {!user && <Link to="/login" onClick={closeMenu}>Sign in</Link>}
          <Link className="landing-mobile-cta" to={destination} onClick={closeMenu}>{cta}</Link>
        </motion.div>
      )}
    </header>
  )
}
