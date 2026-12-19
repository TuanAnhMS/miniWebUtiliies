import { useEffect, useState } from 'react';
import { getUI } from '../i18n/data.mjs';
import { BASE } from '../router';
import { Icon } from './Icons';

// Global modal trigger so any Buy Me a Coffee button (header or footer banner) opens the QR modal.
const listeners = new Set<() => void>();
export function openCoffeeModal() {
  listeners.forEach((fn) => fn());
}

function isVietnamVisitor(locale: string): boolean {
  if (locale === 'vi') return true;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Ho_Chi_Minh' || tz === 'Asia/Saigon') return true;
  } catch {}
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    if (langs.some((l) => /^vi\b/i.test(l))) return true;
  } catch {}
  return false;
}

export function CoffeeButton({ locale, compact = false }: { locale: string; compact?: boolean }) {
  const ui = getUI(locale);
  return (
    <button
      type="button"
      className={`bmc-btn ${compact ? 'bmc-compact' : ''}`}
      onClick={openCoffeeModal}
    >
      <Icon name="coffee" size={compact ? 16 : 18} />
      <span>{ui.coffeeBtn}</span>
    </button>
  );
}

export function CoffeeBanner({ locale }: { locale: string }) {
  const ui = getUI(locale);
  return (
    <aside className="bmc-card" aria-label="Support">
      <div className="bmc-card-copy">
        <div className="bmc-card-title">
          <span className="bmc-icon-circle">
            <Icon name="coffee" size={20} />
          </span>
          <strong>{ui.coffeeTitle}</strong>
        </div>
        <p>{ui.coffeeText}</p>
      </div>
      <div className="bmc-card-action">
        <CoffeeButton locale={locale} />
      </div>
    </aside>
  );
}

export function CoffeeModal({ locale }: { locale: string }) {
  const [open, setOpen] = useState(false);
  const ui = getUI(locale);

  useEffect(() => {
    const handler = () => setOpen(true);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const showMomo = isVietnamVisitor(locale);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bmc-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className={`modal-card ${showMomo ? 'modal-wide' : ''}`}>
        <div className="modal-head">
          <div className="bmc-card-title" style={{ marginBottom: 0 }}>
            <span className="bmc-icon-circle">
              <Icon name="coffee" size={20} />
            </span>
            <strong id="bmc-modal-title">{ui.coffeeTitle}</strong>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>

        <p className="modal-sub">{ui.coffeeText}</p>

        <div className={`qr-grid ${showMomo ? 'qr-grid-2' : ''}`}>
          <figure className="qr-card">
            <img src={`${BASE}ta_kofi.jpg`} alt="Ko-fi QR Code" loading="eager" />
            <figcaption>
              <strong>Ko-fi</strong>
              <span>{showMomo ? 'Quốc tế / Thẻ & PayPal' : 'Scan QR to buy me a coffee'}</span>
            </figcaption>
          </figure>

          {showMomo && (
            <figure className="qr-card">
              <img src={`${BASE}ta_momo.jpg`} alt="MoMo QR Code" loading="eager" />
              <figcaption>
                <strong>MoMo (Việt Nam)</strong>
                <span>Quét mã QR bằng ứng dụng MoMo</span>
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </div>
  );
}
