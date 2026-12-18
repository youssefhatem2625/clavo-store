import crypto from 'crypto';
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Product } from '../models/Product.js';
import { Comparison } from '../models/Comparison.js';
import { PromoCode } from '../models/PromoCode.js';
import { Order } from '../models/Order.js';
import { AdminUser } from '../models/AdminUser.js';
import { Media } from '../models/Media.js';
import { adminGate } from '../middleware/adminGate.js';
import { requireAdmin, requireCsrfProtection } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import {
  verifyPassword,
  hashPassword,
  signAdminToken,
  getCookieOptions,
  detectImageMime,
  generateSlug,
  sanitizeUrl,
} from '../utils/security.js';
import {
  loginSchema,
  passwordChangeSchema,
  productSchema,
  comparisonSchema,
  promoSchema,
  settingsSchema,
  orderUpdateSchema,
} from '../utils/validation.js';
import { resetCatalogDefaults, DEFAULT_SETTINGS } from '../utils/seedHelpers.js';

const router = express.Router({ mergeParams: true });

// Every admin route requires the unguessable route secret + CSRF header on mutations
router.use(adminGate);
router.use(requireCsrfProtection);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2.5 * 1024 * 1024, files: 1 },
});

async function deleteMediaIfUnused(mediaId) {
  if (!mediaId || !mongoose.Types.ObjectId.isValid(mediaId)) return;
  const oid = new mongoose.Types.ObjectId(mediaId);
  const [inSettings, inProduct, inComp] = await Promise.all([
    SiteSettings.exists({ $or: [{ 'brand.logoMediaId': oid }, { 'hero.imageMediaId': oid }] }),
    Product.exists({ imageMediaId: oid }),
    Comparison.exists({ $or: [{ clavoImageMediaId: oid }, { origImageMediaId: oid }] }),
  ]);
  if (!inSettings && !inProduct && !inComp) {
    await Media.deleteOne({ _id: oid });
  }
}

function withResolvedMedia(obj, pairs) {
  const out = { ...obj };
  for (const [urlKey, idKey, outKey] of pairs) {
    out[outKey] = obj[idKey] ? `/api/media/${obj[idKey]}` : sanitizeUrl(obj[urlKey] || '');
  }
  return out;
}

