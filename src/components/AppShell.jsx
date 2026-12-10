import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Boxes,
  Home,
  LayoutGrid,
  Package,
  QrCode,
  WifiOff,
  ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { resolveFileUrl } from '../api/client';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'gu', label: 'ગુજ' },
  { code: 'hi', label: 'हिं' },
];

export default function AppShell({ title, subtitle, showBack = false, children }) {
  const { t, i18n } = useTranslation();
  const { user, company } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLangChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('akuren_pwa_lang', lang);
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-brand">
          {showBack ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: 36, padding: 0 }}
              onClick={() => navigate(-1)}
              aria-label={t('common.back')}
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <img
              src={resolveFileUrl('/files/akuren-logo.png')}
              onError={(e) => {
                e.currentTarget.src = '/icons/akuren-icon.svg';
              }}
              alt="Akuren"
              className="header-logo"
            />
          )}
          <div className="header-title-wrap">
            <h1 className="header-title">{title || t('app.title')}</h1>
            <div className="header-subtitle">
              {subtitle || company?.company_name || user?.full_name || 'Akuren ERPNext'}
            </div>
          </div>
        </div>

        <div className="header-actions">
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

      <nav className="bottom-nav" aria-label="Main Navigation">
        <button
          type="button"
          className={`bottom-nav-item ${isActive('/') ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          <Home size={20} />
          <span>{t('nav.home')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${isActive('/parts') ? 'active' : ''}`}
          onClick={() => navigate('/parts')}
        >
          <Package size={20} />
          <span>{t('nav.parts')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item bottom-nav-scan ${isActive('/scan') ? 'active' : ''}`}
          onClick={() => navigate('/scan')}
        >
          <span className="scan-fab-pill">
            <QrCode size={18} />
          </span>
          <span>{t('nav.scan')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${isActive('/stock') ? 'active' : ''}`}
          onClick={() => navigate('/stock')}
        >
          <ArrowLeftRight size={20} />
          <span>{t('nav.stock')}</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item ${
            isActive('/warehouses') || isActive('/reports') || isActive('/settings') ? 'active' : ''
          }`}
          onClick={() => navigate('/more')}
        >
          {isActive('/warehouses') ? <Boxes size={20} /> : <LayoutGrid size={20} />}
          <span>{t('nav.more')}</span>
        </button>
      </nav>
    </div>
  );
}
