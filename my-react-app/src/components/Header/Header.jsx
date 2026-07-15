import { useState } from 'react'
import { NavLink } from 'react-router'
import './Header.css'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Create Account', to: '/create-account' },
  { label: 'View Account', to: '/account' },
]

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="header">
      <NavLink className="logo" to="/" onClick={closeMenu}>
        <span className="brand-mark">B</span> BankApp
      </NavLink>

      <button
        type="button"
        className={`menu-toggle${isMenuOpen ? ' open' : ''}`}
        aria-label="Toggle navigation"
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
      >
        <span className="bar" />
        <span className="bar" />
        <span className="bar" />
      </button>

      <nav className={`nav-menu${isMenuOpen ? ' active' : ''}`} aria-label="Main navigation">
        <ul className="nav-links">
          {navigation.map(({ label, to }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} onClick={closeMenu}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default Header
