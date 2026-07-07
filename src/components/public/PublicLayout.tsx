import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  useBadgesActions,
  useKitTypesActions,
  useLeaguesActions,
  useNamesetsActions,
  useProductsActions,
  useTeamsActions,
} from '../../stores';
import './PublicStore.css';
import { IconClose, IconMenu, IconSearch, IconShield, IconShirt } from './storeIcons';

// Navigation items for public view (only products and badges)
const PUBLIC_NAVIGATION_ITEMS = {
  home: { label: 'Home', path: '/', end: true },
  products: { label: 'Shirts', path: '/products', end: false },
  badges: { label: 'Badges', path: '/badges', end: false },
};

interface PublicLayoutProps {
  children: React.ReactNode;
}

const StoreBrand: React.FC = () => (
  <span className="store-brand">
    <span className="store-brand__mark">
      <IconShirt />
    </span>
    <span className="store-brand__name">
      <b>Calcio</b> <span>Stop</span>
    </span>
  </span>
);

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  // Get load actions for all data needed to display products properly
  const { loadBadges, loadArchivedBadges } = useBadgesActions();
  const { loadProducts, loadArchivedProducts } = useProductsActions();
  const { loadTeams, loadArchivedTeams } = useTeamsActions();
  const { loadNamesets, loadArchivedNamesets } = useNamesetsActions();
  const { loadKitTypes, loadArchivedKitTypes } = useKitTypesActions();
  const { loadLeagues, loadArchivedLeagues } = useLeaguesActions();

  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');

  // Close the mobile drawer and reset scroll to the top whenever the route changes
  useEffect(() => {
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Prevent body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = headerQuery.trim();
    navigate(term ? `/products?q=${encodeURIComponent(term)}` : '/products');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) => `store-nav__link ${isActive ? 'is-active' : ''}`;
  const drawerLinkClass = ({ isActive }: { isActive: boolean }) => `store-drawer__link ${isActive ? 'is-active' : ''}`;

  // Load all data needed to display products properly when component mounts (no authentication required)
  useEffect(() => {
    const loadPublicData = async () => {
      try {
        // Load all data in parallel for better performance
        await Promise.all([
          loadBadges(),
          loadArchivedBadges(),
          loadProducts(),
          loadArchivedProducts(),
          loadTeams(),
          loadArchivedTeams(),
          loadNamesets(),
          loadArchivedNamesets(),
          loadKitTypes(),
          loadArchivedKitTypes(),
          loadLeagues(),
          loadArchivedLeagues(),
        ]);
      } catch (error) {
        console.error('Error loading public data:', error);
      }
    };

    loadPublicData();
  }, [
    loadBadges,
    loadArchivedBadges,
    loadProducts,
    loadArchivedProducts,
    loadTeams,
    loadArchivedTeams,
    loadNamesets,
    loadArchivedNamesets,
    loadKitTypes,
    loadArchivedKitTypes,
    loadLeagues,
    loadArchivedLeagues,
  ]);

  return (
    <div className="store">
      <header className="store-header">
        <div className="store-container store-header__inner">
          <NavLink to="/" aria-label="Calcio Stop home" style={{ textDecoration: 'none' }}>
            <StoreBrand />
          </NavLink>

          <nav className="store-nav">
            {Object.entries(PUBLIC_NAVIGATION_ITEMS).map(([key, item]) => (
              <NavLink key={key} to={item.path} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="store-header__actions">
            <form className="store-search" onSubmit={handleSearchSubmit} role="search">
              <IconSearch />
              <input
                type="search"
                placeholder="Search shirts, teams, badges..."
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                aria-label="Search the shop"
              />
            </form>
            <button
              type="button"
              className="store-iconbtn store-menu-btn"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
            >
              <IconMenu />
            </button>
          </div>
        </div>
      </header>

      <main className="store-main">{children}</main>

      <footer className="store-footer">
        <div className="store-container store-footer__inner">
          <div className="store-footer__brand">
            <StoreBrand />
            <p>
              Your destination for authentic club and player football shirts, custom namesets and official competition
              badges.
            </p>
          </div>
          <div className="store-footer__col">
            <h4>Shop</h4>
            <NavLink to="/products">All shirts</NavLink>
            <NavLink to="/products?q=">New arrivals</NavLink>
            <NavLink to="/badges">Badges &amp; patches</NavLink>
          </div>
          <div className="store-footer__col">
            <h4>Help</h4>
            <NavLink to="/products">How to order</NavLink>
            <NavLink to="/products">Sizing &amp; customization</NavLink>
            <NavLink to="/badges">Badge options</NavLink>
          </div>
        </div>
        <div className="store-container store-footer__bottom">
          © {new Date().getFullYear()} Calcio Stop. All rights reserved.
        </div>
      </footer>

      {/* Mobile navigation drawer */}
      <div
        className={`store-drawer-overlay ${isMenuOpen ? 'is-open' : ''}`}
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />
      <aside className={`store-drawer ${isMenuOpen ? 'is-open' : ''}`} aria-label="Menu">
        <div className="store-drawer__head">
          <StoreBrand />
          <button type="button" className="store-iconbtn" onClick={() => setIsMenuOpen(false)} aria-label="Close menu">
            <IconClose />
          </button>
        </div>
        <form className="store-search" onSubmit={handleSearchSubmit} role="search" style={{ margin: '8px 0 16px' }}>
          <IconSearch />
          <input
            type="search"
            placeholder="Search the shop..."
            value={headerQuery}
            onChange={(e) => setHeaderQuery(e.target.value)}
            aria-label="Search the shop"
          />
        </form>
        <NavLink to="/" end className={drawerLinkClass}>
          <IconShirt /> Home
        </NavLink>
        <NavLink to="/products" className={drawerLinkClass}>
          <IconShirt /> Shirts
        </NavLink>
        <NavLink to="/badges" className={drawerLinkClass}>
          <IconShield /> Badges
        </NavLink>
      </aside>
    </div>
  );
};
