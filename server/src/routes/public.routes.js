import express from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Product } from '../models/Product.js';
import { Comparison } from '../models/Comparison.js';
import { PromoCode } from '../models/PromoCode.js';
import { Order } from '../models/Order.js';
import { Media } from '../models/Media.js';
import { getAuthenticatedAdmin } from '../middleware/auth.js';
import { gateLimiter, promoLimiter, orderLimiter } from '../middleware/rateLimit.js';
import {
  timingSafeMatch,
  computeOrderPricing,
  generateOrderCode,
  sanitizePhoneForWhatsApp,
  sanitizeUrl,
} from '../utils/security.js';
import { promoValidateSchema, orderCreateSchema } from '../utils/validation.js';
import { DEFAULT_SETTINGS } from '../utils/defaultData.js';

const router = express.Router();

function resolveImage(url, mediaId) {
  if (mediaId) return `/api/media/${mediaId}`;
  return sanitizeUrl(url || '');
}

function serializeProduct(doc) {
  const p = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(p._id),
    slug: p.slug,
    name: p.name,
    description: p.description,
    badge: p.badge,
    badgeTone: p.badgeTone,
    category: p.category,
    gender: p.gender,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    sizes: p.sizes,
    tags: p.tags,
    variant: p.variant,
    image: resolveImage(p.imageUrl, p.imageMediaId),
    inStock: p.inStock,
    featured: p.featured,
    sortOrder: p.sortOrder,
  };
}

function serializeComparison(doc) {
  const c = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(c._id),
    key: c.key,
    group: c.group,
    name: c.name,
    clavoName: c.clavoName,
    origPrice: c.origPrice,
    clavoPrice: c.clavoPrice,
    variant: c.variant,
    linkedProductSlug: c.linkedProductSlug,
    clavoImage: resolveImage(c.clavoImageUrl, c.clavoImageMediaId),
    origImage: resolveImage(c.origImageUrl, c.origImageMediaId),
    sortOrder: c.sortOrder,
  };
}

function serializePublicSettings(doc) {
  const s = doc ? (doc.toObject ? doc.toObject() : doc) : DEFAULT_SETTINGS;
  return {
    brand: {
      name: s.brand.name,
      subtitle: s.brand.subtitle,
      monogram: s.brand.monogram,
      pageTitle: s.brand.pageTitle,
      metaDescription: s.brand.metaDescription,
      logo: resolveImage(s.brand.logoUrl, s.brand.logoMediaId),
    },
    announcement: s.announcement,
    theme: s.theme,
    header: s.header,
    hero: {
      badge: s.hero.badge,
      title: s.hero.title,
      subtitle: s.hero.subtitle,
      useLivePricingSummary: s.hero.useLivePricingSummary,
      primaryCtaText: s.hero.primaryCtaText,
      primaryCtaHref: sanitizeUrl(s.hero.primaryCtaHref, true) || '#same-scent',
      secondaryCtaText: s.hero.secondaryCtaText,
      secondaryCtaMessage: s.hero.secondaryCtaMessage,
      image: resolveImage(s.hero.imageUrl, s.hero.imageMediaId),
    },
    catalog: s.catalog,
    comparison: s.comparison,
    checkout: s.checkout,
    footer: {
      title: s.footer.title,
      tagline: s.footer.tagline,
      whatsappLabel: s.footer.whatsappLabel,
      instagramUrl: sanitizeUrl(s.footer.instagramUrl),
      tiktokUrl: sanitizeUrl(s.footer.tiktokUrl),
      facebookUrl: sanitizeUrl(s.footer.facebookUrl),
      copyright: s.footer.copyright,
    },
  };
}

async function loadPricingContext(rawItems) {
  const [settingsDoc, products] = await Promise.all([
    SiteSettings.findOne({ key: 'default' }),
    Product.find({ active: true }),
  ]);
  const settings = settingsDoc || DEFAULT_SETTINGS;
  const productsById = new Map();
  const productsBySlug = new Map();
  for (const p of products) {
    productsById.set(String(p._id), p);
    productsBySlug.set(p.slug, p);
  }
  return { settings, productsById, productsBySlug, rawItems };
}

