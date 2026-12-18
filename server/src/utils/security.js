import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signAdminToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      tv: user.tokenVersion || 0,
    },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.SESSION_TTL,
      issuer: 'clavo-store',
    }
  );
}

export function verifyAdminToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: 'clavo-store',
  });
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'strict',
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  };
}

/**
 * Inspect real magic bytes so attackers cannot disguise SVG/HTML/JS as an image.
 */
export function detectImageMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: 47 49 46 38 (37|39) 61
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return 'image/gif';
  }
  // WebP: "RIFF"...."WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function sanitizeUrl(url, allowHash = false) {
  const val = String(url || '').trim();
  if (!val) return '';
  if (allowHash && val.startsWith('#')) return val;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return val;
    }
  } catch {
    return '';
  }
  return '';
}

export function generateSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

export function generateOrderCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `CLV-${suffix}`;
}

export function sanitizePhoneForWhatsApp(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

/**
 * Authoritative server-side order pricing & promo calculation.
 */
export function computeOrderPricing({ productsById, productsBySlug, editions, items, promo }) {
  const editionMap = new Map(
    (editions || []).map((ed) => [ed.label, Number(ed.extraPrice) || 0])
  );

  const normalizedItems = [];
  let subtotal = 0;

  for (const raw of items || []) {
    const qty = Math.max(1, Math.min(99, Math.floor(Number(raw.qty) || 1)));
    const product =
      (raw.productId && productsById.get(String(raw.productId))) ||
      (raw.slug && productsBySlug.get(String(raw.slug).toLowerCase())) ||
      null;

    if (!product || !product.active) {
      throw new Error(`One of the items in your bag is no longer available.`);
    }
    if (!product.inStock) {
      throw new Error(`${product.name} is currently out of stock.`);
    }

    const sizeObj =
      product.sizes.find((s) => s.label === raw.size) || product.sizes[0];
    const editionLabel = editionMap.has(raw.edition)
      ? raw.edition
      : (editions?.[0]?.label || 'Standard Signature Bottle');
    const editionExtra = editionMap.get(editionLabel) || 0;
    const unitPrice = Number(sizeObj.price) + editionExtra;
    const lineSubtotal = unitPrice * qty;
    subtotal += lineSubtotal;

    normalizedItems.push({
      productId: product._id,
      productSlug: product.slug,
      name: product.name,
      size: sizeObj.label,
      edition: editionLabel,
      editionExtra,
      note: String(raw.note || '').trim().slice(0, 140),
      category: product.category,
      unitPrice,
      qty,
      lineSubtotal,
    });
  }

  let discount = 0;
  let promoStatus = null;

  if (promo) {
    const now = Date.now();
    if (!promo.active) {
      promoStatus = { valid: false, reason: 'This promo code is no longer active.' };
    } else if (promo.expiresAt && new Date(promo.expiresAt).getTime() < now) {
      promoStatus = { valid: false, reason: 'This promo code has expired.' };
    } else if (promo.minSubtotal > 0 && subtotal < promo.minSubtotal) {
      promoStatus = {
        valid: false,
        reason: `Minimum order of ${promo.minSubtotal.toLocaleString()} required for ${promo.code}.`,
      };
    } else {
      const scopeLower = String(promo.scope || 'all').toLowerCase();
      const eligibleSubtotal =
        scopeLower === 'all'
          ? subtotal
          : normalizedItems
              .filter((i) => i.category.toLowerCase() === scopeLower)
              .reduce((sum, i) => sum + i.lineSubtotal, 0);

      if (eligibleSubtotal <= 0) {
        promoStatus = {
          valid: false,
          reason: `${promo.code} applies to "${promo.scope}" items only.`,
        };
      } else {
        if (promo.discountType === 'percent') {
          discount = Math.round(eligibleSubtotal * (Math.min(100, promo.value) / 100));
        } else {
          discount = Math.round(promo.value);
        }
        if (promo.maxDiscount > 0) {
          discount = Math.min(discount, promo.maxDiscount);
        }
        discount = Math.min(discount, eligibleSubtotal, subtotal);
        promoStatus = {
          valid: true,
          code: promo.code,
          description: promo.description,
          discount,
          scope: promo.scope,
        };
      }
    }
  }

  const total = Math.max(0, subtotal - discount);
  return { items: normalizedItems, subtotal, discount, total, promoStatus };
}
