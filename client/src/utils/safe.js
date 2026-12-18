export const BADGE_TONE_CLASSES = {
  dark: 'bg-clavo-dark text-[#F2E5D5]',
  burgundy: 'bg-clavo-burgundy text-[#F2E5D5]',
  amber: 'bg-clavo-gold text-[#221912]',
  sky: 'bg-clavo-olive text-[#F2E5D5]',
  emerald: 'bg-clavo-olive text-[#F2E5D5]',
  rose: 'bg-clavo-burgundy text-[#F2E5D5]',
  gold: 'bg-clavo-gold text-[#221912]',
};

export function getStudioImage(slug = '', variant = 'noir') {
  const s = String(slug || '').toLowerCase();
  if (s === 'noir') return '/images/prod-noir.jpg';
  if (s === 'burgundy') return '/images/prod-burgundy.jpg';
  if (s === 'duo') return '/images/prod-duo.jpg';
  if (s === 'bridal') return '/images/prod-bridal.jpg';
  if (s === 'gym-single' || s === 'gym-duo') return '/images/prod-gym.jpg';
  if (variant === 'burgundy') return '/images/prod-burgundy.jpg';
  if (variant === 'duo') return '/images/prod-duo.jpg';
  if (variant === 'bridal') return '/images/prod-bridal.jpg';
  if (variant === 'gym' || variant === 'gym-duo') return '/images/prod-gym.jpg';
  return '/images/prod-noir.jpg';
}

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
