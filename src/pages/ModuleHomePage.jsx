import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, FileText, Settings } from 'lucide-react';
import AppShell from '../components/AppShell';
import { ERP_MODULES } from '../config/erpModules';

export default function ModuleHomePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();

  const mod = ERP_MODULES.find((m) => m.id === moduleId) || ERP_MODULES[1];

  return (
    <AppShell title={mod.label} subtitle={mod.description} activeModule={mod.id}>
      <div className="stack-md">
        <div className="erp-card erp-card-amber">
          <div className="row-between">
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>{mod.label}</h2>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>
                {mod.description}
              </div>
            </div>
          </div>
        </div>

        {(mod.groups || []).map((grp) => (
          <div key={grp.title} className="erp-card">
            <div className="section-header">
              <h3 className="section-title">{grp.title}</h3>
            </div>
            <div className="grid-auto">
              {grp.items.map((item) => (
                <button
                  key={item.route + item.label}
                  type="button"
                  onClick={() => navigate(item.route)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    minHeight: 48,
                  }}
                >
                  {item.isSingle ? (
                    <Settings size={17} color="var(--akuren-maroon)" />
                  ) : (
                    <FileText size={17} color="var(--akuren-maroon)" />
                  )}
                  <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{item.label}</span>
                  <ArrowRight size={14} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
