import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Package,
  PlusCircle,
  QrCode,
  Search,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { fetchTotalItemCount } from '../api/items';
import { fetchLowStockItems, fetchRecentStockEntries } from '../api/stock';
import { docStatusBadge, formatCurrency } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { company } = useAuth();
  const navigate = useNavigate();

  const [itemCount, setItemCount] = useState(null);
  const [lowStockCount, setLowStockCount] = useState(null);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [total, lowStock, entries] = await Promise.all([
          fetchTotalItemCount(),
          fetchLowStockItems(20).catch(() => []),
          fetchRecentStockEntries(6).catch(() => []),
        ]);
        if (!active) return;
        setItemCount(total);
        setLowStockCount(lowStock.length);
        setRecentEntries(entries);
      } catch (err) {
        if (active) setError(err?.message || t('common.loadError'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [t]);

  const shortcuts = [
    {
      label: t('dashboard.scanPart'),
      icon: QrCode,
      color: '#9B2C2C',
      bg: '#FDF2F2',
      to: '/scan',
    },
    {
      label: t('dashboard.searchParts'),
      icon: Search,
      color: '#1F272E',
      bg: '#EEF0F2',
      to: '/parts',
    },
    {
      label: t('dashboard.newPart'),
      icon: PlusCircle,
      color: '#B06000',
      bg: '#FFFBEB',
      to: '/parts/new',
    },
    {
      label: t('stock.receipt'),
      icon: ArrowDownToLine,
      color: '#137333',
      bg: '#E6F4EA',
      to: '/stock/entry?type=Material%20Receipt',
    },
    {
      label: t('stock.issue'),
      icon: ArrowUpFromLine,
      color: '#C5221F',
      bg: '#FCE8E6',
      to: '/stock/entry?type=Material%20Issue',
    },
    {
      label: t('stock.transfer'),
      icon: ArrowLeftRight,
      color: '#1967D2',
      bg: '#E8F0FE',
      to: '/stock/entry?type=Material%20Transfer',
    },
    {
      label: t('stock.count'),
      icon: ClipboardCheck,
      color: '#6B21A8',
      bg: '#F3E8FF',
      to: '/stock/count',
    },
    {
      label: t('nav.warehouses'),
      icon: Boxes,
      color: '#0F766E',
      bg: '#CCFBF1',
      to: '/warehouses',
    },
  ];

  return (
    <AppShell title={t('dashboard.title')}>
      <div className="stack-md">
        {error && <div className="banner banner-danger">{error}</div>}

        {/* KPI Row (ERPNext Workspace Numbers) */}
        <div className="grid-2">
          <button
            type="button"
            className="erp-card erp-card-amber"
            style={{ textAlign: 'left', cursor: 'pointer' }}
            onClick={() => navigate('/parts')}
          >
            <div className="row-between">
              <Package size={18} color="#9B2C2C" />
              <span className="badge badge-neutral">Item</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {itemCount === null ? '—' : itemCount}
            </div>
            <div className="kpi-label">{t('dashboard.totalParts')}</div>
          </button>

          <button
            type="button"
            className="erp-card"
            style={{ textAlign: 'left', cursor: 'pointer', borderTop: '4px solid #E53E3E' }}
            onClick={() => navigate('/reports?tab=low')}
          >
            <div className="row-between">
              <AlertTriangle size={18} color="#C5221F" />
              <span className="badge badge-danger">Bin</span>
            </div>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {lowStockCount === null ? '—' : lowStockCount}
            </div>
            <div className="kpi-label">{t('dashboard.lowStockBins')}</div>
          </button>
        </div>

        {/* Your Shortcuts */}
        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.shortcuts')}</h2>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/reports')}
            >
              <BarChart3 size={15} />
              {t('nav.reports')}
            </button>
          </div>
          <div className="grid-2">
            {shortcuts.map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => navigate(sc.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    background: '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'left',
                    minHeight: 54,
                  }}
                >
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: sc.bg,
                      color: sc.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={18} />
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {sc.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Stock Entries */}
        <div className="erp-card">
          <div className="section-header">
            <h2 className="section-title">{t('dashboard.recentStockEntries')}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/stock')}
            >
              {t('common.viewAll')}
            </button>
          </div>

          {loading ? (
            <div className="center-state">
              <div className="spinner" />
            </div>
          ) : recentEntries.length === 0 ? (
            <div className="center-state" style={{ padding: 20 }}>
              {t('common.noRecords')}
            </div>
          ) : (
            <div className="stack-sm">
              {recentEntries.map((entry) => {
                const badge = docStatusBadge(entry.docstatus);
                return (
                  <div
                    key={entry.name}
                    style={{
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div className="row-between">
                      <strong style={{ fontSize: 14 }}>{entry.name}</strong>
                      <span className={`badge ${badge.className}`}>{t(badge.labelKey)}</span>
                    </div>
                    <div
                      className="row-between"
                      style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}
                    >
                      <span>{entry.stock_entry_type}</span>
                      <span>{entry.posting_date}</span>
                    </div>
                    {(entry.from_warehouse || entry.to_warehouse || entry.total_amount > 0) && (
                      <div
                        className="row-between"
                        style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}
                      >
                        <span>
                          {entry.from_warehouse ? `${entry.from_warehouse} → ` : ''}
                          {entry.to_warehouse || ''}
                        </span>
                        {entry.total_amount ? (
                          <strong>
                            {formatCurrency(
                              entry.total_amount,
                              company?.default_currency || 'INR'
                            )}
                          </strong>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
