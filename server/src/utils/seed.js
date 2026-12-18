import { env } from '../config/env.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Product } from '../models/Product.js';
import { Comparison } from '../models/Comparison.js';
import { PromoCode } from '../models/PromoCode.js';
import { AdminUser } from '../models/AdminUser.js';
import { hashPassword } from './security.js';
import {
  DEFAULT_SETTINGS,
  DEFAULT_PRODUCTS,
  DEFAULT_COMPARISONS,
  DEFAULT_PROMOS,
} from './defaultData.js';

export async function seedIfEmpty() {
  const settingsExists = await SiteSettings.exists({ key: 'default' });
  if (!settingsExists) {
    await SiteSettings.create(DEFAULT_SETTINGS);
    console.log('[seed] Created default site settings');
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
    console.log(`[seed] Created ${DEFAULT_PRODUCTS.length} default products`);
  }

  const compCount = await Comparison.countDocuments();
  if (compCount === 0) {
    await Comparison.insertMany(DEFAULT_COMPARISONS);
    console.log(`[seed] Created ${DEFAULT_COMPARISONS.length} default comparisons`);
  }

  const promoCount = await PromoCode.countDocuments();
  if (promoCount === 0) {
    await PromoCode.insertMany(DEFAULT_PROMOS);
    console.log(`[seed] Created ${DEFAULT_PROMOS.length} default promo code`);
  }

  const adminCount = await AdminUser.countDocuments();
  if (adminCount === 0) {
    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    await AdminUser.create({
      email: env.ADMIN_EMAIL,
      passwordHash,
      role: 'owner',
    });
    console.log(`[seed] Initialized admin account (${env.ADMIN_EMAIL})`);
  }
}

export async function resetCatalogDefaults() {
  await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: DEFAULT_SETTINGS },
    { upsert: true, new: true }
  );
  await Product.deleteMany({});
  await Product.insertMany(DEFAULT_PRODUCTS);
  await Comparison.deleteMany({});
  await Comparison.insertMany(DEFAULT_COMPARISONS);
  await PromoCode.deleteMany({});
  await PromoCode.insertMany(DEFAULT_PROMOS);
}
