import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="navbar" style={{ position: 'relative', zIndex: 100 }}>
      <div className="container" style={{ display: 'flex', width: '100%' }}>
        <NavLink to="/" className="nav-logo" onClick={closeMenu}>
          <BookOpen size={22} className="text-primary" style={{ color: 'var(--primary)' }} />
          <span>Library Management</span>
        </NavLink>

        {/* Desktop Menu */}
        <ul className="nav-links" style={{ display: 'flex', alignItems: 'center' }}>
          <li>
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isActive ? '600' : '500'
              })}
            >
              Home
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/books" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isActive ? '600' : '500'
              })}
            >
              Books
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/borrow" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isActive ? '600' : '500'
              })}
            >
              Borrow Book
            </NavLink>
          </li>
        </ul>

        {/* Mobile Hamburger toggle (using inline CSS overrides for visual simplicity and flexibility) */}
        <button 
          onClick={toggleMenu} 
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text)',
            padding: '4px'
          }}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Inject CSS style for responsive toggle */}
        <style dangerouslySetInnerHTML={{__html: `
          @media (max-width: 640px) {
            .menu-toggle {
              display: block !important;
            }
            .nav-links {
              display: ${isOpen ? 'flex' : 'none'} !important;
              flex-direction: column;
              position: absolute;
              top: 4rem;
              left: 0;
              width: 100%;
              background-color: #ffffff;
              border-bottom: 1px solid var(--border);
              padding: 1.5rem 1rem;
              gap: 1rem;
              align-items: flex-start !important;
              box-shadow: var(--shadow-md);
            }
            .nav-links li {
              width: 100%;
            }
            .nav-links li a {
              display: block;
              width: 100%;
              padding: 0.5rem 0;
            }
          }
        `}} />
      </div>
    </nav>
  );
};

export default Navbar;
