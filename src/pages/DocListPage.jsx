import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, RefreshCw, Search } from 'lucide-react';
import AppShell from '../components/AppShell';
import { getDocTypeMeta, listDocs, pickListFields } from '../api/doctype';
import { docStatusBadge } from '../utils/formatters';
import { useTranslation } from 'react-i18next';

export default function DocListPage() {
  const { doctype: rawDoctype } = useParams();
  const doctype = decodeURIComponent(rawDoctype || '');
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [meta, setMeta] = useState(null);
  const [fields, setFields] = useState(['name', 'modified']);
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [docstatusFilter, setDocstatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { meta: dtMeta } = await getDocTypeMeta(doctype);
      setMeta(dtMeta);

      if (dtMeta?.issingle) {
        navigate(`/settings/${encodeURIComponent(doctype)}`, { replace: true });
        return;
      }

      const listFields = pickListFields(dtMeta);
      setFields(listFields);

      const filters = [];
      if (dtMeta?.is_submittable && docstatusFilter !== 'ALL') {
        filters.push(['docstatus', '=', Number(docstatusFilter)]);
      }

      const rows = await listDocs(doctype, {
        fields: listFields,
        search,
        filters,
        limit: 40,
      });
      setDocs(rows);
    } catch (err) {
      setError(err?.message || `Unable to load ${doctype}`);
    } finally {
      setLoading(false);
    }
  }, [doctype, search, docstatusFilter, navigate]);

  useEffect(() => {
    const timer = setTimeout(loadList, 180);
    return () => clearTimeout(timer);
  }, [loadList]);

  const titleField = meta?.title_field;

  return (
    <AppShell title={doctype} subtitle={meta?.module || 'ERPNext DocType'}>
      <div className="stack-md">
        <div className="erp-card erp-card-amber">
          <div style={{ display: 'flex', gap: 8, marginBottom: meta?.is_submittable ? 10 : 0 }}>
            <div className="input-with-icon" style={{ flex: 1 }}>
              <input
                type="text"
                className="form-input"
                placeholder={`Search ${doctype}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingRight: 38 }}
              />
              <span className="input-icon-btn">
                <Search size={17} />
              </span>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: 42, padding: 0 }}
              onClick={loadList}
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/doctype/${encodeURIComponent(doctype)}/new`)}
            >
              <Plus size={18} />
              <span>Add</span>
            </button>
          </div>

          {meta?.is_submittable ? (
            <div className="chip-row">
              {[
                { val: 'ALL', label: 'All' },
                { val: '0', label: 'Draft' },
                { val: '1', label: 'Submitted' },
                { val: '2', label: 'Cancelled' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  className={`chip ${docstatusFilter === opt.val ? 'active' : ''}`}
                  onClick={() => setDocstatusFilter(opt.val)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {error && <div className="banner banner-danger">{error}</div>}

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
            <span>Loading {doctype}...</span>
          </div>
        ) : docs.length === 0 ? (
          <div className="erp-card center-state">
            <span>No {doctype} records found.</span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate(`/doctype/${encodeURIComponent(doctype)}/new`)}
            >
              <Plus size={15} /> Create {doctype}
            </button>
          </div>
        ) : (
          <div className="stack-sm">
            {docs.map((row) => {
              const displayTitle = (titleField && row[titleField]) || row.name;
              const badge = meta?.is_submittable
                ? docStatusBadge(row.docstatus)
                : row.status
                ? { labelText: row.status, className: 'badge-info' }
                : null;

              const extraKeys = fields.filter(
                (f) => !['name', 'modified', 'docstatus', 'status', titleField].includes(f)
              );

              return (
                <button
                  key={row.name}
                  type="button"
                  className="erp-card"
                  style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
                  onClick={() =>
                    navigate(
                      `/doctype/${encodeURIComponent(doctype)}/${encodeURIComponent(row.name)}`
                    )
                  }
                >
                  <div className="row-between">
                    <strong style={{ fontSize: 14.5 }}>{displayTitle}</strong>
                    {badge && (
                      <span className={`badge ${badge.className}`}>
                        {badge.labelKey ? t(badge.labelKey) : badge.labelText}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                    {row.name}
                    {row.modified ? ` · ${String(row.modified).slice(0, 16)}` : ''}
                  </div>

                  {extraKeys.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        gap: 10,
                        flexWrap: 'wrap',
                        fontSize: 12,
                        color: 'var(--text-muted)',
                        marginTop: 5,
                      }}
                    >
                      {extraKeys.map((k) =>
                        row[k] !== undefined && row[k] !== null && row[k] !== '' ? (
                          <span key={k}>
                            {k.replace(/_/g, ' ')}: <strong>{String(row[k])}</strong>
                          </span>
                        ) : null
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
