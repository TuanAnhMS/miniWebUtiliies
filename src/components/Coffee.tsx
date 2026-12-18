import { BUY_ME_A_COFFEE_URL } from '../config';
import { getUI } from '../i18n/data.mjs';
import { Icon } from './Icons';

export function CoffeeButton({ locale, compact = false }: { locale: string; compact?: boolean }) {
  const ui = getUI(locale);
  return (
    <a
      className={`bmc-btn ${compact ? 'bmc-compact' : ''}`}
      href={BUY_ME_A_COFFEE_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon name="coffee" size={compact ? 16 : 18} />
      <span>{ui.coffeeBtn}</span>
    </a>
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
