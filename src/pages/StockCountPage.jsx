import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, QrCode, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import ItemPickerModal from '../components/ItemPickerModal';
import { fetchWarehouses } from '../api/warehouses';
import { fetchItemBins, lookupItemByBarcode } from '../api/items';
import { createStockReconciliation } from '../api/stock';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { formatQty, getTodayIso } from '../utils/formatters';

export default function StockCountPage() {
  const { t } = useTranslation();
  const { company } = useAuth();
  const isOnline = useOnlineStatus();

  const [warehouse, setWarehouse] = useState('');
  const [postingDate, setPostingDate] = useState(getTodayIso());
  const [warehouses, setWarehouses] = useState([]);
  const [lines, setLines] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successDoc, setSuccessDoc] = useState(null);

  useEffect(() => {
    fetchWarehouses({ includeGroups: false })
      .then((list) => {
        setWarehouses(list);
        if (list[0]) setWarehouse(list[0].name);
      })
      .catch(() => {});
  }, []);

  const addItemForCount = async (item) => {
    if (!item?.item_code) return;
    const bins = await fetchItemBins(item.item_code).catch(() => []);
    const binMatch = bins.find((b) => b.warehouse === warehouse);
    const systemQty = binMatch ? Number(binMatch.actual_qty || 0) : 0;

    setLines((prev) => {
      if (prev.some((l) => l.item_code === item.item_code)) return prev;
      return [
        ...prev,
        {
          item_code: item.item_code,
          item_name: item.item_name,
          stock_uom: item.stock_uom,
          system_qty: systemQty,
          counted_qty: String(systemQty),
          valuation_rate: binMatch?.valuation_rate || item.valuation_rate || '',
        },
      ];
    });
  };

  const handleScanAdd = async (code) => {
    setScannerOpen(false);
    setError('');
    try {
      const item = await lookupItemByBarcode(code);
      if (!item) {
        setError(`${t('scan.notFound')}: ${code}`);
        return;
      }
      await addItemForCount(item);
    } catch (err) {
      setError(err?.message || t('common.loadError'));
    }
  };

  const handleSave = async (submitDoc) => {
    setError('');
    setSuccessDoc(null);
    if (!isOnline) {
      setError(t('common.offlineActionBlocked'));
      return;
    }
    if (!warehouse) {
      setError(t('stock.selectTargetWarehouse'));
      return;
    }
    if (lines.length === 0) {
      setError(t('stock.addOneItem'));
      return;
    }
    setSubmitting(true);
    try {
      const doc = await createStockReconciliation({
        company: company?.name,
        postingDate,
        warehouse,
        items: lines,
        submit: submitDoc,
      });
      setSuccessDoc(doc);
      setLines([]);
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title={t('stock.count')} subtitle="Stock Reconciliation" showBack>
      <div className="stack-md">
        {error && <div className="banner banner-danger">{error}</div>}
        {successDoc && (
          <div className="banner banner-success">
            {t('stock.savedDoc')}: <strong>{successDoc.name}</strong> (
            {successDoc.docstatus === 1 ? t('status.submitted') : t('status.draft')})
          </div>
        )}

        <div className="erp-card erp-card-amber">
          <div className="form-group">
            <label className="form-label">{t('warehouses.warehouse')} *</label>
            <select
              className="form-select"
              value={warehouse}
              onChange={(e) => {
                setWarehouse(e.target.value);
                setLines([]);
              }}
            >
              <option value="">{t('common.select')}</option>
              {warehouses.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">{t('stock.postingDate')}</label>
            <input
              type="date"
              className="form-input"
              value={postingDate}
              onChange={(e) => setPostingDate(e.target.value)}
            />
          </div>
        </div>

        <div className="erp-card stack-md">
          <div className="section-header">
            <h2 className="section-title">
              {t('stock.countedItems')} ({lines.length})
            </h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-amber btn-sm"
                onClick={() => setScannerOpen(true)}
              >
                <QrCode size={16} />
                {t('nav.scan')}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPickerOpen(true)}
              >
                <Plus size={16} />
                {t('common.add')}
              </button>
            </div>
          </div>

          {lines.length === 0 ? (
            <div className="center-state" style={{ padding: 18 }}>
              {t('stock.noItemsHint')}
            </div>
          ) : (
            <div className="stack-sm">
              {lines.map((line, idx) => {
                const diff = Number(line.counted_qty || 0) - Number(line.system_qty || 0);
                return (
                  <div
                    key={line.item_code}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div className="row-between">
                      <div>
                        <strong>{line.item_name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {line.item_code} · {t('stock.systemQty')}: {formatQty(line.system_qty)}{' '}
                          {line.stock_uom}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: 34, padding: 0 }}
                        onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="row-between" style={{ marginTop: 10 }}>
                      <div style={{ flex: 1 }}>
                        <label className="form-label">{t('stock.physicalQty')}</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className="form-input"
                          value={line.counted_qty}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLines((prev) =>
                              prev.map((l, i) => (i === idx ? { ...l, counted_qty: val } : l))
                            );
                          }}
                        />
                      </div>
                      <div style={{ textAlign: 'right', minWidth: 90 }}>
                        <div className="form-label">{t('stock.difference')}</div>
                        <span
                          className={`badge ${
                            diff === 0
                              ? 'badge-neutral'
                              : diff > 0
                              ? 'badge-success'
                              : 'badge-danger'
                          }`}
                        >
                          {diff > 0 ? `+${formatQty(diff)}` : formatQty(diff)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid-2">
          <button
            type="button"
            className="btn btn-outline"
            disabled={submitting || !isOnline}
            onClick={() => handleSave(false)}
          >
            {t('stock.saveDraft')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={submitting || !isOnline}
            onClick={() => handleSave(true)}
          >
            {submitting ? t('common.saving') : t('stock.submitCount')}
          </button>
        </div>
      </div>

      <ItemPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          setPickerOpen(false);
          addItemForCount(item);
        }}
      />

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleScanAdd}
      />
    </AppShell>
  );
}
