import React, { useEffect, useId, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useTranslation } from 'react-i18next';
import { Camera, Keyboard, X } from 'lucide-react';

export default function BarcodeScannerModal({ isOpen, onClose, onDetected, title }) {
  const { t } = useTranslation();
  const scannerId = useId().replace(/:/g, '_');
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let instance = null;
    let stopped = false;

    async function startScanner() {
      setCameraError('');
      try {
        instance = new Html5Qrcode(scannerId);
        setScanning(true);
        await instance.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 240, height: 150 },
            aspectRatio: 1.333,
          },
          (decodedText) => {
            if (stopped) return;
            stopped = true;
            onDetected(decodedText);
          },
          () => {}
        );
      } catch (err) {
        setScanning(false);
        setCameraError(err?.message || t('scan.cameraUnavailable'));
      }
    }

    const timer = setTimeout(startScanner, 120);

    return () => {
      clearTimeout(timer);
      stopped = true;
      setScanning(false);
      if (instance && instance.isScanning) {
        instance.stop().catch(() => {});
      }
    };
  }, [isOpen, scannerId, onDetected, t]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const cleaned = manualCode.trim();
    if (!cleaned) return;
    setManualCode('');
    onDetected(cleaned);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-sheet">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Camera size={18} color="#9B2C2C" />
            <strong style={{ fontSize: 16 }}>{title || t('scan.title')}</strong>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: 36, padding: 0 }}
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            borderRadius: 10,
            overflow: 'hidden',
            background: '#111827',
            minHeight: 220,
            marginBottom: 12,
            position: 'relative',
          }}
        >
          <div id={scannerId} style={{ width: '100%' }} />
          {!scanning && !cameraError && (
            <div className="center-state" style={{ color: '#D1D5DB', minHeight: 220 }}>
              <div className="spinner" />
              <span>{t('scan.startingCamera')}</span>
            </div>
          )}
          {cameraError && (
            <div className="center-state" style={{ color: '#FCA5A5', minHeight: 180 }}>
              <Camera size={28} />
              <div style={{ fontSize: 13 }}>{cameraError}</div>
            </div>
          )}
        </div>

        <form onSubmit={handleManualSubmit} className="stack-sm">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Keyboard size={15} />
            {t('scan.manualLabel')}
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="form-input"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder={t('scan.manualPlaceholder')}
            />
            <button type="submit" className="btn btn-primary">
              {t('common.go')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
