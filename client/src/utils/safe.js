export const BADGE_TONE_CLASSES = {
  dark: 'bg-clavo-dark text-clavo-cream',
  burgundy: 'bg-clavo-burgundy text-clavo-cream',
  amber: 'bg-amber-700 text-white',
  sky: 'bg-clavo-olive text-clavo-cream',
  emerald: 'bg-clavo-olive text-clavo-cream',
  rose: 'bg-rose-800 text-white',
  gold: 'bg-clavo-gold text-white',
};

export function formatMoney(amount, currency = 'EGP') {
  const num = Number(amount) || 0;
  return `${currency} ${num.toLocaleString()}`;
}

export function safeExternalUrl(url, allowHash = false) {
  const val = String(url || '').trim();
  if (!val) return '';
  if (allowHash && val.startsWith('#')) return val;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  try {
    const u = new URL(val);
    if (u.protocol === 'https:' || u.protocol === 'http:') return val;
  } catch {
    return '';
  }
  return '';
}

export function buildWhatsAppLink(phone, text = '') {
  const clean = String(phone || '').replace(/[^\d]/g, '');
  if (!clean) return '#';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${clean}${query}`;
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function applyThemeVars(theme) {
  if (!theme) return;
  const root = document.documentElement;
  if (theme.primary) root.style.setProperty('--color-primary', theme.primary);
  if (theme.primaryDark) root.style.setProperty('--color-primary-dark', theme.primaryDark);
  if (theme.olive) root.style.setProperty('--color-olive', theme.olive);
  if (theme.dark) root.style.setProperty('--color-dark', theme.dark);
  if (theme.cream) root.style.setProperty('--color-cream', theme.cream);
  if (theme.sand) root.style.setProperty('--color-sand', theme.sand);
  if (theme.gold) root.style.setProperty('--color-gold', theme.gold);
}

export function buildLivePricingSummary(products, currency = 'EGP') {
  if (!Array.isArray(products) || !products.length) return '';
  const parts = [];
  const single = products.find((p) => p.category === 'Singles' && p.sizes?.length >= 2);
  if (single) {
    parts.push(
      single.sizes.map((s) => `${s.label}: ${formatMoney(s.price, currency)}`).join(' • ')
    );
  }
  const duo = products.find((p) => p.slug === 'duo' || p.category === 'Duo Deals');
  if (duo && duo.sizes?.[0]) {
    parts.push(`Duo Offer: ${formatMoney(duo.sizes[0].price, currency)}`);
  }
  const bridal = products.find((p) => p.slug === 'bridal' || p.category === 'Bridal Offer');
  if (bridal && bridal.sizes?.[0]) {
    parts.push(`Bridal Set: ${formatMoney(bridal.sizes[0].price, currency)}`);
  }
  const gym1 = products.find((p) => p.slug === 'gym-single');
  const gym2 = products.find((p) => p.slug === 'gym-duo');
  if (gym1?.sizes?.[0]) {
    const extra = gym2?.sizes?.[0] ? ` (2 for ${formatMoney(gym2.sizes[0].price, currency)})` : '';
    parts.push(`Gym Splash: ${formatMoney(gym1.sizes[0].price, currency)}${extra}`);
  }
  return parts.join(' • ');
}