// --- Auth ---
router.post('/auth/login', loginLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const admin = await AdminUser.findOne({ email: parsed.email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    const ok = await verifyPassword(parsed.password, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    res.cookie(env.SESSION_COOKIE_NAME, token, getCookieOptions());
    return res.json({
      ok: true,
      admin: { email: admin.email, role: admin.role, lastLoginAt: admin.lastLoginAt },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(env.SESSION_COOKIE_NAME, { ...getCookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

// Protect everything below this line with valid admin session cookie
router.use(requireAdmin);

router.get('/auth/me', (req, res) => {
  res.json({
    admin: {
      email: req.admin.email,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
});

router.put('/auth/password', async (req, res, next) => {
  try {
    const parsed = passwordChangeSchema.parse(req.body);
    const admin = await AdminUser.findById(req.admin._id);
    const ok = await verifyPassword(parsed.currentPassword, admin.passwordHash);
    if (!ok) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    admin.passwordHash = await hashPassword(parsed.newPassword);
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    // Rotate current browser cookie cleanly; all other devices are logged out
    const newToken = signAdminToken(admin);
    res.cookie(env.SESSION_COOKIE_NAME, newToken, getCookieOptions());
    return res.json({ ok: true, message: 'Password updated and other sessions revoked.' });
  } catch (err) {
    return next(err);
  }
});

// --- Overview ---
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalProducts,
      activeProducts,
      outOfStockProducts,
      totalComparisons,
      activePromos,
      orderStats,
      recentOrders,
      mediaStats,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ inStock: false }),
      Comparison.countDocuments(),
      PromoCode.countDocuments({ active: true }),
      Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: '$total' },
          },
        },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(6),
      Media.aggregate([
        { $group: { _id: null, count: { $sum: 1 }, totalBytes: { $sum: '$size' } } },
      ]),
    ]);

    const byStatus = { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };
    let revenueConfirmed = 0;
    let pipelineValue = 0;
    let totalOrders = 0;
    for (const row of orderStats) {
      byStatus[row._id] = row.count;
      totalOrders += row.count;
      if (['confirmed', 'shipped', 'delivered'].includes(row._id)) revenueConfirmed += row.amount;
      if (row._id === 'pending') pipelineValue += row.amount;
    }

    res.json({
      products: { total: totalProducts, active: activeProducts, outOfStock: outOfStockProducts },
      comparisons: totalComparisons,
      activePromos,
      orders: {
        total: totalOrders,
        byStatus,
        revenueConfirmed,
        pipelineValue,
      },
      media: mediaStats[0] || { count: 0, totalBytes: 0 },
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
});

// --- Media Upload ---
router.post('/media', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Please select an image file.' });
    }
    const detectedMime = detectImageMime(req.file.buffer);
    if (!detectedMime) {
      return res.status(400).json({
        error: 'Unsupported or invalid image file. Use JPEG, PNG, WebP, or GIF.',
      });
    }
    const etag = `"${crypto.createHash('sha1').update(req.file.buffer).digest('hex')}"`;
    const purpose = String(req.body?.purpose || 'general').slice(0, 40);
    const media = await Media.create({
      data: req.file.buffer,
      contentType: detectedMime,
      originalName: String(req.file.originalname || 'upload').slice(0, 120),
      size: req.file.size,
      etag,
      purpose,
    });
    return res.status(201).json({
      id: String(media._id),
      url: `/api/media/${media._id}`,
      contentType: media.contentType,
      size: media.size,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/media/:id', async (req, res, next) => {
  try {
    await deleteMediaIfUnused(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --- Site Settings ---
router.get('/settings', async (_req, res, next) => {
  try {
    let doc = await SiteSettings.findOne({ key: 'default' });
    if (!doc) doc = await SiteSettings.create(DEFAULT_SETTINGS);
    const raw = doc.toObject();
    raw.brand.logoPreview = raw.brand.logoMediaId
      ? `/api/media/${raw.brand.logoMediaId}`
      : sanitizeUrl(raw.brand.logoUrl || '');
    raw.hero.imagePreview = raw.hero.imageMediaId
      ? `/api/media/${raw.hero.imageMediaId}`
      : sanitizeUrl(raw.hero.imageUrl || '');
    res.json({ settings: raw });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const parsed = settingsSchema.parse(req.body);
    let doc = await SiteSettings.findOne({ key: 'default' });
    if (!doc) doc = await SiteSettings.create(DEFAULT_SETTINGS);

    const oldLogoMediaId = doc.brand?.logoMediaId;
    const oldHeroMediaId = doc.hero?.imageMediaId;

    const sanitizeSection = (section, data) => {
      if (!data) return;
      if (section === 'brand') {
        data.logoUrl = sanitizeUrl(data.logoUrl);
        data.logoMediaId = data.logoMediaId || null;
      }
      if (section === 'hero') {
        data.primaryCtaHref = sanitizeUrl(data.primaryCtaHref, true) || '#same-scent';
        data.imageUrl = sanitizeUrl(data.imageUrl);
        data.imageMediaId = data.imageMediaId || null;
      }
      if (section === 'footer') {
        data.instagramUrl = sanitizeUrl(data.instagramUrl);
        data.tiktokUrl = sanitizeUrl(data.tiktokUrl);
        data.facebookUrl = sanitizeUrl(data.facebookUrl);
      }
      const current = doc.get(section);
      const base = current && typeof current.toObject === 'function' ? current.toObject() : (current || {});
      doc.set(section, { ...base, ...data });
    };

    for (const key of Object.keys(parsed)) {
      sanitizeSection(key, parsed[key]);
    }

    await doc.save();

    if (oldLogoMediaId && String(oldLogoMediaId) !== String(doc.brand?.logoMediaId || '')) {
      await deleteMediaIfUnused(oldLogoMediaId);
    }
    if (oldHeroMediaId && String(oldHeroMediaId) !== String(doc.hero?.imageMediaId || '')) {
      await deleteMediaIfUnused(oldHeroMediaId);
    }

    const raw = doc.toObject();
    raw.brand.logoPreview = raw.brand.logoMediaId
      ? `/api/media/${raw.brand.logoMediaId}`
      : sanitizeUrl(raw.brand.logoUrl || '');
    raw.hero.imagePreview = raw.hero.imageMediaId
      ? `/api/media/${raw.hero.imageMediaId}`
      : sanitizeUrl(raw.hero.imageUrl || '');
    return res.json({ ok: true, settings: raw });
  } catch (err) {
    return next(err);
  }
});

// --- Products ---
router.get('/products', async (_req, res, next) => {
  try {
    const items = await Product.find().sort({ sortOrder: 1, createdAt: 1 });
    res.json({
      products: items.map((doc) =>
        withResolvedMedia(doc.toObject(), [['imageUrl', 'imageMediaId', 'imagePreview']])
      ),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const parsed = productSchema.parse(req.body);
    let slug = generateSlug(parsed.slug || parsed.name);
    if (await Product.exists({ slug })) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }
    const maxOrderDoc = await Product.findOne().sort({ sortOrder: -1 }).select('sortOrder');
    const sortOrder = parsed.sortOrder || (maxOrderDoc?.sortOrder || 0) + 1;

    const created = await Product.create({
      ...parsed,
      slug,
      imageUrl: sanitizeUrl(parsed.imageUrl),
      imageMediaId: parsed.imageMediaId || null,
      sortOrder,
    });
    return res.status(201).json({
      product: withResolvedMedia(created.toObject(), [['imageUrl', 'imageMediaId', 'imagePreview']]),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/products/reorder', async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const ops = ids
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id, idx) => ({
        updateOne: { filter: { _id: id }, update: { $set: { sortOrder: idx + 1 } } },
      }));
    if (ops.length) await Product.bulkWrite(ops);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found.' });

    const parsed = productSchema.parse(req.body);
    const oldMediaId = existing.imageMediaId;
    const nextSlug = parsed.slug ? generateSlug(parsed.slug) : existing.slug;
    if (nextSlug !== existing.slug) {
      const taken = await Product.exists({ slug: nextSlug, _id: { $ne: existing._id } });
      if (taken) return res.status(409).json({ error: 'That product slug is already in use.' });
    }

    existing.set({
      ...parsed,
      slug: nextSlug,
      imageUrl: sanitizeUrl(parsed.imageUrl),
      imageMediaId: parsed.imageMediaId || null,
    });
    await existing.save();

    if (oldMediaId && String(oldMediaId) !== String(existing.imageMediaId || '')) {
      await deleteMediaIfUnused(oldMediaId);
    }

    return res.json({
      product: withResolvedMedia(existing.toObject(), [['imageUrl', 'imageMediaId', 'imagePreview']]),
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    await deleteMediaIfUnused(deleted.imageMediaId);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// --- Comparisons ---
router.get('/comparisons', async (_req, res, next) => {
  try {
    const items = await Comparison.find().sort({ group: 1, sortOrder: 1, createdAt: 1 });
    res.json({
      comparisons: items.map((doc) =>
        withResolvedMedia(doc.toObject(), [
          ['clavoImageUrl', 'clavoImageMediaId', 'clavoImagePreview'],
          ['origImageUrl', 'origImageMediaId', 'origImagePreview'],
        ])
      ),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/comparisons', async (req, res, next) => {
  try {
    const parsed = comparisonSchema.parse(req.body);
    let key = generateSlug(parsed.key || parsed.name);
    if (await Comparison.exists({ key })) {
      key = `${key}-${Date.now().toString(36).slice(-4)}`;
    }
    const maxDoc = await Comparison.findOne({ group: parsed.group }).sort({ sortOrder: -1 });
    const sortOrder = parsed.sortOrder || (maxDoc?.sortOrder || 0) + 1;

    const created = await Comparison.create({
      ...parsed,
      key,
      clavoImageUrl: sanitizeUrl(parsed.clavoImageUrl),
      clavoImageMediaId: parsed.clavoImageMediaId || null,
      origImageUrl: sanitizeUrl(parsed.origImageUrl),
      origImageMediaId: parsed.origImageMediaId || null,
      sortOrder,
    });
    return res.status(201).json({
      comparison: withResolvedMedia(created.toObject(), [
        ['clavoImageUrl', 'clavoImageMediaId', 'clavoImagePreview'],
        ['origImageUrl', 'origImageMediaId', 'origImagePreview'],
      ]),
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/comparisons/:id', async (req, res, next) => {
  try {
    const existing = await Comparison.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Comparison not found.' });

    const parsed = comparisonSchema.parse(req.body);
    const oldClavoMedia = existing.clavoImageMediaId;
    const oldOrigMedia = existing.origImageMediaId;
    const nextKey = parsed.key ? generateSlug(parsed.key) : existing.key;
    if (nextKey !== existing.key) {
      const taken = await Comparison.exists({ key: nextKey, _id: { $ne: existing._id } });
      if (taken) return res.status(409).json({ error: 'Comparison key already in use.' });
    }

    existing.set({
      ...parsed,
      key: nextKey,
      clavoImageUrl: sanitizeUrl(parsed.clavoImageUrl),
      clavoImageMediaId: parsed.clavoImageMediaId || null,
      origImageUrl: sanitizeUrl(parsed.origImageUrl),
      origImageMediaId: parsed.origImageMediaId || null,
    });
    await existing.save();

    if (oldClavoMedia && String(oldClavoMedia) !== String(existing.clavoImageMediaId || '')) {
      await deleteMediaIfUnused(oldClavoMedia);
    }
    if (oldOrigMedia && String(oldOrigMedia) !== String(existing.origImageMediaId || '')) {
      await deleteMediaIfUnused(oldOrigMedia);
    }

    return res.json({
      comparison: withResolvedMedia(existing.toObject(), [
        ['clavoImageUrl', 'clavoImageMediaId', 'clavoImagePreview'],
        ['origImageUrl', 'origImageMediaId', 'origImagePreview'],
      ]),
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/comparisons/:id', async (req, res, next) => {
  try {
    const deleted = await Comparison.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Comparison not found.' });
    await Promise.all([
      deleteMediaIfUnused(deleted.clavoImageMediaId),
      deleteMediaIfUnused(deleted.origImageMediaId),
    ]);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// --- Promos ---
router.get('/promos', async (_req, res, next) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    res.json({ promos });
  } catch (err) {
    next(err);
  }
});

router.post('/promos', async (req, res, next) => {
  try {
    const parsed = promoSchema.parse(req.body);
    if (parsed.discountType === 'percent' && parsed.value > 100) {
      return res.status(400).json({ error: 'Percentage discount cannot exceed 100%.' });
    }
    const created = await PromoCode.create({
      ...parsed,
      expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
    });
    return res.status(201).json({ promo: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/promos/:id', async (req, res, next) => {
  try {
    const parsed = promoSchema.parse(req.body);
    if (parsed.discountType === 'percent' && parsed.value > 100) {
      return res.status(400).json({ error: 'Percentage discount cannot exceed 100%.' });
    }
    const updated = await PromoCode.findByIdAndUpdate(
      req.params.id,
      { ...parsed, expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Promo code not found.' });
    return res.json({ promo: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/promos/:id', async (req, res, next) => {
  try {
    const deleted = await PromoCode.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Promo code not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// --- Orders ---
router.get('/orders', async (req, res, next) => {
  try {
    const filter = {};
    const status = String(req.query.status || '').trim();
    if (['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      filter.status = status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:id', async (req, res, next) => {
  try {
    const parsed = orderUpdateSchema.parse(req.body);
    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: parsed },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ order: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/orders/:id', async (req, res, next) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// --- Backup Export & Safe Reset ---
router.get('/export', async (_req, res, next) => {
  try {
    const [settings, products, comparisons, promos] = await Promise.all([
      SiteSettings.findOne({ key: 'default' }).lean(),
      Product.find().sort({ sortOrder: 1 }).lean(),
      Comparison.find().sort({ group: 1, sortOrder: 1 }).lean(),
      PromoCode.find().lean(),
    ]);
    res.set({
      'Content-Disposition': `attachment; filename="clavo-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    });
    res.json({ exportedAt: new Date().toISOString(), settings, products, comparisons, promos });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-defaults', async (req, res, next) => {
  try {
    if (req.body?.confirm !== 'RESET_CLAVO') {
      return res.status(400).json({ error: 'Confirmation phrase missing.' });
    }
    await resetCatalogDefaults();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
