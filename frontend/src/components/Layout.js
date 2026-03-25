import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Brain, FileText, Map, MessageSquare, 
  Briefcase, Menu, X, Sparkles, ChevronRight
} from 'lucide-react';
import './Layout.css';

const navLinks = [
  { path: '/chat', label: 'AI Chat', icon: MessageSquare },
  { path: '/resume-builder', label: 'Resume Builder', icon: FileText },
  { path: '/career-roadmap', label: 'Career Roadmap', icon: Map },
  { path: '/interview-prep', label: 'Interview Prep', icon: Briefcase },
];

export default function Layout({ children }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* Navbar */}
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-icon">
              <Brain size={20} />
            </div>
            <div className="logo-text">
              <span className="logo-main">Career<span className="logo-accent">AI</span></span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="navbar-links">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`nav-link ${location.pathname === path ? 'nav-link-active' : ''}`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="navbar-cta">
            <Link to="/chat" className="btn btn-primary btn-sm">
              <Sparkles size={14} />
              Get Started
            </Link>
            <button className="btn-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu-inner">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`mobile-nav-link ${location.pathname === path ? 'mobile-nav-active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
                <ChevronRight size={16} className="ml-auto" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="page-content">
        {children}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <div className="footer-brand">
              <Brain size={20} className="text-accent" />
              <span>CareerAI</span>
            </div>
            <p className="footer-copy">
              © 2025 CareerAI. Final Year Project.
            </p>
            <div className="footer-links">
              <Link to="/chat">AI Chat</Link>
              <Link to="/resume-builder">Resume</Link>
              <Link to="/career-roadmap">Roadmap</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
