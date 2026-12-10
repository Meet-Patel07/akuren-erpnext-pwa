import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { ALL_DOCTYPES_INDEX } from '../config/erpModules';
import { fetchItems } from '../api/items';

export default function GlobalSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [itemHits, setItemHits] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setItemHits([]);
    }
  }, [isOpen]);

  const matchedRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL_DOCTYPES_INDEX.filter(
      (entry, idx, arr) => arr.findIndex((x) => x.route === entry.route) === idx
    );
    if (!q) return list.slice(0, 14);
    return list
      .filter(
        (entry) =>
          entry.label.toLowerCase().includes(q) ||
          (entry.doctype && entry.doctype.toLowerCase().includes(q)) ||
          entry.moduleLabel.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const q = query.trim();
    if (q.length < 2) {
      setItemHits([]);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await fetchItems({ search: q, limit: 8 });
        if (active) setItemHits(list);
      } catch {
        if (active) setItemHits([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  const go = (route) => {
    onClose();
    navigate(route);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={18} color="var(--akuren-maroon)" />
            <strong>Search ERPNext (DocTypes, Modules & Parts)</strong>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: 34, padding: 0 }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <input
          type="text"
          className="form-input"
          placeholder="Type Item, Sales Order, BOM, Stock Settings..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          style={{ marginBottom: 14 }}
        />

        {itemHits.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div className="sidebar-group-title" style={{ paddingLeft: 0 }}>
              Parts / Items
            </div>
            <div className="stack-sm">
              {itemHits.map((it) => (
                <button
                  key={it.item_code}
                  type="button"
                  className="sidebar-link"
                  style={{ border: '1px solid var(--border-color)' }}
                  onClick={() => go(`/parts/${encodeURIComponent(it.item_code)}`)}
                >
                  <span style={{ flex: 1 }}>
                    <strong>{it.item_name}</strong>{' '}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      ({it.item_code})
                    </span>
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          </div>
        )}

        {searching && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Searching items...
          </div>
        )}

        <div>
          <div className="sidebar-group-title" style={{ paddingLeft: 0 }}>
            Modules, DocTypes & Settings
          </div>
          <div className="stack-sm">
            {matchedRoutes.map((entry) => (
              <button
                key={`${entry.moduleId}-${entry.route}`}
                type="button"
                className="sidebar-link"
                style={{ border: '1px solid var(--border-color)' }}
                onClick={() => go(entry.route)}
              >
                <span style={{ flex: 1 }}>
                  <strong>{entry.label}</strong>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginLeft: 8 }}>
                    {entry.moduleLabel}
                  </span>
                </span>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
