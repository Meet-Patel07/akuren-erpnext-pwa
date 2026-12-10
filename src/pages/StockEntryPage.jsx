import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, QrCode, Trash2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import BarcodeScannerModal from '../components/BarcodeScannerModal';
import ItemPickerModal from '../components/ItemPickerModal';
import { fetchWarehouses } from '../api/warehouses';
import { fetchItemBins, fetchItemDetail, lookupItemByBarcode } from '../api/items';
import { createStockEntry } from '../api/stock';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { formatQty, getTodayIso } from '../utils/formatters';

const ENTRY_TYPES = ['Material Receipt', 'Material Issue', 'Material Transfer'];

export default function StockEntryPage() {
  const { t } = useTranslation();
  const { company } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialType = ENTRY_TYPES.includes(searchParams.get('type'))
    ? searchParams.get('type')
    : 'Material Receipt';
  const prefillItem = searchParams.get('item');

  const [entryType, setEntryType] = useState(initialType);
  const [postingDate, setPostingDate] = useState(getTodayIso());
  const [fromWarehouse, setFromWarehouse] = useState('');
  const [toWarehouse, setToWarehouse] = useState('');
  const [remarks, setRemarks] = useState('');
  const [lines, setLines] = useState([]);

  const [warehouses, setWarehouses] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successDoc, setSuccessDoc] = useState(null);

  useEffect(() => {
    fetchWarehouses({ includeGroups: false })
      .then((list) => setWarehouses(list))
      .catch(() => setWarehouses([]));
  }, []);

  const addItemLine = async (item) => {
    if (!item?.item_code) return;
    const bins = await fetchItemBins(item.item_code).catch(() => []);
    setLines((prev) => {
      const existingIdx = prev.findIndex((l) => l.item_code === item.item_code);
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], qty: Number(next[existingIdx].qty) + 1 };
        return next;
      }
      return [
        ...prev,
        {
          item_code: item.item_code,
          item_name: item.item_name,
          stock_uom: item.stock_uom,
          qty: 1,
          basic_rate: item.valuation_rate || item.standard_rate || '',
          bins,
        },
      ];
    });
  };

  useEffect(() => {
    if (prefillItem) {
      fetchItemDetail(prefillItem)
        .then((item) => {
          if (item) addItemLine(item);
        })
        .catch(() => {});
    }
  }, [prefillItem]);

  const handleScanAdd = async (code) => {
    setScannerOpen(false);
    setError('');
    try {
      const item = await lookupItemByBarcode(code);
      if (!item) {
        setError(`${t('scan.notFound')}: ${code}`);
        return;
      }
      await addItemLine(item);
    } catch (err) {
      setError(err?.message || t('common.loadError'));
    }
  };

  const needsSource = entryType === 'Material Issue' || entryType === 'Material Transfer';
  const needsTarget = entryType === 'Material Receipt' || entryType === 'Material Transfer';

  const getAvailableQty = (line) => {
    if (!fromWarehouse || !Array.isArray(line.bins)) return null;
    const match = line.bins.find((b) => b.warehouse === fromWarehouse);
    return match ? Number(match.actual_qty || 0) : 0;
  };

  const handleSave = async (submitDoc) => {
    setError('');
    setSuccessDoc(null);

    if (!isOnline) {
      setError(t('common.offlineActionBlocked'));
      return;
    }
    if (needsSource && !fromWarehouse) {
      setError(t('stock.selectSourceWarehouse'));
      return;
    }
    if (needsTarget && !toWarehouse) {
      setError(t('stock.selectTargetWarehouse'));
      return;
    }
    if (entryType === 'Material Transfer' && fromWarehouse === toWarehouse) {
      setError(t('stock.sameWarehouseError'));
      return;
    }
    if (lines.length === 0) {
      setError(t('stock.addOneItem'));
      return;
    }
    for (const line of lines) {
      if (!line.qty || Number(line.qty) <= 0) {
        setError(`${t('stock.invalidQty')}: ${line.item_code}`);
        return;
      }
      if (needsSource) {
        const avail = getAvailableQty(line);
        if (avail !== null && Number(line.qty) > avail) {
          setError(
            `${t('stock.insufficientStock')}: ${line.item_code} (${formatQty(avail)} ${
              line.stock_uom
            })`
          );
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const result = await createStockEntry({
        stockEntryType: entryType,
        company: company?.name,
        postingDate,
        fromWarehouse: needsSource ? fromWarehouse : undefined,
        toWarehouse: needsTarget ? toWarehouse : undefined,
        remarks: remarks.trim() || undefined,
        items: lines,
        submit: submitDoc,
      });
      setSuccessDoc(result);
      setLines([]);
      setRemarks('');
    } catch (err) {
      setError(err?.message || t('common.saveError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title={t('stock.entryTitle')} showBack>
      <div className="stack-md">
        <div className="tabs">
          {ENTRY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`tab-btn ${entryType === type ? 'active' : ''}`}
              onClick={() => setEntryType(type)}
            >
              {type === 'Material Receipt'
                ? t('stock.receiptShort')
                : type === 'Material Issue'
                ? t('stock.issueShort')
                : t('stock.transferShort')}
            </button>
          ))}
        </div>

        {error && <div className="banner banner-danger">{error}</div>}

        {successDoc && (
          <div className="banner banner-success row-between">
            <span>
              {t('stock.savedDoc')}: <strong>{successDoc.name}</strong> (
              {successDoc.docstatus === 1 ? t('status.submitted') : t('status.draft')})
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/stock')}
            >
              {t('common.viewAll')}
            </button>
          </div>
        )}

        <div className="erp-card erp-card-amber">
          <div className="form-group">
            <label className="form-label">{t('stock.postingDate')}</label>
            <input
              type="date"
              className="form-input"
              value={postingDate}
              onChange={(e) => setPostingDate(e.target.value)}
            />
          </div>

          {needsSource && (
            <div className="form-group">
              <label className="form-label">{t('stock.sourceWarehouse')} *</label>
              <select
                className="form-select"
                value={fromWarehouse}
                onChange={(e) => setFromWarehouse(e.target.value)}
              >
                <option value="">{t('common.select')}</option>
                {warehouses.map((w) => (
                  <option key={w.name} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {needsTarget && (
            <div className="form-group">
              <label className="form-label">{t('stock.targetWarehouse')} *</label>
              <select
                className="form-select"
                value={toWarehouse}
                onChange={(e) => setToWarehouse(e.target.value)}
              >
                <option value="">{t('common.select')}</option>
                {warehouses.map((w) => (
                  <option key={w.name} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">{t('stock.remarks')}</label>
            <input
              type="text"
              className="form-input"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t('stock.remarksPlaceholder')}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="erp-card stack-md">
          <div className="section-header">
            <h2 className="section-title">
              {t('stock.items')} ({lines.length})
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
                const avail = getAvailableQty(line);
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
                          {line.item_code} · {line.stock_uom}
                          {avail !== null && ` · ${t('stock.available')}: ${formatQty(avail)}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ width: 34, padding: 0 }}
                        onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="grid-2" style={{ marginTop: 10 }}>
                      <div>
                        <label className="form-label">{t('stock.qty')}</label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          className="form-input"
                          value={line.qty}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLines((prev) =>
                              prev.map((l, i) => (i === idx ? { ...l, qty: val } : l))
                            );
                          }}
                        />
                      </div>
                      <div>
                        <label className="form-label">{t('stock.rate')}</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="form-input"
                          value={line.basic_rate}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLines((prev) =>
                              prev.map((l, i) => (i === idx ? { ...l, basic_rate: val } : l))
                            );
                          }}
                        />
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
            {submitting ? t('common.saving') : t('stock.submitEntry')}
          </button>
        </div>
      </div>

      <ItemPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          setPickerOpen(false);
          addItemLine(item);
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
