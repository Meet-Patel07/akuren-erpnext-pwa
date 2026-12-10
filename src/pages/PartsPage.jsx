import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Package, Plus, QrCode, Search } from 'lucide-react';
import AppShell from '../components/AppShell';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import { fetchItemGroups, fetchItems, lookupItemByBarcode } from '../api/items';
import { resolveFileUrl } from '../api/client';

export default function PartsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');
  const [groups, setGroups] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    fetchItemGroups()
      .then((list) => setGroups(list))
      .catch(() => setGroups([]));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const list = await fetchItems({
          search,
          itemGroup: selectedGroup,
          limit: 50,
        });
        if (active) setItems(list);
      } catch (err) {
        if (active) setError(err?.message || t('common.loadError'));
      } finally {
        if (active) setLoading(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedGroup, t]);

  const handleBarcodeDetected = async (code) => {
    setScannerOpen(false);
    setSearch(code);
    try {
      const matched = await lookupItemByBarcode(code);
      if (matched?.item_code) {
        navigate(`/parts/${encodeURIComponent(matched.item_code)}`);
      }
    } catch {
      // Keep search text populated so user sees filtered results
    }
  };

  return (
    <AppShell title={t('parts.title')}>
      <div className="stack-md">
        {/* Search + Scan + Create Bar */}
        <div className="erp-card">
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <div className="input-with-icon" style={{ flex: 1 }}>
              <input
                type="text"
                className="form-input"
                placeholder={t('parts.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <span className="input-icon-btn">
                <Search size={18} />
              </span>
            </div>

            <button
              type="button"
              className="btn btn-amber"
              style={{ width: 46, padding: 0 }}
              onClick={() => setScannerOpen(true)}
              aria-label={t('nav.scan')}
            >
              <QrCode size={20} />
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/parts/new')}
            >
              <Plus size={18} />
              <span>{t('common.new')}</span>
            </button>
          </div>

          <div className="chip-row">
            <button
              type="button"
              className={`chip ${selectedGroup === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedGroup('ALL')}
            >
              {t('common.all')}
            </button>
            {groups.map((grp) => (
              <button
                key={grp.name}
                type="button"
                className={`chip ${selectedGroup === grp.name ? 'active' : ''}`}
                onClick={() => setSelectedGroup(grp.name)}
              >
                {grp.name}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="banner banner-danger">{error}</div>}

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
            <span>{t('common.loading')}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="erp-card center-state">
            <Package size={32} />
            <div>{t('common.noRecords')}</div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/parts/new')}
            >
              <Plus size={16} />
              {t('parts.createTitle')}
            </button>
          </div>
        ) : (
          <div className="stack-sm">
            {items.map((item) => (
              <button
                key={item.item_code}
                type="button"
                className="erp-card"
                onClick={() => navigate(`/parts/${encodeURIComponent(item.item_code)}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textAlign: 'left',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                {item.image ? (
                  <img
                    src={resolveFileUrl(item.image)}
                    alt={item.item_name}
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 8,
                      objectFit: 'cover',
                      border: '1px solid var(--border-color)',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    <Package size={22} />
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row-between">
                    <strong
                      style={{
                        fontSize: 15,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.item_name}
                    </strong>
                    <span className="badge badge-neutral">{item.stock_uom}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                    {item.item_code}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {item.item_group}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleBarcodeDetected}
      />
    </AppShell>
  );
}
