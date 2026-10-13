import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table (maps Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').default('merchant').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Merchant Business Profile
export const businessProfiles = pgTable('business_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // maps to user uid
  businessName: text('business_name').notNull(),
  sectorId: text('sector_id').notNull(),
  phone: text('phone'),
  wavePhone: text('wave_phone'),
  location: text('location'),
  targetAudience: text('target_audience'),
  sellingStyle: text('selling_style'),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Products & Offers
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  priceXof: integer('price_xof').notNull(),
  promoPriceXof: integer('promo_price_xof'),
  category: text('category'),
  stock: integer('stock').default(1),
  imageUrl: text('image_url'),
  wolofSnippet: text('wolof_snippet'),
  statusWhatsApp: text('status_whatsapp'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Content Ideas (Weekly editorial calendar)
export const contentIdeas = pgTable('content_ideas', {
  id: text('id').primaryKey(),
  sectorId: text('sector_id').notNull(),
  title: text('title').notNull(),
  hook3s: text('hook_3s').notNull(),
  postText: text('post_text').notNull(),
  wolofText: text('wolof_text'),
  dayOfWeek: integer('day_of_week').notNull(),
  contentType: text('content_type').notNull(),
  objective: text('objective').notNull(),
  callToAction: text('call_to_action').notNull(),
  hashtags: text('hashtags').notNull(),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// User Subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  planId: text('plan_id').notNull(),
  status: text('status').notNull(),
  validUntil: timestamp('valid_until'),
  amountXof: integer('amount_xof').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Payments (Wave & Cash)
export const payments = pgTable('payments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  reference: text('reference').notNull(),
  amountXof: integer('amount_xof').notNull(),
  provider: text('provider').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Closing Sessions (WhatsApp closing assistant)
export const closingSessions = pgTable('closing_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  leadName: text('lead_name'),
  leadPhone: text('lead_phone'),
  currentStep: text('current_step').notNull(),
  productPrice: text('product_price'),
  notes: text('notes'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  profiles: many(businessProfiles),
  products: many(products),
  subscriptions: many(subscriptions),
  payments: many(payments),
}));

export const businessProfilesRelations = relations(businessProfiles, ({ one }) => ({
  user: one(users, {
    fields: [businessProfiles.userId],
    references: [users.uid],
  }),
}));
