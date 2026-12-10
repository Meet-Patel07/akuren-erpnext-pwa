import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  ChevronRight,
  Factory,
  Home,
  Landmark,
  LayoutGrid,
  Menu,
  Moon,
  Package,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  TrendingUp,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useTheme } from '../hooks/useTheme';
import { ERP_MODULES } from '../config/erpModules';
import { resolveFileUrl } from '../api/client';
import { isSandboxMode } from '../api/sandboxStore';
import GlobalSearchModal from './GlobalSearchModal';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'gu', label: 'ગુજ' },
  { code: 'hi', label: 'हिं' },
];

const MODULE_ICONS = {
  Home,
  Package,
  ShoppingBag,
  TrendingUp,
  Factory,
  Landmark,
  Users,
  BarChart3,
  Settings,
};

export default function AppShell({ title, subtitle, showBack = false, activeModule, children }) {
  const { t, i18n } = useTranslation();
  const { user, company } = useAuth();
  const isOnline = useOnlineStatus();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const detectedModuleId = useMemo(() => {
    if (activeModule) return activeModule;
    const p = decodeURIComponent(location.pathname);
    if (p.startsWith('/module/')) return p.split('/module/')[1];
    if (p.startsWith('/settings/')) return 'settings';
    if (p.startsWith('/reports')) return 'reports';
    if (p.startsWith('/parts') || p.startsWith('/stock') || p.startsWith('/warehouses')) return 'stock';
    if (p.startsWith('/doctype/')) {
      const dt = p.split('/doctype/')[1]?.split('/')[0];
      const hit = ERP_MODULES.find((m) =>
        (m.groups || []).some((g) => g.items.some((i) => i.doctype === dt))
      );
      if (hit) return hit.id;
    }
    return 'home';
  }, [activeModule, location.pathname]);

  const currentModuleObj = useMemo(
    () => ERP_MODULES.find((m) => m.id === detectedModuleId) || ERP_MODULES[0],
    [detectedModuleId]
  );

  const handleLangChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('akuren_pwa_lang', lang);
  };

  const isActiveNav = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navigateAndClose = (route) => {
    setDrawerOpen(false);
    navigate(route);
  };

  return (
    <div className="desk-layout">
      {/* Desktop Frappe v16 App Rail (Dock) */}
      <aside className="app-rail" aria-label="ERPNext App Rail">
        <button
          type="button"
          className="rail-logo-btn"
          onClick={() => navigate('/')}
          title="Akuren ERP"
        >
          <img
            src="/icons/akuren-icon.png"
            onError={(e) => {
              e.currentTarget.src = '/icons/akuren-icon.svg';
            }}
            alt="Akuren"
          />
        </button>

        {ERP_MODULES.map((mod) => {
          const Icon = MODULE_ICONS[mod.icon] || Package;
          const active = detectedModuleId === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              className={`rail-item ${active ? 'active' : ''}`}
              title={mod.label}
              onClick={() => navigate(mod.route)}
            >
              <Icon size={19} />
            </button>
          );
        })}
      </aside>

      {drawerOpen && (
        <div className="sidebar-backdrop" onClick={() => setDrawerOpen(false)} />
      )}

      {/* Frappe v16 Module Sidebar (Fixed on Desktop, Drawer on Mobile) */}
      <aside className={`desk-sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Module Sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <img
              src={resolveFileUrl('/icons/akuren-icon.png')}
              alt="Akuren"
              style={{ width: 24, height: 24, borderRadius: 6 }}
            />
            <strong style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Akuren ERP
            </strong>
          </div>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="sidebar-group-title">Workspaces</div>
          {ERP_MODULES.map((mod) => {
            const Icon = MODULE_ICONS[mod.icon] || Package;
            const active = detectedModuleId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                className={`sidebar-link ${active ? 'active' : ''}`}
                onClick={() => navigateAndClose(mod.route)}
              >
                <Icon size={16} />
                <span style={{ flex: 1 }}>{mod.label}</span>
                <ChevronRight size={14} style={{ opacity: 0.45 }} />
              </button>
            );
          })}

          {currentModuleObj.groups && (
            <>
              {currentModuleObj.groups.map((grp) => (
                <div key={grp.title}>
                  <div className="sidebar-group-title">{grp.title}</div>
                  {grp.items.map((item) => {
                    const active = decodeURIComponent(location.pathname + location.search) === decodeURIComponent(item.route);
                    return (
                      <button
                        key={item.route + item.label}
                        type="button"
                        className={`sidebar-link ${active ? 'active' : ''}`}
                        onClick={() => navigateAndClose(item.route)}
                      >
                        <span style={{ flex: 1, fontSize: 13 }}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="desk-main-wrap">
        <header className="top-header">
          <div className="header-brand">
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            {showBack && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => navigate(-1)}
                aria-label={t('common.back')}
              >
                <ArrowLeft size={17} />
              </button>
            )}

            <div className="header-title-wrap">
              <h1 className="header-title">{title || currentModuleObj.label}</h1>
              <div className="header-subtitle">
                {subtitle || company?.company_name || user?.full_name || 'Akuren ERP'}
              </div>
            </div>
          </div>

          <div className="header-actions">
            {isSandboxMode() && (
              <span
                className="badge badge-warning"
                title="Changes stay inside this PWA only. Live ERPNext server is read-only."
              >
                PWA Sandbox
              </span>
            )}
            <button
              type="button"
              className="awesomebar-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="Search ERPNext"
            >
              <Search size={15} />
              <span className="hide-xs" style={{ fontSize: 12.5 }}>
                Search...
              </span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <select
              aria-label={t('settings.language')}
              className="lang-pill"
              value={i18n.language}
              onChange={handleLangChange}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="main-content">
          {!isOnline && (
            <div className="banner banner-warning" role="status">
              <WifiOff size={16} />
              <span>{t('common.offlineBanner')}</span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav mobile-only" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`bottom-nav-item ${isActiveNav('/') ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          <Home size={19} />
          <span>{t('nav.home')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${isActiveNav('/parts') ? 'active' : ''}`}
          onClick={() => navigate('/parts')}
        >
          <Package size={19} />
          <span>{t('nav.parts')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${isActiveNav('/scan') ? 'active' : ''}`}
          onClick={() => navigate('/scan')}
        >
          <span className="scan-fab-pill">
            <QrCode size={17} />
          </span>
          <span>{t('nav.scan')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${isActiveNav('/stock') ? 'active' : ''}`}
          onClick={() => navigate('/stock')}
        >
          <ArrowLeftRight size={19} />
          <span>{t('nav.stock')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${
            isActiveNav('/module') || isActiveNav('/more') || isActiveNav('/settings') || isActiveNav('/reports')
              ? 'active'
              : ''
          }`}
          onClick={() => setDrawerOpen(true)}
        >
          <LayoutGrid size={19} />
          <span>Modules</span>
        </button>
      </nav>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
