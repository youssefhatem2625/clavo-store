import { z } from 'zod';

const safeColor = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, 'Invalid hex color');
const optionalText = (max = 500) => z.string().trim().max(max).optional().default('');

export const mediaIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .nullable()
  .optional();

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters.')
    .max(200),
});

export const productSchema = z.object({
  slug: z.string().trim().max(80).optional(),
  name: z.string().trim().min(2).max(120),
  description: optionalText(400),
  badge: optionalText(40),
  badgeTone: z
    .enum(['dark', 'burgundy', 'amber', 'sky', 'emerald', 'rose', 'gold'])
    .optional()
    .default('dark'),
  category: z.string().trim().min(1).max(50),
  gender: z.enum(['Men', 'Women', 'All']).optional().default('All'),
  rating: z.coerce.number().min(0).max(5).optional().default(4.9),
  reviewsCount: z.coerce.number().int().min(0).max(1000000).optional().default(0),
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(50),
        price: z.coerce.number().min(0).max(1000000),
      })
    )
    .min(1, 'At least one size is required.')
    .max(10),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).optional().default([]),
  variant: z
    .enum(['noir', 'burgundy', 'duo', 'bridal', 'gym', 'gym-duo'])
    .optional()
    .default('noir'),
  imageUrl: optionalText(500),
  imageMediaId: mediaIdSchema,
  active: z.boolean().optional().default(true),
  inStock: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(10000).optional().default(0),
});

export const comparisonSchema = z.object({
  key: z.string().trim().max(80).optional(),
  group: z.enum(['men', 'women']),
  name: z.string().trim().min(2).max(120),
  clavoName: z.string().trim().min(2).max(120),
  origPrice: z.coerce.number().min(0).max(1000000),
  clavoPrice: z.coerce.number().min(0).max(1000000),
  variant: z
    .enum(['noir', 'burgundy', 'duo', 'bridal', 'gym', 'gym-duo'])
    .optional()
    .default('noir'),
  linkedProductSlug: optionalText(80),
  clavoImageUrl: optionalText(500),
  clavoImageMediaId: mediaIdSchema,
  origImageUrl: optionalText(500),
  origImageMediaId: mediaIdSchema,
  active: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(10000).optional().default(0),
});

export const promoSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(32)
    .transform((v) => v.toUpperCase())
    .refine((v) => /^[A-Z0-9_-]+$/.test(v), 'Promo code must be letters, numbers, - or _.'),
  description: optionalText(160),
  discountType: z.enum(['percent', 'fixed']).default('percent'),
  value: z.coerce.number().min(0.01).max(1000000),
  scope: z.string().trim().min(1).max(50).optional().default('all'),
  minSubtotal: z.coerce.number().min(0).max(1000000).optional().default(0),
  maxDiscount: z.coerce.number().min(0).max(1000000).optional().default(0),
  active: z.boolean().optional().default(true),
  expiresAt: z.string().nullable().optional(),
});

export const settingsSchema = z.object({
  brand: z
    .object({
      name: z.string().trim().min(1).max(60),
      subtitle: optionalText(80),
      monogram: z.string().trim().min(1).max(3),
      pageTitle: z.string().trim().min(1).max(120),
      metaDescription: optionalText(300),
      logoUrl: optionalText(500),
      logoMediaId: mediaIdSchema,
    })
    .optional(),
  announcement: z
    .object({
      enabled: z.boolean(),
      text: optionalText(220),
      bgColor: safeColor,
      textColor: safeColor,
    })
    .optional(),
  theme: z
    .object({
      primary: safeColor,
      primaryDark: safeColor,
      olive: safeColor.optional(),
      dark: safeColor,
      cream: safeColor,
      sand: safeColor,
      gold: safeColor,
    })
    .optional(),
  header: z
    .object({
      searchPlaceholder: optionalText(120),
    })
    .optional(),
  hero: z
    .object({
      badge: optionalText(60),
      title: z.string().trim().min(1).max(160),
      subtitle: optionalText(350),
      useLivePricingSummary: z.boolean(),
      primaryCtaText: optionalText(60),
      primaryCtaHref: optionalText(250),
      secondaryCtaText: optionalText(60),
      secondaryCtaMessage: optionalText(300),
      imageUrl: optionalText(500),
      imageMediaId: mediaIdSchema,
    })
    .optional(),
  catalog: z
    .object({
      title: z.string().trim().min(1).max(100),
      subtitle: optionalText(200),
      showDeliveryBadge: z.boolean(),
      deliveryPrimaryText: optionalText(40),
      deliverySecondaryText: optionalText(40),
      emptyMessage: optionalText(200),
      categories: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(40),
            label: z.string().trim().min(1).max(40),
          })
        )
        .min(1)
        .max(20),
    })
    .optional(),
  comparison: z
    .object({
      enabled: z.boolean(),
      eyebrow: optionalText(60),
      title: z.string().trim().min(1).max(120),
      subtitle: optionalText(250),
      menLabel: z.string().trim().min(1).max(30),
      womenLabel: z.string().trim().min(1).max(30),
    })
    .optional(),
  checkout: z
    .object({
      currency: z.string().trim().min(1).max(10),
      whatsappNumber: z
        .string()
        .trim()
        .min(8)
        .max(20)
        .transform((v) => v.replace(/[^\d]/g, '')),
      editions: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(40),
            label: z.string().trim().min(1).max(80),
            extraPrice: z.coerce.number().min(0).max(100000).default(0),
          })
        )
        .min(1)
        .max(10),
      requireName: z.boolean(),
      requirePhone: z.boolean(),
      requireAddress: z.boolean(),
      promoPlaceholder: optionalText(80),
      promoHint: optionalText(140),
      showCopyOrder: z.boolean(),
    })
    .optional(),
  footer: z
    .object({
      title: z.string().trim().min(1).max(80),
      tagline: optionalText(160),
      whatsappLabel: optionalText(40),
      instagramUrl: optionalText(300),
      tiktokUrl: optionalText(300),
      facebookUrl: optionalText(300),
      copyright: optionalText(160),
    })
    .optional(),
});

const orderItemInputSchema = z.object({
  productId: z.string().trim().max(40).optional(),
  slug: z.string().trim().max(80).optional(),
  size: z.string().trim().max(60).optional(),
  edition: z.string().trim().max(80).optional(),
  note: z.string().trim().max(140).optional().default(''),
  qty: z.coerce.number().int().min(1).max(99),
});

export const promoValidateSchema = z.object({
  code: z.string().trim().min(1).max(32),
  items: z.array(orderItemInputSchema).min(1).max(50),
});

export const orderCreateSchema = z.object({
  items: z.array(orderItemInputSchema).min(1).max(50),
  promoCode: z.string().trim().max(32).optional().default(''),
  customer: z.object({
    name: z.string().trim().max(100).optional().default(''),
    phone: z.string().trim().max(30).optional().default(''),
    address: z.string().trim().max(260).optional().default(''),
  }),
  channel: z.enum(['whatsapp', 'copy']).optional().default('whatsapp'),
});

export const orderUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).optional(),
  adminNote: z.string().trim().max(400).optional(),
});