router.get('/health', (_req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

router.get('/storefront', async (_req, res, next) => {
  try {
    const [settingsDoc, products, comparisons] = await Promise.all([
      SiteSettings.findOne({ key: 'default' }),
      Product.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }),
      Comparison.find({ active: true }).sort({ group: 1, sortOrder: 1, createdAt: 1 }),
    ]);

    res.set('Cache-Control', 'no-store');
    res.json({
      settings: serializePublicSettings(settingsDoc),
      products: products.map(serializeProduct),
      comparisons: {
        men: comparisons.filter((c) => c.group === 'men').map(serializeComparison),
        women: comparisons.filter((c) => c.group === 'women').map(serializeComparison),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/media/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).end();
    }
    const media = await Media.findById(id).select('data contentType etag size');
    if (!media) {
      return res.status(404).end();
    }
    if (req.get('If-None-Match') === media.etag) {
      return res.status(304).end();
    }
    res.set({
      'Content-Type': media.contentType,
      'Content-Length': String(media.size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      ETag: media.etag,
    });
    return res.send(media.data);
  } catch (err) {
    return next(err);
  }
});

router.get('/gate/:candidate', gateLimiter, async (req, res, next) => {
  try {
    const candidate = req.params.candidate || '';
    if (!timingSafeMatch(candidate, env.ADMIN_ROUTE_SECRET)) {
      return res.status(404).json({ error: 'Not found' });
    }
    const admin = await getAuthenticatedAdmin(req);
    res.set('Cache-Control', 'no-store');
    return res.json({
      ok: true,
      authenticated: Boolean(admin),
      admin: admin ? { email: admin.email, role: admin.role } : null,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/promos/validate', promoLimiter, async (req, res, next) => {
  try {
    const parsed = promoValidateSchema.parse(req.body);
    const code = parsed.code.toUpperCase();
    const promo = await PromoCode.findOne({ code });
    if (!promo) {
      return res.status(404).json({ valid: false, error: 'Invalid promo code.' });
    }

    const ctx = await loadPricingContext(parsed.items);
    let result;
    try {
      result = computeOrderPricing({
        productsById: ctx.productsById,
        productsBySlug: ctx.productsBySlug,
        editions: ctx.settings.checkout?.editions || [],
        items: parsed.items,
        promo,
      });
    } catch (err) {
      return res.status(400).json({ valid: false, error: err.message });
    }

    if (!result.promoStatus?.valid) {
      return res.status(400).json({
        valid: false,
        error: result.promoStatus?.reason || 'Promo code cannot be applied to this order.',
      });
    }

    return res.json({
      valid: true,
      code: result.promoStatus.code,
      description: result.promoStatus.description,
      scope: result.promoStatus.scope,
      subtotal: result.subtotal,
      discount: result.discount,
      total: result.total,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/orders', orderLimiter, async (req, res, next) => {
  try {
    const parsed = orderCreateSchema.parse(req.body);
    const ctx = await loadPricingContext(parsed.items);
    const checkout = ctx.settings.checkout || DEFAULT_SETTINGS.checkout;
    const currency = checkout.currency || 'EGP';

    const name = parsed.customer.name.trim();
    const phone = parsed.customer.phone.trim();
    const address = parsed.customer.address.trim();

    if (checkout.requireName && name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (checkout.requirePhone) {
      const digits = phone.replace(/[^\d]/g, '');
      if (digits.length < 8 || digits.length > 15) {
        return res.status(400).json({ error: 'Please enter a valid phone number.' });
      }
    }
    if (checkout.requireAddress && address.length < 5) {
      return res.status(400).json({ error: 'Please enter your delivery address and area.' });
    }

    let promo = null;
    if (parsed.promoCode) {
      promo = await PromoCode.findOne({ code: parsed.promoCode.toUpperCase() });
    }

    let pricing;
    try {
      pricing = computeOrderPricing({
        productsById: ctx.productsById,
        productsBySlug: ctx.productsBySlug,
        editions: checkout.editions || [],
        items: parsed.items,
        promo,
      });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    const appliedPromo = pricing.promoStatus?.valid ? pricing.promoStatus.code : '';

    let orderCode = generateOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await Order.exists({ orderCode });
      if (!exists) break;
      orderCode = generateOrderCode();
    }

    await Order.create({
      orderCode,
      items: pricing.items,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      total: pricing.total,
      currency,
      promoCode: appliedPromo,
      customer: { name, phone, address },
      channel: parsed.channel,
      status: 'pending',
    });

    if (appliedPromo && promo) {
      await PromoCode.updateOne({ _id: promo._id }, { $inc: { usageCount: 1 } });
    }

    const brandName = ctx.settings.brand?.name || 'CLAVO';
    const itemLines = pricing.items.map(
      (i) =>
        `• ${i.name} (${i.size}, ${i.edition}) ×${i.qty} = ${currency} ${i.lineSubtotal.toLocaleString()}${
          i.note ? ` [Note: ${i.note}]` : ''
        }`
    );
    const summaryLines = [
      `Hello ${brandName}! I'd like to place an order (${orderCode}):`,
      '',
      ...itemLines,
      '',
      `Subtotal: ${currency} ${pricing.subtotal.toLocaleString()}`,
    ];
    if (pricing.discount > 0) {
      summaryLines.push(`Promo (${appliedPromo}): -${currency} ${pricing.discount.toLocaleString()}`);
    }
    summaryLines.push(`Total: ${currency} ${pricing.total.toLocaleString()}`);
    summaryLines.push('');
    summaryLines.push(`Name: ${name || '-'}`);
    summaryLines.push(`Phone: ${phone || '-'}`);
    summaryLines.push(`Address: ${address || '-'}`);

    const message = summaryLines.join('\n');
    const waNumber = sanitizePhoneForWhatsApp(checkout.whatsappNumber || '201124622979');
    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

    return res.status(201).json({
      orderCode,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      total: pricing.total,
      currency,
      promoCode: appliedPromo,
      message,
      whatsappUrl,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
