import React, { useState, useEffect } from 'react';
import { ChevronDown, ArrowUpRight, Menu, X, ShoppingCart, Heart, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlistCart } from '../../context/WishlistCartContext.jsx';

export default function Navbar({ onOpenPlatform }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [utcTime, setUtcTime] = useState('');
  const { user } = useAuth();
  const { wishlistCount, setIsWishlistOpen, cartCount, setIsCartOpen } = useWishlistCart();

  // Real-time ticking UTC clock matching the reference: "UTC YYYY-MM-DD HH:mm:ss"
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const year = now.getUTCFullYear();
      const month = String(now.getUTCMonth() + 1).padStart(2, '0');
      const day = String(now.getUTCDate()).padStart(2, '0');
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`UTC ${year}-${month}-${day} ${hours}:${minutes}:${seconds}`);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navLinks = [
    { name: 'SERVICES', href: '#services' },
    { name: 'PROJECTS', href: '#projects' },
    { name: 'RESEARCH', href: '#research' },
    { name: 'ACADEMY', href: '#academy' },
    { name: 'ABOUT', href: '#approach' }
  ];

  return (
    <header className={`hud-navbar-wrapper ${scrolled ? 'hud-navbar-scrolled' : ''}`}>
      <div className="hud-navbar-inner">
        {/* Brand Left */}
        <a href="#home" className="hud-brand-link" aria-label="Nexguard Home">
          <div className="hud-brand-logo">
            <svg width="24" height="26" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M4 29V3L14 17.5V3H21V29L11 14.5V29H4Z"
                fill="#22c55e"
              />
              <path
                d="M4 3L14 17.5L11 29L4 29V3Z"
                fill="#16a34a"
                opacity="0.8"
              />
              <path
                d="M14 17.5L21 29V3H14V17.5Z"
                fill="#34d399"
                opacity="0.9"
              />
            </svg>
          </div>
          <span className="hud-brand-text">NEXGUARD</span>
        </a>

        {/* Desktop Nav Links Center */}
        <nav className="hud-nav-center">
          {navLinks.map((item) => (
            <a key={item.name} href={item.href} className="hud-nav-item">
              <span>{item.name}</span>
              <ChevronDown size={13} className="hud-nav-caret" />
            </a>
          ))}
        </nav>

        {/* Right Telemetry & Actions */}
        <div className="hud-nav-right">
          {/* UTC Clock */}
          <div className="hud-utc-clock mono">
            {utcTime || 'UTC 2026-10-22 14:37:26'}
          </div>

          {/* Quick Cart/Wishlist Icons (Compact) */}
          <div className="hud-nav-icons">
            {wishlistCount > 0 && (
              <button
                type="button"
                className="hud-icon-btn"
                onClick={() => setIsWishlistOpen(true)}
                title="Wishlist"
              >
                <Heart size={14} />
                <span className="hud-icon-count">{wishlistCount}</span>
              </button>
            )}
            {cartCount > 0 && (
              <button
                type="button"
                className="hud-icon-btn"
                onClick={() => setIsCartOpen(true)}
                title="Cart"
              >
                <ShoppingCart size={14} />
                <span className="hud-icon-count">{cartCount}</span>
              </button>
            )}
          </div>

          {/* Client Portal Button */}
          <button
            type="button"
            className="hud-client-portal-btn mono"
            onClick={onOpenPlatform}
          >
            {user ? (
              <>
                <User size={13} />
                <span>{user.name.split(' ')[0]}</span>
                <ArrowUpRight size={13} className="portal-arrow" />
              </>
            ) : (
              <>
                <span>CLIENT PORTAL</span>
                <ArrowUpRight size={13} className="portal-arrow" />
              </>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="hud-mobile-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="hud-mobile-drawer" id="mobile-navigation">
          <div className="mobile-drawer-links">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="mobile-drawer-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.name}
              </a>
            ))}
          </div>

          <div className="mobile-drawer-footer">
            <button
              type="button"
              className="hud-client-portal-btn mobile-portal-btn mono"
              onClick={() => {
                setMenuOpen(false);
                onOpenPlatform();
              }}
            >
              <span>CLIENT PORTAL</span>
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
