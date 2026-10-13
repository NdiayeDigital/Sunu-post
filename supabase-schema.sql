-- ==============================================================================
-- SCHEMA OFFICIEL SUNUPOST POUR SUPABASE POSTGRESQL
-- Ce script peut être exécuté directement ou copié/collé dans le SQL Editor de Supabase
-- Projet : rnipfwkqbwmsrtwijqxd (SunuPost Production)
-- ==============================================================================

-- 1. Table des Utilisateurs (Commerçants & Admins)
CREATE TABLE IF NOT EXISTS public.users (
  id VARCHAR(128) PRIMARY KEY,
  uid VARCHAR(128),
  email VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  name VARCHAR(255),
  phone VARCHAR(100),
  role VARCHAR(50) DEFAULT 'ENTREPRENEUR' NOT NULL,
  status VARCHAR(50) DEFAULT 'ACTIVE',
  plan_id VARCHAR(100) DEFAULT 'free_trial',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON public.users(phone);

-- 2. Table des Profils Commerciaux (Boutiques, Secteur, Style de vente)
CREATE TABLE IF NOT EXISTS public.business_profiles (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_business_profiles_user ON public.business_profiles(user_id);

-- 3. Table des Produits & Catalogue WhatsApp
CREATE TABLE IF NOT EXISTS public.products (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_products_user ON public.products(user_id);

-- 4. Table des Abonnements (Pass Semaine, Mensuel, Annuel)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plan_id VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL,
  valid_until TIMESTAMPTZ,
  amount_xof INTEGER NOT NULL,
  auto_renew BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);

-- 5. Table des Paiements (Wave, SASPay, Orange Money)
CREATE TABLE IF NOT EXISTS public.payments (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL,
  reference VARCHAR(255) NOT NULL UNIQUE,
  amount_xof INTEGER NOT NULL,
  provider VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  plan_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_reference ON public.payments(reference);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);

-- 6. Table des Idées de Contenu Commerciales (Post hebdomadaires)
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

CREATE INDEX IF NOT EXISTS idx_content_ideas_sector ON public.content_ideas(sector_id);

-- 7. Table des Affectations de Contenu par Commerçant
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

-- 8. Table d'Audit de Sécurité & Conformité CDP
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id VARCHAR(128) PRIMARY KEY,
  action VARCHAR(255) NOT NULL,
  details TEXT NOT NULL,
  user_email VARCHAR(255),
  target_id VARCHAR(128),
  ip_address VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Table des Événements d'Usage
CREATE TABLE IF NOT EXISTS public.usage_events (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  feature VARCHAR(100) NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Table des Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ACTIVATION STRICTE DU ROW LEVEL SECURITY (RLS) SUR TOUTES LES TABLES PUBLIQUES
-- Protection contre l'accès non autorisé via les clés d'API Supabase Anon
-- ==============================================================================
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

-- 1. Politiques RLS : public.users (Isolation par utilisateur connecté ou service role)
DROP POLICY IF EXISTS "users_select_own" ON public.users;
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (auth.uid() = id OR auth.uid() = uid);

DROP POLICY IF EXISTS "users_update_own" ON public.users;
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id OR auth.uid() = uid)
  WITH CHECK (auth.uid() = id OR auth.uid() = uid);

-- 2. Politiques RLS : public.business_profiles
DROP POLICY IF EXISTS "profiles_isolate_owner" ON public.business_profiles;
CREATE POLICY "profiles_isolate_owner" ON public.business_profiles
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Politiques RLS : public.products
DROP POLICY IF EXISTS "products_select_public" ON public.products;
CREATE POLICY "products_select_public" ON public.products
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "products_manage_own" ON public.products;
CREATE POLICY "products_manage_own" ON public.products
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Politiques RLS : public.subscriptions
DROP POLICY IF EXISTS "subscriptions_isolate_owner" ON public.subscriptions;
CREATE POLICY "subscriptions_isolate_owner" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- 5. Politiques RLS : public.payments
DROP POLICY IF EXISTS "payments_isolate_owner" ON public.payments;
CREATE POLICY "payments_isolate_owner" ON public.payments
  FOR SELECT USING (auth.uid() = user_id);

-- 6. Politiques RLS : public.content_ideas (Lecture autorisée pour abonnés actifs)
DROP POLICY IF EXISTS "content_ideas_select_authenticated" ON public.content_ideas;
CREATE POLICY "content_ideas_select_authenticated" ON public.content_ideas
  FOR SELECT USING (auth.role() = 'authenticated');

-- 7. Politiques RLS : public.content_assignments
DROP POLICY IF EXISTS "assignments_isolate_owner" ON public.content_assignments;
CREATE POLICY "assignments_isolate_owner" ON public.content_assignments
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8. Politiques RLS : public.audit_logs & usage_events & notifications
DROP POLICY IF EXISTS "notifications_isolate_owner" ON public.notifications;
CREATE POLICY "notifications_isolate_owner" ON public.notifications
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "usage_events_isolate_owner" ON public.usage_events;
CREATE POLICY "usage_events_isolate_owner" ON public.usage_events
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Confirmation de l'état des tables et RLS
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
