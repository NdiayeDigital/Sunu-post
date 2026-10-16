import { Pool } from 'pg';
import dotenv from 'dotenv';
import type { User, BusinessProfile, Subscription, Payment, AuditLog } from '../types.ts';

dotenv.config();

export function getValidPostgresConnectionString(): string {
  const envUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;
  if (envUrl && (envUrl.startsWith('postgresql://') || envUrl.startsWith('postgres://'))) {
    return envUrl;
  }
  return '';
}

const connectionString = getValidPostgresConnectionString();

let pool: Pool | null = null;

export function getSupabasePool(): Pool | null {
  const conn = getValidPostgresConnectionString();
  if (!conn) {
    return null;
  }
  if (!pool) {
    pool = new Pool({
      connectionString: conn,
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 10000,
    });
    pool.on('error', (err) => {
      console.warn('[Supabase Pool] Idle client error:', err.message);
    });
  }
  return pool;
}

/**
 * Exécute ALTER TABLE ... ENABLE ROW LEVEL SECURITY sur l'ensemble des tables Supabase
 */
export async function enableAllSupabaseRowLevelSecurity(): Promise<{ success: boolean; tables: string[]; error?: string }> {
  const p = getSupabasePool();
  if (!p) {
    return { success: false, tables: [], error: 'DATABASE_URL non configuré' };
  }
  try {
    const client = await p.connect();
    try {
      const tables = [
        'users',
        'business_profiles',
        'products',
        'subscriptions',
        'payments',
        'content_ideas',
        'content_assignments',
        'audit_logs',
        'usage_events',
        'notifications'
      ];
      for (const tbl of tables) {
        await client.query(`ALTER TABLE IF EXISTS public.${tbl} ENABLE ROW LEVEL SECURITY;`);
      }
      console.log('[Supabase RLS] ALTER TABLE ... ENABLE ROW LEVEL SECURITY exécuté avec succès sur toutes les tables Supabase.');
      return { success: true, tables };
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('[Supabase RLS] Erreur lors de l’activation de RLS:', err?.message || err);
    return { success: false, tables: [], error: err?.message || 'Erreur RLS' };
  }
}

export interface SupabaseHealth {
  connected: boolean;
  url: string;
  projectRef: string;
  latencyMs: number;
  tables: string[];
  counts: {
    users: number;
    profiles: number;
    subscriptions: number;
    payments: number;
    contentIdeas: number;
    auditLogs: number;
  };
  lastChecked: string;
  error?: string;
}

export async function checkSupabaseHealth(): Promise<SupabaseHealth> {
  const start = Date.now();
  try {
    const p = getSupabasePool();
    if (!p) {
      return {
        connected: false,
        url: 'Local In-Memory / db_store.json',
        projectRef: 'local-store',
        latencyMs: 0,
        tables: [],
        counts: { users: 0, profiles: 0, subscriptions: 0, payments: 0, contentIdeas: 0, auditLogs: 0 },
        lastChecked: new Date().toISOString(),
        error: 'DATABASE_URL non configuré (Mode stockage local actif)'
      };
    }
    const client = await p.connect();
    try {
      const countsRes = await client.query(`
        SELECT 
          (SELECT COUNT(*) FROM public.users) as users,
          (SELECT COUNT(*) FROM public.business_profiles) as profiles,
          (SELECT COUNT(*) FROM public.subscriptions) as subscriptions,
          (SELECT COUNT(*) FROM public.payments) as payments,
          (SELECT COUNT(*) FROM public.content_ideas) as ideas,
          (SELECT COUNT(*) FROM public.audit_logs) as logs;
      `);

      const tablesRes = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
      `);

      const latencyMs = Date.now() - start;
      const row = countsRes.rows[0];

      return {
        connected: true,
        url: 'PostgreSQL Database',
        projectRef: 'postgres',
        latencyMs,
        tables: tablesRes.rows.map((r: any) => r.table_name),
        counts: {
          users: parseInt(row.users || '0', 10),
          profiles: parseInt(row.profiles || '0', 10),
          subscriptions: parseInt(row.subscriptions || '0', 10),
          payments: parseInt(row.payments || '0', 10),
          contentIdeas: parseInt(row.ideas || '0', 10),
          auditLogs: parseInt(row.logs || '0', 10),
        },
        lastChecked: new Date().toISOString()
      };
    } finally {
      client.release();
    }
  } catch (err: any) {
    return {
      connected: false,
      url: 'PostgreSQL Database',
      projectRef: 'postgres',
      latencyMs: Date.now() - start,
      tables: [],
      counts: { users: 0, profiles: 0, subscriptions: 0, payments: 0, contentIdeas: 0, auditLogs: 0 },
      lastChecked: new Date().toISOString(),
      error: err.message
    };
  }
}

export async function savePaymentToSupabase(payment: Payment) {
  try {
    const p = getSupabasePool();
    if (!p) return;
    await p.query(`
      INSERT INTO public.payments (id, user_id, reference, amount_xof, provider, status, plan_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        reference = EXCLUDED.reference,
        amount_xof = EXCLUDED.amount_xof,
        provider = EXCLUDED.provider,
        updated_at = NOW();
    `, [
      payment.id,
      payment.userId,
      payment.reference,
      payment.amountXof,
      payment.provider,
      payment.status,
      payment.planId || null,
      payment.createdAt || new Date().toISOString()
    ]);
    console.log(`[Supabase] Payment ${payment.id} (${payment.reference}) synced successfully`);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync payment:', err.message);
  }
}

export async function saveSubscriptionToSupabase(subscription: Subscription) {
  try {
    const p = getSupabasePool();
    if (!p) return;
    await p.query(`
      INSERT INTO public.subscriptions (id, user_id, plan_id, status, valid_until, amount_xof, auto_renew, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        plan_id = EXCLUDED.plan_id,
        valid_until = EXCLUDED.valid_until,
        amount_xof = EXCLUDED.amount_xof,
        auto_renew = EXCLUDED.auto_renew;
    `, [
      subscription.id,
      subscription.userId,
      subscription.planId,
      subscription.status,
      (subscription as any).validUntil || subscription.endAt ? new Date((subscription as any).validUntil || subscription.endAt) : null,
      (subscription as any).amountXof || 0,
      subscription.autoRenew || false,
      subscription.startAt || new Date().toISOString()
    ]);
    console.log(`[Supabase] Subscription ${subscription.id} synced successfully`);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync subscription:', err.message);
  }
}

export async function saveUserToSupabase(user: User) {
  try {
    const p = getSupabasePool();
    if (!p) return;
    await p.query(`
      INSERT INTO public.users (id, uid, email, display_name, name, phone, role, status, plan_id, password_hash, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        display_name = EXCLUDED.display_name,
        name = EXCLUDED.name,
        phone = EXCLUDED.phone,
        role = EXCLUDED.role,
        status = EXCLUDED.status,
        plan_id = EXCLUDED.plan_id,
        password_hash = COALESCE(EXCLUDED.password_hash, public.users.password_hash),
        updated_at = NOW();
    `, [
      user.id,
      user.id,
      user.email,
      user.name,
      user.name,
      user.phone || null,
      user.role,
      user.status,
      (user as any).planId || 'free_trial',
      user.password || null,
      user.createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync user:', err.message);
  }
}

export async function saveBusinessProfileToSupabase(profile: BusinessProfile) {
  try {
    const p = getSupabasePool();
    if (!p) return;
    await p.query(`
      INSERT INTO public.business_profiles (id, user_id, business_name, sector_id, phone, wave_phone, location, target_audience, selling_style, bio, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (id) DO UPDATE SET
        business_name = EXCLUDED.business_name,
        sector_id = EXCLUDED.sector_id,
        phone = EXCLUDED.phone,
        wave_phone = EXCLUDED.wave_phone,
        location = EXCLUDED.location,
        target_audience = EXCLUDED.target_audience,
        selling_style = EXCLUDED.selling_style,
        bio = EXCLUDED.bio,
        updated_at = NOW();
    `, [
      profile.id,
      profile.userId,
      profile.businessName,
      profile.sectorId,
      (profile as any).phone || profile.whatsappNumber || null,
      (profile as any).wavePhone || profile.whatsappNumber || null,
      (profile as any).location || profile.locationId || null,
      profile.targetAudience || null,
      (profile as any).sellingStyle || profile.tone || null,
      (profile as any).bio || profile.description || null,
      (profile as any).createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync profile:', err.message);
  }
}

export async function saveAuditLogToSupabase(log: AuditLog) {
  try {
    const p = getSupabasePool();
    if (!p) return;
    await p.query(`
      INSERT INTO public.audit_logs (id, action, details, user_email, ip_address, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO NOTHING;
    `, [
      log.id,
      log.action,
      log.details,
      (log as any).userEmail || log.actorEmail || null,
      (log as any).ipAddress || null,
      log.createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync audit log:', err.message);
  }
}

export async function ensureTablesExist(p: Pool): Promise<void> {
  try {
    await p.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id VARCHAR(120) PRIMARY KEY,
        uid VARCHAR(120),
        email VARCHAR(255),
        display_name VARCHAR(255),
        name VARCHAR(255),
        phone VARCHAR(100),
        role VARCHAR(50) DEFAULT 'ENTREPRENEUR',
        status VARCHAR(50) DEFAULT 'ACTIVE',
        plan_id VARCHAR(100) DEFAULT 'free_trial',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.business_profiles (
        id VARCHAR(120) PRIMARY KEY,
        user_id VARCHAR(120),
        business_name VARCHAR(255),
        sector_id VARCHAR(100),
        phone VARCHAR(100),
        wave_phone VARCHAR(100),
        location VARCHAR(100),
        target_audience TEXT,
        selling_style VARCHAR(100),
        bio TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.subscriptions (
        id VARCHAR(120) PRIMARY KEY,
        user_id VARCHAR(120),
        plan_id VARCHAR(100),
        status VARCHAR(50) DEFAULT 'ACTIVE',
        valid_until TIMESTAMPTZ,
        amount_xof NUMERIC DEFAULT 0,
        auto_renew BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.payments (
        id VARCHAR(120) PRIMARY KEY,
        user_id VARCHAR(120),
        reference VARCHAR(120) UNIQUE,
        amount_xof NUMERIC DEFAULT 0,
        provider VARCHAR(50) DEFAULT 'SASPAY',
        status VARCHAR(50) DEFAULT 'PENDING_CONFIRMATION',
        plan_id VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.audit_logs (
        id VARCHAR(120) PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        details TEXT,
        user_email VARCHAR(255),
        ip_address VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.content_ideas (
        id VARCHAR(120) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        objective TEXT,
        body TEXT,
        call_to_action TEXT,
        visual_suggestion TEXT,
        language VARCHAR(50) DEFAULT 'mixte',
        suggested_day VARCHAR(50),
        sector_id VARCHAR(100),
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.content_assignments (
        id VARCHAR(120) PRIMARY KEY,
        content_idea_id VARCHAR(120),
        user_id VARCHAR(120),
        week_start VARCHAR(64),
        delivery_status VARCHAR(50) DEFAULT 'PENDING',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.notifications (
        id VARCHAR(120) PRIMARY KEY,
        user_id VARCHAR(120),
        title VARCHAR(255),
        message TEXT,
        channel VARCHAR(50) DEFAULT 'WHATSAPP',
        type VARCHAR(50) DEFAULT 'REMINDER',
        status VARCHAR(50) DEFAULT 'SENT',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
    `);
    console.log('[Supabase] Schéma PostgreSQL complet initialisé avec succès.');
  } catch (err: any) {
    console.warn('[Supabase] Initialisation schéma:', err.message);
  }
}

export async function saveContentIdeaToSupabase(idea: any): Promise<void> {
  try {
    const p = getSupabasePool();
    if (!p || !idea || !idea.id) return;
    await p.query(`
      INSERT INTO public.content_ideas (id, title, objective, body, call_to_action, visual_suggestion, language, suggested_day, sector_id, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        objective = EXCLUDED.objective,
        body = EXCLUDED.body,
        call_to_action = EXCLUDED.call_to_action,
        visual_suggestion = EXCLUDED.visual_suggestion,
        language = EXCLUDED.language,
        suggested_day = EXCLUDED.suggested_day,
        sector_id = EXCLUDED.sector_id,
        status = EXCLUDED.status,
        updated_at = NOW();
    `, [
      idea.id,
      idea.title || 'Publication SunuPost',
      idea.objective || '',
      idea.body || '',
      idea.callToAction || '',
      idea.visualSuggestion || '',
      idea.language || 'mixte',
      idea.suggestedDay || 'Mardi',
      idea.sectorId || 'sec_mode',
      idea.status || 'ACTIVE',
      idea.createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync content idea:', err.message);
  }
}

export async function saveContentAssignmentToSupabase(assignment: any): Promise<void> {
  try {
    const p = getSupabasePool();
    if (!p || !assignment || !assignment.id) return;
    await p.query(`
      INSERT INTO public.content_assignments (id, content_idea_id, user_id, week_start, delivery_status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      ON CONFLICT (id) DO UPDATE SET
        delivery_status = EXCLUDED.delivery_status,
        updated_at = NOW();
    `, [
      assignment.id,
      assignment.contentIdeaId || (assignment as any).ideaId || '',
      assignment.userId || '',
      assignment.weekStart || new Date().toISOString().split('T')[0],
      assignment.deliveryStatus || 'PENDING',
      assignment.createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync content assignment:', err.message);
  }
}

export async function saveNotificationToSupabase(notif: any): Promise<void> {
  try {
    const p = getSupabasePool();
    if (!p || !notif || !notif.id) return;
    await p.query(`
      INSERT INTO public.notifications (id, user_id, title, message, channel, type, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO NOTHING;
    `, [
      notif.id,
      notif.userId || '',
      notif.title || 'Notification SunuPost',
      notif.message || notif.details || '',
      notif.channel || 'WHATSAPP',
      notif.type || 'REMINDER',
      notif.status || 'SENT',
      notif.createdAt || new Date().toISOString()
    ]);
  } catch (err: any) {
    console.warn('[Supabase] Failed to sync notification:', err.message);
  }
}

export async function loadInitialDataFromSupabase(): Promise<{
  users: User[];
  profiles: BusinessProfile[];
  subscriptions: Subscription[];
  payments: Payment[];
} | null> {
  try {
    const p = getSupabasePool();
    if (!p) return null;
    await ensureTablesExist(p);
    const [usersRes, profilesRes, subsRes, paysRes] = await Promise.all([
      p.query('SELECT * FROM public.users ORDER BY created_at ASC').catch(() => ({ rows: [] })),
      p.query('SELECT * FROM public.business_profiles ORDER BY created_at ASC').catch(() => ({ rows: [] })),
      p.query('SELECT * FROM public.subscriptions ORDER BY created_at ASC').catch(() => ({ rows: [] })),
      p.query('SELECT * FROM public.payments ORDER BY created_at ASC').catch(() => ({ rows: [] }))
    ]);

    if (usersRes.rows.length === 0 && profilesRes.rows.length === 0) {
      console.log('[Supabase Bootstrap] No remote data yet, using local primary state.');
      return null;
    }

    const fetchedUsers: User[] = usersRes.rows.map((r: any) => ({
      id: r.id,
      email: r.email || '',
      name: r.name || r.first_name || '',
      firstName: r.first_name || (r.name ? r.name.split(' ')[0] : ''),
      lastName: r.last_name || (r.name ? r.name.split(' ').slice(1).join(' ') : ''),
      phone: r.phone || '',
      password: r.password_hash || r.password || undefined,
      role: (r.role as any) || 'ENTREPRENEUR',
      status: (r.status as any) || 'ACTIVE',
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));

    const fetchedProfiles: BusinessProfile[] = profilesRes.rows.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      businessName: r.business_name || '',
      sectorId: r.sector_id || 'mode_habillement',
      whatsappNumber: r.phone || r.wave_phone || '',
      locationId: r.location || 'dakar',
      neighborhood: r.location || 'Dakar',
      targetAudience: r.target_audience || 'Clients WhatsApp locaux',
      tone: 'chaleureux',
      description: r.bio || '',
      preferredLanguage: 'mixte',
      keyOffers: ['Nouveautés de la semaine', 'Paiement Wave direct'],
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));

    const fetchedSubs: Subscription[] = subsRes.rows.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      planId: r.plan_id || 'free_trial',
      status: (r.status as any) || 'TRIAL',
      startAt: r.start_date ? new Date(r.start_date).toISOString() : new Date().toISOString(),
      endAt: r.end_date ? new Date(r.end_date).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString(),
      autoRenew: false
    }));

    const fetchedPayments: Payment[] = paysRes.rows.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      userName: r.user_name || 'Commerçant Wave',
      userPhone: r.user_phone || '+221 77 000 00 00',
      planName: r.plan_name || 'Pack Mensuel Pro (4 900 FCFA)',
      amountXof: r.amount_xof || 4900,
      provider: (r.provider as any) || 'WAVE',
      status: (r.status as any) || 'PAID',
      reference: r.reference || '',
      planId: r.plan_id || 'plan_mensuel_pro',
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString()
    }));

    console.log(`[Supabase Bootstrap] Successfully hydrated ${fetchedUsers.length} users, ${fetchedProfiles.length} profiles, ${fetchedSubs.length} subs, ${fetchedPayments.length} payments from Supabase PostgreSQL`);

    return {
      users: fetchedUsers,
      profiles: fetchedProfiles,
      subscriptions: fetchedSubs,
      payments: fetchedPayments
    };
  } catch (err: any) {
    console.warn('[Supabase Bootstrap] Notice during database hydration:', err.message);
    return null;
  }
}
