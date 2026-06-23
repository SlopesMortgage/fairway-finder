'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="nav-bg fixed top-0 left-0 right-0 z-50" style={{ height: '64px' }}>
      <div className="flex items-center justify-between h-full px-6 max-w-7xl mx-auto">
        {/* Brand */}
        <div className="flex flex-col justify-center leading-none">
          <span className="font-display nav-text text-2xl tracking-widest">FAIRWAY FINDER</span>
          <span className="nav-gold text-[10px] font-semibold uppercase tracking-[0.3em] mt-0.5">
            GRIP IT AND RIP IT
          </span>
        </div>

        {/* Desktop nav links */}
        <ul className="hidden md:flex items-center gap-8 list-none m-0 p-0">
          <li>
            <Link
              href="/"
              className="nav-text font-semibold text-sm uppercase tracking-widest hover:opacity-80 transition-opacity"
            >
              FIND TIMES
            </Link>
          </li>
          <li>
            <Link
              href="/courses"
              className="nav-text font-semibold text-sm uppercase tracking-widest hover:opacity-80 transition-opacity"
            >
              COURSES
            </Link>
          </li>
        </ul>

        {/* Mobile hamburger */}
        <button
          className="md:hidden nav-text flex items-center justify-center w-11 h-11"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="8" x2="20" y2="8" />
              <line x1="4" y1="14" x2="20" y2="14" />
              <line x1="4" y1="20" x2="20" y2="20" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden nav-bg border-t border-white/10 absolute top-16 left-0 right-0"
        >
          <ul className="list-none m-0 p-0 py-2">
            <li>
              <Link
                href="/"
                className="nav-text flex items-center px-6 font-semibold text-sm uppercase tracking-widest hover:opacity-80 transition-opacity"
                style={{ minHeight: '44px' }}
                onClick={() => setMenuOpen(false)}
              >
                FIND TIMES
              </Link>
            </li>
            <li>
              <Link
                href="/courses"
                className="nav-text flex items-center px-6 font-semibold text-sm uppercase tracking-widest hover:opacity-80 transition-opacity"
                style={{ minHeight: '44px' }}
                onClick={() => setMenuOpen(false)}
              >
                COURSES
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  )
}
