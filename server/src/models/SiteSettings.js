import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const editionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    extraPrice: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true, immutable: true },
    brand: {
      name: { type: String, default: 'CLAVO' },
      subtitle: { type: String, default: 'Eau de Parfum' },
      monogram: { type: String, default: 'C' },
      pageTitle: { type: String, default: 'CLAVO Eau de Parfum — Official Store' },
      metaDescription: {
        type: String,
        default: 'Signature luxury-inspired Eau de Parfum crafted without the retail markup. Order directly via WhatsApp across Egypt.',
      },
      logoUrl: { type: String, default: '' },
      logoMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    },
    announcement: {
      enabled: { type: Boolean, default: true },
      text: { type: String, default: 'COMPLIMENTARY GIFT CARD WITH EVERY ORDER • EXPRESS DELIVERY ACROSS EGYPT' },
      bgColor: { type: String, default: '#4F1219' },
      textColor: { type: String, default: '#F5ECE0' },
    },
    theme: {
      primary: { type: String, default: '#4F1219' },
      primaryDark: { type: String, default: '#2A080C' },
      olive: { type: String, default: '#3D4024' },
      dark: { type: String, default: '#231A14' },
      cream: { type: String, default: '#F3E7D8' },
      sand: { type: String, default: '#E5D3BD' },
      gold: { type: String, default: '#A68652' },
    },
    header: {
      searchPlaceholder: { type: String, default: 'Search perfumes, duo, bridal...' },
    },
    hero: {
      badge: { type: String, default: 'Signature Collection' },
      title: { type: String, default: 'A signature scent without the retail markup.' },
      subtitle: {
        type: String,
        default: '50 ml: EGP 500 • 100 ml: EGP 750 • Duo Offer: EGP 850 • Bridal Set: EGP 1,200 • Gym Splash: EGP 300',
      },
      useLivePricingSummary: { type: Boolean, default: true },
      primaryCtaText: { type: String, default: 'Same Scent, Less Budget' },
      primaryCtaHref: { type: String, default: '#same-scent' },
      secondaryCtaText: { type: String, default: 'WhatsApp Order' },
      secondaryCtaMessage: { type: String, default: 'Hello CLAVO, I would like to order a perfume.' },
      imageUrl: { type: String, default: '' },
      imageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    },
    catalog: {
      title: { type: String, default: 'Recommended for you' },
      subtitle: { type: String, default: 'Tap any card to choose size, packaging & gift note' },
      showDeliveryBadge: { type: Boolean, default: true },
      deliveryPrimaryText: { type: String, default: 'CLAVO Express' },
      deliverySecondaryText: { type: String, default: 'Fast Egypt Delivery' },
      emptyMessage: { type: String, default: 'No fragrances matched your search. Try another keyword or category.' },
      categories: { type: [categorySchema], default: [] },
    },
    comparison: {
      enabled: { type: Boolean, default: true },
      eyebrow: { type: String, default: 'Smart Luxury' },
      title: { type: String, default: 'Same Scent, Less Budget' },
      subtitle: { type: String, default: 'Top men’s & women’s inspired bestsellers compared side-by-side with retail.' },
      menLabel: { type: String, default: 'Men' },
      womenLabel: { type: String, default: 'Women' },
    },
    checkout: {
      currency: { type: String, default: 'EGP' },
      whatsappNumber: { type: String, default: '201124622979' },
      editions: { type: [editionSchema], default: [] },
      requireName: { type: Boolean, default: true },
      requirePhone: { type: Boolean, default: true },
      requireAddress: { type: Boolean, default: true },
      promoPlaceholder: { type: String, default: 'Enter promo code' },
      promoHint: { type: String, default: 'Have a discount code? Apply it before confirming.' },
      showCopyOrder: { type: Boolean, default: true },
    },
    footer: {
      title: { type: String, default: 'CLAVO EAU DE PARFUM' },
      tagline: { type: String, default: 'Cairo, Egypt' },
      whatsappLabel: { type: String, default: '+20 112 462 2979' },
      instagramUrl: { type: String, default: '' },
      tiktokUrl: { type: String, default: '' },
      facebookUrl: { type: String, default: '' },
      copyright: { type: String, default: 'CLAVO Eau de Parfum. All rights reserved.' },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
