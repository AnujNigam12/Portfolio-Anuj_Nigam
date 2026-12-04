import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const DEFAULT_AVATAR = 'https://api.dicebear.com/7.x/avataaars/svg?seed=AnujNigam';

const navLinks = [
  { name: 'Home', path: '/', end: true },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Education', path: '/education' },
  { name: 'Contact', path: '/contact' },
];

const Navbar = ({ settings }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mobile menu and start each page from the top when the route changes
  useEffect(() => {
    setIsOpen(false);
    window.scrollTo({ top: 0, left: 0 });
  }, [location.pathname]);

  // `end` makes Home active only on "/", while /projects/:slug still keeps "Projects" highlighted
  const desktopLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
        : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/50 dark:hover:bg-gray-800/50'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `w-full text-left flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition ${
      isActive
        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
        : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400'
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'liquid-glass py-3 shadow-xl'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo / Name */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl p-1"
            aria-label="Anuj Nigam Portfolio Home"
          >
            <img
              src={settings?.profileImageUrl || DEFAULT_AVATAR}
              alt="Anuj Nigam"
              onError={(e) => {
                if (e.currentTarget.src !== DEFAULT_AVATAR) e.currentTarget.src = DEFAULT_AVATAR;
              }}
              className="w-9 h-9 rounded-full object-cover bg-gray-900 ring-2 ring-blue-500/60 group-hover:ring-blue-500 transition"
            />
            <span className="font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">
              Anuj Nigam<span className="text-blue-500">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center space-x-1 bg-gray-100/60 dark:bg-gray-900/60 p-1.5 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 backdrop-blur-md"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.end}
                className={desktopLinkClass}
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Menu Button (44px hit target) */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="min-w-[44px] min-h-[44px] p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {isOpen && (
          <nav
            aria-label="Mobile navigation"
            className="xl:hidden mt-3 pt-3 max-h-[70vh] overflow-y-auto pb-4 border border-gray-200/80 dark:border-gray-800/80 bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl rounded-2xl px-4 shadow-2xl space-y-1"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.end}
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass}
              >
                {link.name}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
