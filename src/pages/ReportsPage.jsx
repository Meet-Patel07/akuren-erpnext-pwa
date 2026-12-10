import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppShell from '../components/AppShell';
import { fetchWarehouseBins, fetchWarehouses } from '../api/warehouses';
import { fetchLowStockItems, fetchStockLedger } from '../api/stock';
import { formatQty } from '../utils/formatters';

export default function ReportsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTab = ['balance', 'ledger', 'low'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'balance';

  const [tab, setTab] = useState(initialTab);
  const [warehouse, setWarehouse] = useState('ALL');
  const [warehouses, setWarehouses] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWarehouses({ includeGroups: false })
      .then((list) => setWarehouses(list))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        let data = [];
        if (tab === 'balance') {
          data = await fetchWarehouseBins(warehouse);
        } else if (tab === 'ledger') {
          data = await fetchStockLedger({ warehouse, limit: 50 });
        } else {
          data = await fetchLowStockItems(50);
        }
        if (active) setRows(data);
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
  }, [tab, warehouse, t]);

  return (
    <AppShell title={t('reports.title')} showBack>
      <div className="stack-md">
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'balance' ? 'active' : ''}`}
            onClick={() => setTab('balance')}
          >
            {t('reports.stockBalance')}
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'ledger' ? 'active' : ''}`}
            onClick={() => setTab('ledger')}
          >
            {t('reports.stockLedger')}
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'low' ? 'active' : ''}`}
            onClick={() => setTab('low')}
          >
            {t('reports.lowStock')}
          </button>
        </div>

        {tab !== 'low' && (
          <div className="erp-card">
            <label className="form-label">{t('warehouses.warehouse')}</label>
            <select
              className="form-select"
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value)}
            >
              <option value="ALL">{t('common.all')}</option>
              {warehouses.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && <div className="banner banner-danger">{error}</div>}

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
          </div>
        ) : rows.length === 0 ? (
          <div className="erp-card center-state">{t('common.noRecords')}</div>
        ) : (
          <div className="stack-sm">
            {rows.map((r) => (
              <button
                key={r.name}
                type="button"
                className="erp-card"
                onClick={() => navigate(`/parts/${encodeURIComponent(r.item_code)}`)}
                style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
              >
                <div className="row-between">
                  <strong>{r.item_code}</strong>
                  {tab === 'ledger' ? (
                    <span
                      className={`badge ${
                        Number(r.actual_qty) >= 0 ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {Number(r.actual_qty) > 0
                        ? `+${formatQty(r.actual_qty)}`
                        : formatQty(r.actual_qty)}{' '}
                      {r.stock_uom || ''}
                    </span>
                  ) : (
                    <span
                      className={`badge ${
                        Number(r.actual_qty) > 5
                          ? 'badge-success'
                          : Number(r.actual_qty) > 0
                          ? 'badge-warning'
                          : 'badge-danger'
                      }`}
                    >
                      {formatQty(r.actual_qty)} {r.stock_uom || ''}
                    </span>
                  )}
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {r.warehouse}
                </div>

                {tab === 'ledger' && (
                  <div
                    className="row-between"
                    style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}
                  >
                    <span>
                      {r.voucher_type}: {r.voucher_no}
                    </span>
                    <span>
                      Bal: {formatQty(r.qty_after_transaction)} · {r.posting_date}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
