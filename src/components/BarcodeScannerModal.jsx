import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useTranslation } from 'react-i18next';
import { Camera, ImagePlus, Keyboard, RefreshCw, X } from 'lucide-react';

export default function BarcodeScannerModal({ isOpen, onClose, onDetected, title }) {
  const { t } = useTranslation();
  const scannerId = useId().replace(/:/g, '_');
  const instanceRef = useRef(null);

  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [decodingFile, setDecodingFile] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const stopInstance = useCallback(async () => {
    const inst = instanceRef.current;
    instanceRef.current = null;
    if (!inst) return;
    try {
      if (inst.isScanning) {
        await inst.stop();
      }
      inst.clear();
    } catch {
      // Ignore cleanup errors
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopInstance();
      return;
    }

    let cancelled = false;

    async function startScanner() {
      await stopInstance();
      setCameraError('');
      setScanning(false);

      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Live camera API is blocked in this browser view. Tap "Open in Chrome" (⋮ menu) or use "Scan Photo" below.'
        );
        return;
      }

      // Explicitly request camera stream once so Android Chrome / WebView grants permission cleanly
      try {
        const probeStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        probeStream.getTracks().forEach((tr) => tr.stop());
      } catch (permErr) {
        if (cancelled) return;
        const msg =
          typeof permErr === 'string'
            ? permErr
            : `${permErr?.name || 'CameraError'}: ${permErr?.message || 'Permission denied or camera busy'}`;
        setCameraError(
          `${msg}. If opened from WhatsApp/in-app browser, tap ⋮ -> Open in Chrome, or use "Scan Photo" below.`
        );
        return;
      }

      if (cancelled) return;

      const scanConfig = {
        fps: 10,
        qrbox: (viewW, viewH) => {
          const w = Math.max(180, Math.min(280, Math.floor(viewW * 0.78)));
          const h = Math.max(120, Math.min(180, Math.floor(viewH * 0.55)));
          return { width: w, height: h };
        },
      };

      const instance = new Html5Qrcode(scannerId);
      instanceRef.current = instance;

      const onSuccess = async (decodedText) => {
        if (cancelled) return;
        cancelled = true;
        await stopInstance();
        onDetected(decodedText);
      };

      try {
        const cameras = await Html5Qrcode.getCameras().catch(() => []);
        const backCam =
          cameras.find((c) => /back|rear|environment/i.test(c.label || '')) ||
          cameras[cameras.length - 1];

        if (backCam?.id) {
          await instance.start(backCam.id, scanConfig, onSuccess, () => {});
        } else {
          await instance.start({ facingMode: 'environment' }, scanConfig, onSuccess, () => {});
        }
        if (!cancelled) setScanning(true);
      } catch (err1) {
        try {
          await instance.start({ facingMode: 'user' }, scanConfig, onSuccess, () => {});
          if (!cancelled) setScanning(true);
        } catch (err2) {
          if (cancelled) return;
          setScanning(false);
          const raw = err2 || err1;
          const msg =
            typeof raw === 'string' ? raw : raw?.message || t('scan.cameraUnavailable');
          setCameraError(
            `${msg}. Tap ⋮ -> Open in Chrome if using an in-app browser, or use "Scan Photo" below.`
          );
        }
      }
    }

    const timer = setTimeout(startScanner, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopInstance();
    };
  }, [isOpen, retryTick, scannerId, onDetected, stopInstance, t]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const cleaned = manualCode.trim();
    if (!cleaned) return;
    setManualCode('');
    onDetected(cleaned);
  };

  const handlePhotoScan = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDecodingFile(true);
    setCameraError('');
    try {
      await stopInstance();
      const fileScanner = new Html5Qrcode(scannerId);
      const decoded = await fileScanner.scanFile(file, false);
      fileScanner.clear();
      onDetected(decoded);
    } catch (err) {
      const msg = typeof err === 'string' ? err : err?.message || 'No barcode or QR code detected in photo.';
      setCameraError(msg);
    } finally {
      setDecodingFile(false);
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-sheet">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Camera size={18} color="var(--akuren-maroon)" />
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
            <div className="center-state" style={{ color: '#FCA5A5', minHeight: 180, padding: 14 }}>
              <Camera size={28} />
              <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>{cameraError}</div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setRetryTick((n) => n + 1)}
              >
                <RefreshCw size={14} /> Retry Camera
              </button>
            </div>
          )}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="btn btn-amber btn-block" style={{ cursor: 'pointer' }}>
            <ImagePlus size={17} />
            <span>{decodingFile ? 'Reading barcode from photo...' : 'Scan Using Camera Photo'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={decodingFile}
              style={{ display: 'none' }}
              onChange={handlePhotoScan}
            />
          </label>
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
