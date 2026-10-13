import { Client } from 'pg';
import dotenv from 'dotenv';
import {
  INITIAL_USERS,
  INITIAL_PROFILES,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_PAYMENTS,
  INITIAL_CONTENT_IDEAS,
  INITIAL_AUDIT_LOGS,
  INITIAL_USAGE_EVENTS
} from '../data/seedData.ts';

dotenv.config();

export function getValidPostgresConnectionString(): string {
  const envUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;
  if (envUrl && (envUrl.startsWith('postgresql://') || envUrl.startsWith('postgres://'))) {
    return envUrl;
  }
  return '';
}

const connectionString = getValidPostgresConnectionString();

export async function runSupabaseMigration() {
  console.log('[Supabase Migration] Connecting to Supabase PostgreSQL...');
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('[Supabase Migration] Connected successfully to Supabase!');

    // 1. Create Tables
    const schemaSql = `
      -- Users Table
      CREATE TABLE IF NOT EXISTS public.users (
        id VARCHAR(128) PRIMARY KEY,
        uid VARCHAR(128),
        email VARCHAR(255) NOT NULL,
        display_name VARCHAR(255),
        name VARCHAR(255),
        phone VARCHAR(100),
        role VARCHAR(50) DEFAULT 'merchant' NOT NULL,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        plan_id VARCHAR(100) DEFAULT 'free_trial',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Business Profiles Table
      CREATE TABLE IF NOT EXISTS public.business_profiles (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        business_name VARCHAR(255) NOT NULL,
        sector_id VARCHAR(100) NOT NULL,
        phone VARCHAR(100),
        wave_phone VARCHAR(100),
        location VARCHAR(255),
        target_audience TEXT,
        selling_style TEXT,
        bio TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Products Table
      CREATE TABLE IF NOT EXISTS public.products (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price_xof INTEGER NOT NULL,
        promo_price_xof INTEGER,
        category VARCHAR(100),
        stock INTEGER DEFAULT 1,
        image_url TEXT,
        wolof_snippet TEXT,
        status_whatsapp TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Subscriptions Table
      CREATE TABLE IF NOT EXISTS public.subscriptions (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        plan_id VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        valid_until TIMESTAMPTZ,
        amount_xof INTEGER NOT NULL,
        auto_renew BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Payments Table
      CREATE TABLE IF NOT EXISTS public.payments (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        reference VARCHAR(255) NOT NULL,
        amount_xof INTEGER NOT NULL,
        provider VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL,
        plan_id VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Content Ideas Table
      CREATE TABLE IF NOT EXISTS public.content_ideas (
        id VARCHAR(128) PRIMARY KEY,
        sector_id VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        objective TEXT,
        body TEXT NOT NULL,
        call_to_action TEXT,
        visual_suggestion TEXT,
        detailed_visual_prompt TEXT,
        visual_tag VARCHAR(100),
        visual_gradient VARCHAR(100),
        language VARCHAR(50),
        wolof_snippet TEXT,
        suggested_day VARCHAR(50),
        suggested_time VARCHAR(100),
        hashtags TEXT[],
        status VARCHAR(50) DEFAULT 'ACTIVE',
        raw_data JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Content Assignments
      CREATE TABLE IF NOT EXISTS public.content_assignments (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        idea_id VARCHAR(128) NOT NULL,
        day_of_week INTEGER,
        custom_text TEXT,
        custom_wolof TEXT,
        status VARCHAR(50) DEFAULT 'assigned',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Audit Logs
      CREATE TABLE IF NOT EXISTS public.audit_logs (
        id VARCHAR(128) PRIMARY KEY,
        action VARCHAR(255) NOT NULL,
        details TEXT NOT NULL,
        user_email VARCHAR(255),
        target_id VARCHAR(128),
        ip_address VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Usage Events
      CREATE TABLE IF NOT EXISTS public.usage_events (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        feature VARCHAR(100) NOT NULL,
        metadata JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Notifications
      CREATE TABLE IF NOT EXISTS public.notifications (
        id VARCHAR(128) PRIMARY KEY,
        user_id VARCHAR(128) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'info',
        read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Activation automatique du Row Level Security (RLS) sur toutes les tables
      ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.content_ideas ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.content_assignments ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
    `;

    console.log('[Supabase Migration] Executing table creation script...');
    await client.query(schemaSql);
    console.log('[Supabase Migration] Tables created or verified.');

    // 2. Check users count
    const userCountRes = await client.query('SELECT COUNT(*) FROM public.users;');
    const userCount = parseInt(userCountRes.rows[0].count, 10);

    if (userCount === 0) {
      console.log('[Supabase Migration] Seeding initial users...');
      for (const u of INITIAL_USERS) {
        await client.query(
          `INSERT INTO public.users (id, uid, email, display_name, name, phone, role, status, plan_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING;`,
          [u.id, u.id, u.email, u.name, u.name, u.phone, u.role, u.status, (u as any).planId || 'free_trial', u.createdAt]
        );
      }

      console.log('[Supabase Migration] Seeding initial business profiles...');
      for (const p of INITIAL_PROFILES) {
        await client.query(
          `INSERT INTO public.business_profiles (id, user_id, business_name, sector_id, phone, wave_phone, location, target_audience, selling_style, bio)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING;`,
          [p.id, p.userId, p.businessName, p.sectorId, (p as any).phone || p.whatsappNumber, (p as any).wavePhone || p.whatsappNumber, (p as any).location || p.locationId, p.targetAudience, (p as any).sellingStyle || p.tone, (p as any).bio || p.description]
        );
      }

      console.log('[Supabase Migration] Seeding initial subscriptions...');
      for (const s of INITIAL_SUBSCRIPTIONS) {
        await client.query(
          `INSERT INTO public.subscriptions (id, user_id, plan_id, status, valid_until, amount_xof, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING;`,
          [s.id, s.userId, s.planId, s.status, (s as any).validUntil || s.endAt ? new Date((s as any).validUntil || s.endAt) : null, (s as any).amountXof || 0, s.startAt || new Date().toISOString()]
        );
      }

      console.log('[Supabase Migration] Seeding initial payments...');
      for (const py of INITIAL_PAYMENTS) {
        await client.query(
          `INSERT INTO public.payments (id, user_id, reference, amount_xof, provider, status, plan_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING;`,
          [py.id, py.userId, py.reference, py.amountXof, py.provider, py.status, py.planId, py.createdAt]
        );
      }

      console.log('[Supabase Migration] Seeding initial content ideas...');
      for (const ci of INITIAL_CONTENT_IDEAS) {
        await client.query(
          `INSERT INTO public.content_ideas (
            id, sector_id, title, objective, body, call_to_action, 
            visual_suggestion, detailed_visual_prompt, visual_tag, visual_gradient, 
            language, wolof_snippet, suggested_day, suggested_time, hashtags, status, raw_data, created_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW())
           ON CONFLICT (id) DO NOTHING;`,
          [
            ci.id,
            ci.sectorId || 'sec_general',
            ci.title,
            ci.objective || '',
            ci.body || '',
            ci.callToAction || '',
            ci.visualSuggestion || '',
            ci.detailedVisualPrompt || '',
            ci.visualTag || '',
            ci.visualGradient || '',
            ci.language || 'francais',
            ci.wolofSnippet || '',
            ci.suggestedDay || '',
            ci.suggestedTime || '',
            ci.hashtags || [],
            ci.status || 'ACTIVE',
            JSON.stringify(ci)
          ]
        );
      }

      console.log('[Supabase Migration] Seeding initial audit logs...');
      for (const al of INITIAL_AUDIT_LOGS) {
        await client.query(
          `INSERT INTO public.audit_logs (id, action, details, user_email, ip_address, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING;`,
          [al.id, al.action, al.details, (al as any).userEmail || al.actorEmail || null, (al as any).ipAddress || null, al.createdAt]
        );
      }

      console.log('[Supabase Migration] Initial seed completed successfully!');
    } else {
      console.log(`[Supabase Migration] Database already contains ${userCount} users. Skipping seed.`);
    }

    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    console.log('[Supabase Migration] Active tables in Supabase:', tablesRes.rows.map(r => r.table_name));

    return { success: true, tables: tablesRes.rows.map(r => r.table_name) };
  } catch (error: any) {
    console.error('[Supabase Migration] Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

// Auto-run if executed directly
if (process.argv[1]?.endsWith('migrate-supabase.ts')) {
  runSupabaseMigration()
    .then(res => {
      console.log('Migration finished successfully:', res);
      process.exit(0);
    })
    .catch(err => {
      console.error('Migration error:', err);
      process.exit(1);
    });
}
