import { BUY_ME_A_COFFEE_URL } from '../config';
import { getUI } from '../i18n/data.mjs';
import { iconSvg } from './icons';

export function coffeeButtonHtml(locale: string, compact = false): string {
  const ui = getUI(locale);
  return `<a class="bmc-btn ${compact ? 'bmc-compact' : ''}" href="${BUY_ME_A_COFFEE_URL}" target="_blank" rel="noopener noreferrer">
    ${iconSvg('coffee', compact ? 16 : 18)}
    <span>${esc(ui.coffeeBtn)}</span>
  </a>`;
}

export function coffeeBannerHtml(locale: string): string {
  const ui = getUI(locale);
  return `<aside class="bmc-card" aria-label="Support">
    <div class="bmc-card-copy">
      <div class="bmc-card-title">${iconSvg('coffee', 20)} <strong>${esc(ui.coffeeTitle)}</strong></div>
      <p>${esc(ui.coffeeText)}</p>
    </div>
    <div class="bmc-card-action">
      ${coffeeButtonHtml(locale, false)}
    </div>
  </aside>`;
}

export function esc(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
