import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  Boxes,
  Download,
  Globe,
  LogOut,
  Server,
  User as UserIcon,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
];

export default function MoreSettingsPage() {
  const { t, i18n } = useTranslation();
  const { user, company, signOut } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();

  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const targetLabel =
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_ERPNEXT_PROXY_TARGET ||
    'Vite Dev Proxy (/api)';

  return (
    <AppShell title={t('nav.more')}>
      <div className="stack-md">
        {/* User Profile Card */}
        <div className="erp-card erp-card-amber">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: 'var(--akuren-maroon-soft)',
                color: 'var(--akuren-maroon)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserIcon size={22} />
            </div>
            <div>
              <strong style={{ fontSize: 16 }}>{user?.full_name || user?.name}</strong>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user?.email}</div>
              {company?.company_name && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {company.company_name}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="erp-card stack-sm">
          <button
            type="button"
            className="btn btn-outline btn-block"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => navigate('/warehouses')}
          >
            <Boxes size={18} color="#9B2C2C" />
            <span>{t('warehouses.title')}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline btn-block"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => navigate('/reports')}
          >
            <BarChart3 size={18} color="#9B2C2C" />
            <span>{t('reports.title')}</span>
          </button>

          {installPrompt && (
            <button
              type="button"
              className="btn btn-amber btn-block"
              style={{ justifyContent: 'flex-start' }}
              onClick={handleInstall}
            >
              <Download size={18} />
              <span>{t('settings.installPwa')}</span>
            </button>
          )}
        </div>

        {/* Language */}
        <div className="erp-card">
          <div className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Globe size={16} color="#9B2C2C" />
            {t('settings.language')}
          </div>
          <select
            className="form-select"
            value={i18n.language}
            onChange={(e) => {
              const lang = e.target.value;
              i18n.changeLanguage(lang);
              localStorage.setItem('akuren_pwa_lang', lang);
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Connection Status */}
        <div className="erp-card stack-sm" style={{ fontSize: 13 }}>
          <div className="row-between">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
              <Server size={15} />
              {t('settings.erpnextServer')}
            </span>
            <span className={`badge ${isOnline ? 'badge-success' : 'badge-warning'}`}>
              {isOnline ? t('settings.online') : t('settings.offline')}
            </span>
          </div>
          <div style={{ color: 'var(--text-muted)', wordBreak: 'break-all' }}>{targetLabel}</div>
        </div>

        <button type="button" className="btn btn-primary btn-block" onClick={handleSignOut}>
          <LogOut size={18} />
          <span>{t('auth.signOut')}</span>
        </button>
      </div>
    </AppShell>
  );
}
