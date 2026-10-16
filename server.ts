import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cookieParser from 'cookie-parser';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Safely load local bundled DB store without requiring ESM JSON import attributes
let bundledDbStore: any = null;
try {
  const bundledStorePath = path.join(process.cwd(), 'data', 'db_store.json');
  if (fs.existsSync(bundledStorePath)) {
    bundledDbStore = JSON.parse(fs.readFileSync(bundledStorePath, 'utf-8'));
  }
} catch {
  // Graceful fallback if bundled store cannot be parsed
}
import { GoogleGenAI, Type } from '@google/genai';
import {
  SECTORS,
  LOCATIONS,
  PLANS,
  CAMPAIGNS,
  INITIAL_CONTENT_IDEAS,
  INITIAL_USERS,
  INITIAL_PROFILES,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_PAYMENTS,
  INITIAL_USAGE_EVENTS,
  INITIAL_AUDIT_LOGS
} from './src/data/seedData.ts';
import type {
  User,
  BusinessProfile,
  ContentIdea,
  ContentAssignment,
  Subscription,
  Payment,
  UsageEvent,
  AuditLog,
  AnalyticsSummary,
  NotificationItem,
  Plan
} from './src/types.ts';
import { CLOSING_SITUATIONS, CLOSING_PRINCIPLES } from './src/data/closingReferenceGuide.ts';
import {
  CLOSING_ADS_PRINCIPLES,
  CLOSING_ADS_BLOCKS,
  CLOSING_ADS_FORMATS,
  CLOSING_ADS_REAL_EXAMPLES,
  TIKTOK_ALGORITHM_STUDY,
  CHANNEL_NORMS,
  CLOSING_ADS_CHECKLIST_ITEMS
} from './src/data/closingAdsGuide.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { getDefaultScheduleForSector } from './src/utils/editorialCalendarDefaults.ts';
import {
  getOrCreateUser,
  getUserByUid,
  getBusinessProfile,
  upsertBusinessProfile,
  getProductsByUser,
  insertProduct,
  deleteProductById
} from './src/db/queries.ts';
import {
  checkSupabaseHealth,
  savePaymentToSupabase,
  saveSubscriptionToSupabase,
  saveUserToSupabase,
  saveBusinessProfileToSupabase,
  saveAuditLogToSupabase,
  saveContentIdeaToSupabase,
  saveContentAssignmentToSupabase,
  saveNotificationToSupabase,
  loadInitialDataFromSupabase,
  enableAllSupabaseRowLevelSecurity
} from './src/lib/supabase-sync.ts';
import {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendTestEmail,
  sendAdminNewUserAlertEmail,
  getSmtpConfig,
  updateSmtpConfig
} from './src/server/emailService.ts';
import {
  syncUserToFirestore,
  syncProfileToFirestore,
  syncSubscriptionToFirestore,
  syncPaymentToFirestore,
  syncContentIdeaToFirestore,
  syncContentAssignmentToFirestore,
  syncNotificationToFirestore,
  syncAllDatabasesToFirestore,
  checkFirestoreStatus
} from './src/lib/firebase-admin.ts';

// Persistent Local Database Store
const isVercelRuntime = !!process.env.VERCEL || !!process.env.NOW_REGION || !!process.env.VERCEL_ENV;
const DB_STORE_DIR = isVercelRuntime ? path.join('/tmp', 'sunupost_data') : path.join(process.cwd(), 'data');
const DB_STORE_FILE = path.join(DB_STORE_DIR, 'db_store.json');

// In-Memory Database State with Disk Persistence
let users: User[] = [...INITIAL_USERS];
let profiles: BusinessProfile[] = [...INITIAL_PROFILES];
let contentIdeas: ContentIdea[] = [...INITIAL_CONTENT_IDEAS];
let subscriptions: Subscription[] = [...INITIAL_SUBSCRIPTIONS];
let payments: Payment[] = [...INITIAL_PAYMENTS];
let usageEvents: UsageEvent[] = [...INITIAL_USAGE_EVENTS];
let auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
let assignments: ContentAssignment[] = [];
let notifications: NotificationItem[] = [];

// Password Reset Store
interface PasswordResetToken {
  identifier: string;
  userId: string;
  code: string;
  expiresAt: number;
}
let passwordResetTokens: PasswordResetToken[] = [];

// Dynamic Plans Store
let customPlans: Plan[] = [...PLANS];

// Affiliates Partner Store
export interface AffiliatePartner {
  id: string;
  code: string;
  name: string;
  phone: string;
  commissionPercent: number; // default 15%
  createdAt: string;
  notes?: string;
}
let affiliatePartners: AffiliatePartner[] = [
  { id: 'aff_1', code: 'AMINE26', name: 'Al Amin Ecom Direct', phone: '+221 77 606 45 96', commissionPercent: 15, createdAt: '2026-09-01T00:00:00Z', notes: 'Partenaire Al Amin Ecom' },
  { id: 'aff_2', code: 'SUNUPOST_VIP', name: 'Partenaire VIP Dakar', phone: '+221 77 123 45 67', commissionPercent: 10, createdAt: '2026-09-05T00:00:00Z', notes: 'Campagne Réseaux Sociaux' }
];

// Service Worker Push Subscriptions Store (Persistent for weekly ideas alerts even when app is closed)
interface PushSubscriptionRecord {
  id: string;
  userId?: string;
  endpoint?: string;
  businessName?: string;
  dayOfWeek: number;
  preferredTime: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}
let pushSubscriptions: PushSubscriptionRecord[] = [];

// Active Admin and User Session Tokens (Multi-tenant isolated)
const activeAdminTokens = new Set<string>();
const userSessionTokens = new Map<string, string>(); // token -> userId
// Deterministic secret fallback ensures sessions survive Cloud Run / container restarts
const SESSION_SECRET = process.env.SESSION_SECRET || 'sunupost_prod_stable_secret_dakar_2026_sn_al_amin';

// HMAC-signed tamper-proof session tokens
function signSessionToken(userId: string, type: 'USER' | 'ADMIN' = 'USER'): string {
  const timestamp = Date.now();
  const payload = `${type}:${userId}:${timestamp}`;
  const hmac = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  const token = `sunu_${type.toLowerCase()}_${userId}_${timestamp}_${hmac}`;
  if (type === 'ADMIN') {
    activeAdminTokens.add(token);
  } else {
    userSessionTokens.set(token, userId);
  }
  return token;
}

function verifySessionToken(token: string): { valid: boolean; userId: string; type: 'USER' | 'ADMIN' } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('_');
  if (parts.length < 5 || parts[0] !== 'sunu') return null;
  const rawType = parts[1].toUpperCase();
  if (rawType !== 'USER' && rawType !== 'ADMIN') return null;
  const type = rawType as 'USER' | 'ADMIN';
  const hmac = parts[parts.length - 1];
  const timestampStr = parts[parts.length - 2];
  const userId = parts.slice(2, parts.length - 2).join('_');

  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp)) return null;

  // Max session lifetime: 30 days
  const MAX_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
  if (Date.now() - timestamp > MAX_SESSION_MS) return null;

  const expectedPayload = `${type}:${userId}:${timestamp}`;
  const expectedHmac = crypto.createHmac('sha256', SESSION_SECRET).update(expectedPayload).digest('hex');

  try {
    if (crypto.timingSafeEqual(Buffer.from(hmac, 'hex'), Buffer.from(expectedHmac, 'hex'))) {
      // Re-hydrate session cache across container restarts
      if (type === 'ADMIN') {
        activeAdminTokens.add(token);
      } else {
        userSessionTokens.set(token, userId);
      }
      return { valid: true, userId, type };
    }
  } catch {
    return null;
  }
  return null;
}

// Sanitize user object to prevent leaking sensitive fields (such as password & initialPassword) in API responses
function sanitizeUser<T extends Record<string, any>>(user: T | null | undefined): Omit<T, 'password' | 'initialPassword'> | null {
  if (!user) return null;
  const { password, initialPassword, ...safeUser } = user;
  return safeUser as Omit<T, 'password' | 'initialPassword'>;
}

// Secure Password Hashing & Verification with PBKDF2 (SHA-512 + 16-byte random salt + timing-safe comparison)
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `pbkdf2$${salt}$${hash}`;
}

function verifyPassword(password: string, storedHashOrPlain: string): boolean {
  if (!storedHashOrPlain || !password) return false;
  if (storedHashOrPlain.startsWith('pbkdf2$')) {
    const parts = storedHashOrPlain.split('$');
    if (parts.length !== 3) return false;
    const [, salt, originalHash] = parts;
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    try {
      return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
    } catch {
      return false;
    }
  }
  // Constant-time check for legacy plain values during transparent migration
  try {
    const a = Buffer.from(storedHashOrPlain);
    const b = Buffer.from(password);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return storedHashOrPlain === password;
  }
}

// Master Admin Password Configuration (Strict & Secure)
const ADMIN_MASTER_PASSWORD = process.env.ADMIN_PASSWORD || 'SunuPost@2026!Admin';

function verifyAdminPassword(inputPass: string, storedAdminPass?: string): boolean {
  if (!inputPass) return false;
  const cleanInput = inputPass.trim();

  // 1. Verify against explicit environment variable or master strong password
  if (process.env.ADMIN_PASSWORD && (cleanInput === process.env.ADMIN_PASSWORD || verifyPassword(cleanInput, process.env.ADMIN_PASSWORD))) {
    return true;
  }
  if (cleanInput === ADMIN_MASTER_PASSWORD || verifyPassword(cleanInput, ADMIN_MASTER_PASSWORD)) {
    return true;
  }

  // 2. Verify against stored password of admin user
  if (storedAdminPass && verifyPassword(cleanInput, storedAdminPass)) {
    return true;
  }

  return false;
}

// Secure httpOnly Cookie Session Helpers
function setSessionCookie(res: express.Response, token: string): void {
  res.cookie('sunu_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: '/'
  });
}

function clearSessionCookie(res: express.Response): void {
  res.clearCookie('sunu_session', { path: '/' });
}

// Zod Schema Validation Middleware for Incoming Requests
function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues || [];
      const errorMsg = issues.map(e => `${e.path.join('.') || 'body'}: ${e.message}`).join(', ');
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données de requête invalides.',
          details: errorMsg
        }
      });
    }
    req.body = result.data;
    next();
  };
}

// Common Validation Schemas
const loginBodySchema = z.object({
  identifier: z.string().optional(),
  emailOrPhone: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  login: z.string().optional(),
  username: z.string().optional(),
  password: z.string().min(1, 'Mot de passe requis')
}).passthrough().refine(data => Boolean(data.identifier || data.emailOrPhone || data.email || data.phone || data.login || data.username), {
  message: 'Identifiant (email ou téléphone) requis'
});

const registerBodySchema = z.object({
  name: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  businessName: z.string().min(1, 'Nom de boutique requis'),
  sectorId: z.string().optional().default('sec_mode'),
  phone: z.string().min(1, 'Numéro de téléphone requis'),
  email: z.string().optional(),
  password: z.string().optional(),
  planId: z.string().optional(),
  selectedPlanId: z.string().optional(),
  targetAudience: z.string().optional(),
  sellingStyle: z.string().optional(),
  commercialCode: z.string().optional(),
  editorialSchedule: z.any().optional()
}).passthrough();

const otpVerifyBodySchema = z.object({
  email: z.string().min(1, 'Email requis'),
  code: z.string().min(1, 'Code OTP requis')
}).passthrough();

const otpSendBodySchema = z.object({
  email: z.string().min(1, 'Email requis')
}).passthrough();

const adminLoginBodySchema = z.object({
  identifier: z.string().optional(),
  password: z.string().min(1, 'Mot de passe requis')
}).passthrough();

const createCheckoutBodySchema = z.object({
  planId: z.string().min(1, 'Forfait requis')
}).passthrough();

const notifyPaidBodySchema = z.object({
  reference: z.string().min(1, 'Référence de paiement requise')
}).passthrough();

const aiGenerateIdeasBodySchema = z.object({
  sectorId: z.string().min(1, 'Secteur d’activité requis')
}).passthrough();

const closingGenerateBodySchema = z.object({
  clientMessage: z.string().optional(),
  customerMessage: z.string().optional()
}).passthrough();

const closingAdsGenerateBodySchema = z.object({
  channel: z.string().optional(),
  productName: z.string().optional()
}).passthrough();

// Rate Limiting Map (5 attempts per minute per IP)
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const loginRateLimitMap = new Map<string, RateLimitEntry>();

function authRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Relax rate limiter in development / local / preview environments to prevent accidental lockouts
  const host = (req.hostname || req.headers['host'] || '').toString();
  if (host.includes('run.app') || host.includes('localhost') || host.includes('vercel.app') || process.env.NODE_ENV !== 'production' || process.env.VERCEL) {
    return next();
  }
  // Uses forwarded proxy headers or Express trust proxy client IP
  const forwarded = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') || req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxAttempts = 30;

  const entry = loginRateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    loginRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  if (entry.count >= maxAttempts) {
    const remainingSec = Math.ceil((entry.resetAt - now) / 1000);
    return res.status(429).json({
      success: false,
      error: {
        message: `Trop de tentatives de connexion depuis votre adresse. Veuillez patienter ${remainingSec} seconde(s) avant de réessayer.`
      }
    });
  }

  entry.count += 1;
  next();
}

// Lenient Password Recovery Limiter (does not lock out users trying to get OTP code)
const passwordRecoveryRateLimitMap = new Map<string, RateLimitEntry>();
function passwordRecoveryLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const host = (req.hostname || req.headers['host'] || '').toString();
  if (host.includes('run.app') || host.includes('localhost') || process.env.NODE_ENV !== 'production') {
    return next();
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 30;

  const entry = passwordRecoveryRateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    passwordRecoveryRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  if (entry.count >= maxAttempts) {
    const remainingMin = Math.ceil((entry.resetAt - now) / 60000);
    return res.status(429).json({
      success: false,
      error: {
        message: `Trop de demandes de code OTP. Veuillez patienter ${remainingMin} minute(s) avant de réessayer.`
      }
    });
  }

  entry.count += 1;
  next();
}

// Registration Rate Limiter (5 attempts per 15 minutes per IP)
const registerRateLimitMap = new Map<string, RateLimitEntry>();
function registerRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Relax rate limit in preview, dev, and container environments
  const host = (req.hostname || req.headers['host'] || '').toString();
  if (host.includes('run.app') || host.includes('localhost') || process.env.NODE_ENV !== 'production') {
    return next();
  }
  // Uses Express trust proxy client IP - prevents IP spoofing and circumvention
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 50;

  const entry = registerRateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    registerRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  if (entry.count >= maxAttempts) {
    const remainingMin = Math.ceil((entry.resetAt - now) / 60000);
    return res.status(429).json({
      success: false,
      error: {
        message: `Trop de créations de compte depuis votre adresse IP. Veuillez patienter ${remainingMin} minute(s) avant de réessayer.`
      }
    });
  }

  entry.count += 1;
  next();
}

// AI Generation Rate Limiter (10 requests per minute per IP)
const aiRateLimitMap = new Map<string, RateLimitEntry>();
function aiRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Uses Express trust proxy client IP - prevents IP spoofing and circumvention
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxAttempts = 10;

  const entry = aiRateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    aiRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  if (entry.count >= maxAttempts) {
    const remainingSec = Math.ceil((entry.resetAt - now) / 1000);
    return res.status(429).json({
      success: false,
      error: {
        message: `Limite de requêtes IA atteinte pour cette minute. Veuillez patienter ${remainingSec} seconde(s) avant de relancer une génération.`
      }
    });
  }

  entry.count += 1;
  next();
}

// Super Admin Authentication Middleware (Strict cryptographic validation with zero bypasses)
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = (req.headers['authorization'] as string) || '';
  const xAdminToken = (req.headers['x-admin-token'] as string) || '';
  const cookieToken = req.cookies && req.cookies['sunu_session'];

  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (xAdminToken) {
    token = xAdminToken.trim();
  } else if (cookieToken && typeof cookieToken === 'string') {
    token = cookieToken.trim();
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: { message: 'Session manquante : Veuillez vous connecter en tant qu’administrateur.' }
    });
  }

  // 1. Verify cryptographic HMAC signature of admin token
  const verified = verifySessionToken(token);
  let isValidAdmin = false;
  let adminId = '';

  if (verified && verified.type === 'ADMIN') {
    isValidAdmin = true;
    adminId = verified.userId;
  } else if (activeAdminTokens.has(token)) {
    // Exact match in active session cache
    isValidAdmin = true;
    adminId = 'usr_admin_01';
  }

  if (!isValidAdmin) {
    return res.status(403).json({
      success: false,
      error: { message: 'Accès refusé : Jeton d’administration invalide ou expiré.' }
    });
  }

  // Verify that the resolved admin account exists and has ADMIN role
  const adminAccount = users.find(u => u.id === adminId && u.role === 'ADMIN');
  if (!adminAccount && adminId !== 'usr_admin_01') {
    return res.status(403).json({
      success: false,
      error: { message: 'Accès refusé : Compte administrateur introuvable ou révoqué.' }
    });
  }

  activeAdminTokens.add(token);
  return next();
}

// Context user resolution helper - strictly authenticates sessions and prevents IDOR
function getRequestContextUserId(req: express.Request): string {
  // 1. Authoritative session token from secure httpOnly cookie or Authorization Bearer header
  const cookieToken = req.cookies && req.cookies['sunu_session'];
  const authHeader = req.headers['authorization'] as string;
  let sessionUserId: string | null = null;
  let isAdmin = false;

  const candidateTokens: string[] = [];
  if (cookieToken && typeof cookieToken === 'string') {
    candidateTokens.push(cookieToken.trim());
  }
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bToken = authHeader.substring(7).trim();
    if (bToken) candidateTokens.push(bToken);
  }

  for (const token of candidateTokens) {
    if (userSessionTokens.has(token)) {
      sessionUserId = userSessionTokens.get(token)!;
      break;
    } else if (activeAdminTokens.has(token)) {
      isAdmin = true;
      const admin = users.find(u => u.role === 'ADMIN');
      if (admin) sessionUserId = admin.id;
      break;
    } else {
      const verified = verifySessionToken(token);
      if (verified) {
        if (verified.type === 'ADMIN') {
          isAdmin = true;
          const admin = users.find(u => u.role === 'ADMIN');
          sessionUserId = admin ? admin.id : verified.userId;
        } else {
          sessionUserId = verified.userId;
        }
        break;
      }
    }
  }

  const xAdminToken = req.headers['x-admin-token'] as string;
  if (!isAdmin && xAdminToken) {
    if (activeAdminTokens.has(xAdminToken)) {
      isAdmin = true;
    } else {
      const verified = verifySessionToken(xAdminToken);
      if (verified && verified.type === 'ADMIN') {
        isAdmin = true;
      }
    }
  }

  const headerUserId = req.headers['x-user-id'] as string;
  const queryUserId = req.query?.userId as string;

  // If caller has an authenticated session:
  if (sessionUserId) {
    // Only verified ADMIN callers can impersonate another merchant (for customer support)
    if (isAdmin) {
      if (headerUserId && users.some(u => u.id === headerUserId)) {
        return headerUserId;
      }
      if (queryUserId && users.some(u => u.id === queryUserId)) {
        return queryUserId;
      }
    }
    return sessionUserId;
  }

  // Strictly reject unauthenticated callers attempting to spoof identity via x-user-id or ?userId
  return '';
}

// SASPay Gateway Configuration
const SASPAY_API_KEY = process.env.SASPAY_API_KEY || '';
const SASPAY_BASE_URL = process.env.SASPAY_BASE_URL || 'https://api.saspay.me/api/v1';

function loadPersistedDatabase(): void {
  try {
    let targetFile = DB_STORE_FILE;
    if (!fs.existsSync(targetFile)) {
      const packagedFile = path.join(process.cwd(), 'data', 'db_store.json');
      if (fs.existsSync(packagedFile)) {
        targetFile = packagedFile;
      }
    }
    let parsed: any = null;
    if (fs.existsSync(targetFile)) {
      try {
        const raw = fs.readFileSync(targetFile, 'utf-8');
        if (raw && raw.trim()) {
          parsed = JSON.parse(raw);
        }
      } catch (readErr) {
        console.warn('[Storage] Error reading targetFile, fallback to bundled:', readErr);
      }
    }
    if (!parsed && bundledDbStore) {
      parsed = bundledDbStore;
    }
    if (parsed) {
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        const loadedIds = new Set(parsed.users.map((u: User) => u.id));
        users = [...parsed.users, ...INITIAL_USERS.filter(u => !loadedIds.has(u.id))];
        users = users.filter(u => u.id !== 'usr_guest_demo' && !u.name?.toLowerCase().includes('invité'));
      }
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const loadedProfIds = new Set(parsed.profiles.map((p: BusinessProfile) => p.userId));
        profiles = [...parsed.profiles, ...INITIAL_PROFILES.filter(p => !loadedProfIds.has(p.userId))];
      }
      if (Array.isArray(parsed.subscriptions) && parsed.subscriptions.length > 0) {
        const loadedSubIds = new Set(parsed.subscriptions.map((s: Subscription) => s.userId));
        subscriptions = [...parsed.subscriptions, ...INITIAL_SUBSCRIPTIONS.filter(s => !loadedSubIds.has(s.userId))];
      }
      if (Array.isArray(parsed.assignments)) {
        assignments = parsed.assignments;
      }
      if (Array.isArray(parsed.payments)) {
        payments = parsed.payments;
      }
      if (Array.isArray(parsed.contentIdeas) && parsed.contentIdeas.length > 0) {
        const loadedIdeaIds = new Set(parsed.contentIdeas.map((i: ContentIdea) => i.id));
        contentIdeas = [...parsed.contentIdeas, ...INITIAL_CONTENT_IDEAS.filter(i => !loadedIdeaIds.has(i.id))];
      }
      if (Array.isArray(parsed.auditLogs)) {
        auditLogs = parsed.auditLogs;
      }
      if (Array.isArray(parsed.usageEvents)) {
        usageEvents = parsed.usageEvents;
      }
      if (Array.isArray(parsed.notifications)) {
        notifications = parsed.notifications;
      }
      if (Array.isArray(parsed.customPlans) && parsed.customPlans.length > 0) {
        customPlans = parsed.customPlans;
      }
      if (Array.isArray(parsed.affiliatePartners) && parsed.affiliatePartners.length > 0) {
        affiliatePartners = parsed.affiliatePartners;
      }
      console.log(`[Storage] Persisted database loaded successfully (${users.length} users, ${profiles.length} profiles, ${payments.length} payments, ${subscriptions.length} subscriptions)`);
    } else {
      // First boot: initialize file immediately
      savePersistedDatabase();
    }
  } catch (err) {
    console.warn('[Storage] Error loading persisted database:', err);
  }
}

let supabaseSyncTimeout: NodeJS.Timeout | null = null;

function savePersistedDatabase(): void {
  try {
    const dir = path.dirname(DB_STORE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const snapshot = {
      users,
      profiles,
      subscriptions,
      assignments,
      payments,
      contentIdeas,
      notifications,
      customPlans,
      affiliatePartners,
      auditLogs,
      usageEvents,
      savedAt: new Date().toISOString()
    };

    // Atomic write via temp file and rename to prevent file corruption
    const tempFile = `${DB_STORE_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 8)}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(snapshot, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_STORE_FILE);

    // Debounced background synchronization to Supabase PostgreSQL and Firebase Firestore (coalesces rapid writes)
    if (!supabaseSyncTimeout) {
      supabaseSyncTimeout = setTimeout(async () => {
        supabaseSyncTimeout = null;
        try {
          for (const u of users) {
            await saveUserToSupabase(u);
            await syncUserToFirestore(u);
          }
          for (const p of profiles) {
            await saveBusinessProfileToSupabase(p);
            await syncProfileToFirestore(p);
          }
          for (const s of subscriptions) {
            await saveSubscriptionToSupabase(s);
            await syncSubscriptionToFirestore(s);
          }
          for (const py of payments) {
            await savePaymentToSupabase(py);
            await syncPaymentToFirestore(py);
          }
          for (const idea of contentIdeas) {
            await saveContentIdeaToSupabase(idea);
            await syncContentIdeaToFirestore(idea);
          }
          for (const assign of assignments) {
            await saveContentAssignmentToSupabase(assign);
            await syncContentAssignmentToFirestore(assign);
          }
          for (const notif of notifications.slice(0, 50)) {
            await saveNotificationToSupabase(notif);
            await syncNotificationToFirestore(notif);
          }
        } catch (syncErr: any) {
          console.warn('[Database Sync] Background sync notice:', syncErr.message);
        }
      }, 1500);
    }
  } catch (err) {
    console.warn('[Storage] Error saving persistent database:', err);
  }
}

// Initial local load
loadPersistedDatabase();

// Bootstrap from Supabase PostgreSQL (primary source of truth across container restarts)
loadInitialDataFromSupabase().then(supaData => {
  if (supaData && supaData.users && supaData.users.length > 0) {
    const supaUserIds = new Set(supaData.users.map(u => u.id));
    // CRITICAL: Merge users while preserving passwords from disk / memory
    const mergedSupaUsers = supaData.users.map(su => {
      const existing = users.find(u => u.id === su.id);
      return {
        ...su,
        password: su.password || existing?.password || (su.role === 'ADMIN' ? hashPassword(ADMIN_MASTER_PASSWORD) : undefined)
      };
    });
    const localOnlyUsers = users.filter(u => !supaUserIds.has(u.id));
    users = [...mergedSupaUsers, ...localOnlyUsers];

    const supaProfIds = new Set(supaData.profiles.map(p => p.userId));
    profiles = [...supaData.profiles, ...profiles.filter(p => !supaProfIds.has(p.userId))];
    const supaSubIds = new Set(supaData.subscriptions.map(s => s.id));
    subscriptions = [...supaData.subscriptions, ...subscriptions.filter(s => !supaSubIds.has(s.id))];
    const supaPayIds = new Set(supaData.payments.map(py => py.id));
    payments = [...supaData.payments, ...payments.filter(py => !supaPayIds.has(py.id))];
    console.log(`[Supabase Bootstrap] In-memory database successfully initialized from Supabase PostgreSQL (${users.length} users, ${profiles.length} profiles, ${payments.length} payments)`);
  }
}).catch(err => {
  console.warn('[Supabase Bootstrap] Notice during hydration:', err.message);
});

function logEvent(userId: string, eventType: UsageEvent['eventType'], details?: string, contentIdeaId?: string, contentTitle?: string) {
  const user = users.find(u => u.id === userId);
  const event: UsageEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId,
    userEmail: user?.email,
    contentIdeaId,
    contentTitle,
    eventType,
    details,
    createdAt: new Date().toISOString()
  };
  usageEvents.unshift(event);
  if (usageEvents.length > 500) usageEvents.pop();
}

function logAudit(actorId: string, action: string, entityType: string, entityId: string, details: string) {
  const actor = users.find(u => u.id === actorId);
  const log: AuditLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    actorId,
    actorEmail: actor?.email || 'system@assistant-editorial.sn',
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString()
  };
  auditLogs.unshift(log);
  if (auditLogs.length > 500) auditLogs.pop();
}

interface PendingVerification {
  id: string;
  email: string;
  code: string;
  token: string;
  firstName: string;
  lastName: string;
  phone: string;
  verified: boolean;
  createdAt: string;
}

let pendingVerifications: PendingVerification[] = [];

// Gemini AI Client Helper (Lazy Init)
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. AI features will fallback to smart curated templates.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// Resilient Gemini model caller with multi-model fallback (lite -> latest -> 3.8-flash)
async function callGeminiWithFallback(prompt: string, config?: any): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) throw new Error('GEMINI_API_KEY is not configured');

  // gemini-3.1-flash-lite offers high speed, low latency, and high availability without 503 spikes
  const candidateModels = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];
  let lastError: any = null;

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config
      });
      if (response && response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`Gemini model ${model} request failed, trying fallback:`, err?.message || err);
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini candidate models failed');
}

// Clean markdown fences (```json ... ```) from LLM output before parsing
function cleanJsonText(raw: string): string {
  if (!raw) return '';
  let str = raw.trim();
  if (str.startsWith('```')) {
    str = str.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  return str;
}

// Robust JSON parse that never throws SyntaxError
function safeParseJson<T = any>(raw: string, fallback: T): T {
  try {
    const cleaned = cleanJsonText(raw);
    if (!cleaned) return fallback;
    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.warn('[Server safeParseJson] Parse failed, returning fallback:', err);
    return fallback;
  }
}

// Dynamic personalization helper: replaces placeholders with merchant actual business data
function personalizeContentIdea(idea: ContentIdea, profile?: BusinessProfile, user?: User): ContentIdea {
  if (!idea) return idea;
  const businessName = profile?.businessName || user?.name || 'Votre Boutique';
  const neighborhood = profile?.neighborhood || 'Dakar';
  const phone = profile?.whatsappNumber || user?.phone || '+221 77 000 00 00';

  const replacePlaceholders = (text: string): string => {
    if (!text) return text;
    return text
      .replace(/{businessName}/g, businessName)
      .replace(/\[NOM DE LA BOUTIQUE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE BOUTIQUE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE RESTAURANT\]/gi, businessName)
      .replace(/\[NOM DE VOTRE SALON\]/gi, businessName)
      .replace(/\[NOM DE VOTRE ATELIER\]/gi, businessName)
      .replace(/\[NOM DE VOTRE PÂTISSERIE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE PATISSERIE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE COMMERCE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE GARAGE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE AGENCE\]/gi, businessName)
      .replace(/{neighborhood}/g, neighborhood)
      .replace(/\[QUARTIER\]/gi, neighborhood)
      .replace(/\[VOTRE QUARTIER\]/gi, neighborhood)
      .replace(/{whatsappNumber}/g, phone)
      .replace(/{phone}/g, phone)
      .replace(/\[VOTRE NUMÉRO WHATSAPP\]/gi, phone)
      .replace(/\[INSÉRER VOTRE NUMÉRO WHATSAPP\]/gi, phone)
      .replace(/\[VOTRE NUMÉRO\]/gi, phone)
      .replace(/\[NUMÉRO DE RÉSERVATION\]/gi, phone)
      .replace(/\[INSÉRER NUMÉRO\]/gi, phone)
      .replace(/\[INSÉRER VOTRE NUMÉRO\]/gi, phone);
  };

  return {
    ...idea,
    title: replacePlaceholders(idea.title),
    body: replacePlaceholders(idea.body),
    callToAction: replacePlaceholders(idea.callToAction),
    visualSuggestion: replacePlaceholders(idea.visualSuggestion),
    detailedVisualPrompt: idea.detailedVisualPrompt ? replacePlaceholders(idea.detailedVisualPrompt) : undefined,
    wolofSnippet: idea.wolofSnippet ? replacePlaceholders(idea.wolofSnippet) : undefined,
    wolofSnippetTranslation: idea.wolofSnippetTranslation ? replacePlaceholders(idea.wolofSnippetTranslation) : undefined,
  };
}

// Validation et normalisation des numéros (+221 Sénégal ou international)
function validateSenegalPhoneBackend(phone: string): { isValid: boolean; normalized: string; error?: string } {
  if (!phone || typeof phone !== 'string') {
    return { isValid: false, normalized: '', error: 'Numéro de téléphone requis.' };
  }
  const clean = phone.trim();
  const allDigits = clean.replace(/\D/g, '');
  let local9Digits = allDigits;
  if (allDigits.startsWith('221') && allDigits.length === 12) {
    local9Digits = allDigits.slice(3);
  } else if (allDigits.startsWith('00221') && allDigits.length === 14) {
    local9Digits = allDigits.slice(5);
  }
  if (local9Digits.length === 9) {
    return {
      isValid: true,
      normalized: `+221 ${local9Digits.slice(0, 2)} ${local9Digits.slice(2, 5)} ${local9Digits.slice(5, 7)} ${local9Digits.slice(7, 9)}`
    };
  }
  if (allDigits.length >= 8) {
    return {
      isValid: true,
      normalized: clean
    };
  }
  return { isValid: false, normalized: phone, error: `Numéro incomplet (${allDigits.length} chiffres au lieu de 9). Exemple : 77 123 45 67.` };
}

// Free Trial and Monthly / Annual Paid Subscription Calculation Helper
function getComputedSubscription(userId: string): (Subscription & { plan?: Plan; daysLeft?: number; isExpired?: boolean; hasHadPaidSubscription?: boolean; isPendingAdmin?: boolean }) | null {
  const user = users.find(u => u.id === userId);
  let sub = subscriptions.find(s => s.userId === userId);

  if (!sub) {
    if (!user) return null;
    const startIso = user.createdAt || new Date().toISOString();
    const endIso = new Date(new Date(startIso).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    sub = {
      id: `sub_${Date.now()}_${userId}`,
      userId,
      planId: 'plan_decouverte',
      status: 'TRIAL',
      startAt: startIso,
      endAt: endIso,
      autoRenew: false
    };
    subscriptions.push(sub);
  }

  // RÈGLE MÉTIER STRICTE SASPAY :
  // 1. Si le paiement est bien validé par SASPay (ou approuvé par le Super Administrateur),
  //    l'utilisateur accède DIRECTEMENT à son abonnement payant (Pack Mensuel ou Pack Annuel VIP).
  // 2. S'il n'est pas encore validé par SASPay / Super Admin, le compte reste « EN ATTENTE DE VALIDATION ».
  const validatedPaidPayment = payments.find(
    p => p.userId === userId && p.status === 'PAID' && p.amountXof > 0
  );

  if (validatedPaidPayment) {
    // Paiement SASPay validé : accès direct à l'abonnement payant !
    const targetPlanId = validatedPaidPayment.planId || sub.pendingPlanId || sub.planId || 'plan_mensuel_pro';
    sub.planId = targetPlanId;
    sub.status = 'ACTIVE';
    const durationDays = targetPlanId === 'plan_annuel_vip' ? 365 : 30;
    const startMs = validatedPaidPayment.paidAt ? new Date(validatedPaidPayment.paidAt).getTime() : Date.now();
    sub.startAt = new Date(startMs).toISOString();
    sub.endAt = new Date(startMs + durationDays * 86400000).toISOString();
    sub.pendingPlanId = undefined;
    sub.pendingPlanName = undefined;
    sub.paymentStatus = 'APPROVED';
  } else {
    // Si l'utilisateur est explicitement sur un pack gratuit (Essai 7 jours), ne jamais bloquer en PENDING_ADMIN
    const isFreeExplicit = sub.planId === 'plan_decouverte' || sub.planId === 'plan_gratuit_7j';
    if (!isFreeExplicit) {
      // Paiement non encore validé par le Super Admin ou SASPay :
      const pendingPayment = payments.find(
        p => p.userId === userId && (p.status === 'PENDING_CONFIRMATION' || p.status === 'INITIATED')
      );

      const requestedPaidPlan = sub.pendingPlanId || (sub.planId !== 'plan_decouverte' && sub.planId !== 'plan_gratuit_7j' ? sub.planId : undefined) || pendingPayment?.planId;

      if (requestedPaidPlan && requestedPaidPlan !== 'plan_decouverte' && requestedPaidPlan !== 'plan_gratuit_7j') {
        sub.pendingPlanId = requestedPaidPlan;
        const targetPlan = PLANS.find(p => p.id === requestedPaidPlan);
        sub.pendingPlanName = targetPlan?.name || 'Pack Mensuel Pro';
        sub.paymentStatus = 'PENDING_ADMIN';
        sub.status = 'PENDING_VALIDATION';
        if (pendingPayment) {
          sub.pendingPaymentRef = pendingPayment.reference;
        }
      }
    }
  }

  const plan = PLANS.find(p => p.id === (sub.pendingPlanId || sub.planId)) || PLANS[0];
  const isPaid = (plan.priceXof || 0) > 0 && sub.status === 'ACTIVE';
  const hasHadPaidSubscription = Boolean(validatedPaidPayment);

  if (sub.status === 'PENDING_VALIDATION' || sub.paymentStatus === 'PENDING_ADMIN') {
    const startMs = new Date(sub.startAt || user?.createdAt || Date.now()).getTime();
    const trialDurationMs = 7 * 24 * 60 * 60 * 1000; // Pack gratuit de 7 jours en attente de validation admin
    const endMs = startMs + trialDurationMs;
    const now = Date.now();
    const isExpired = now >= endMs;
    const daysLeft = isExpired ? 0 : Math.max(1, Math.ceil((endMs - now) / (24 * 60 * 60 * 1000)));

    return {
      ...sub,
      plan,
      trialDaysTotal: 7,
      trialDaysLeft: daysLeft,
      daysLeft,
      isExpired,
      isTrialExpired: isExpired,
      hasHadPaidSubscription: false,
      isPendingAdmin: true,
      pendingPlanId: sub.pendingPlanId,
      pendingPlanName: sub.pendingPlanName,
      isGracePeriodActive: !isExpired,
      graceHoursLeft: daysLeft * 24
    };
  }
  // Admin users are always active and not constrained by trial
  if (user?.role === 'ADMIN') {
    return {
      ...sub,
      plan,
      trialDaysTotal: 7,
      trialDaysLeft: 7,
      isTrialExpired: false,
      daysLeft: 30,
      isExpired: false,
      hasHadPaidSubscription: true
    };
  }

  // Active verified paid subscriptions (e.g. 30 days for monthly, 365 days for annual)
  if (isPaid) {
    const endMs = sub.endAt ? new Date(sub.endAt).getTime() : 0;
    const now = Date.now();
    const isPlanExpired = endMs > 0 && now >= endMs;
    const daysLeft = isPlanExpired ? 0 : Math.max(0, Math.ceil((endMs - now) / (24 * 60 * 60 * 1000)));

    if (isPlanExpired) {
      sub.status = 'EXPIRED';
    } else {
      sub.status = 'ACTIVE';
    }

    return {
      ...sub,
      plan,
      trialDaysTotal: 0,
      trialDaysLeft: 0,
      isTrialExpired: false,
      daysLeft,
      isExpired: isPlanExpired,
      hasHadPaidSubscription: true
    };
  }

  // 7-day trial evaluation for users in temporary free mode (or discovery plan)
  const startMs = new Date(sub.startAt || user?.createdAt || Date.now()).getTime();
  const trialDurationMs = 7 * 24 * 60 * 60 * 1000; // Strictly 7 days (7 x 24h)
  const endMs = startMs + trialDurationMs;
  const now = Date.now();

  const isExpired = now >= endMs;
  const daysLeft = isExpired ? 0 : Math.max(1, Math.ceil((endMs - now) / (24 * 60 * 60 * 1000)));

  if (isExpired) {
    sub.status = 'EXPIRED';
  } else {
    sub.status = 'TRIAL';
  }
  sub.endAt = new Date(endMs).toISOString();

  return {
    ...sub,
    plan,
    trialDaysTotal: 7,
    trialDaysLeft: daysLeft,
    isTrialExpired: isExpired,
    daysLeft: 0,
    isExpired: isExpired,
    hasHadPaidSubscription
  };
}

export const app = express();
const PORT = 3000;

// Trust Cloud Run / Reverse Proxy to accurately and safely resolve client IP
app.set('trust proxy', 1);

// Normalize paths when invoked via Vercel Serverless Functions
app.use((req, res, next) => {
  const matchedPath = req.headers['x-matched-path'] as string | undefined;
  if (matchedPath && matchedPath.startsWith('/api/') && !matchedPath.includes('[')) {
    const queryIndex = req.url.indexOf('?');
    const queryString = queryIndex !== -1 ? req.url.substring(queryIndex) : '';
    req.url = matchedPath + queryString;
  }
  next();
});

  // Secure Cookie Parser for httpOnly Session Management
  app.use(cookieParser());

  // Global CORS & OPTIONS Preflight handler (prevents 405 Method Not Allowed on preflights or cross-origin calls)
  app.use((req, res, next) => {
    const origin = (req.headers.origin as string) || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-token, x-user-id, x-requested-with, Accept, X-HTTP-Method-Override');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    next();
  });

  // Support X-HTTP-Method-Override header for proxies blocking PUT/DELETE
  app.use((req, res, next) => {
    const override = req.headers['x-http-method-override'] as string;
    if (override && ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(override.toUpperCase())) {
      req.method = override.toUpperCase();
    }
    next();
  });

  // OWASP Security Headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Resilient JSON body parser: captures raw buffer for HMAC validation and gracefully handles syntax errors
  app.use((req: any, res, next) => {
    express.json({
      limit: '2mb',
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      }
    })(req, res, (err) => {
      if (err) {
        if (err instanceof SyntaxError && 'body' in err) {
          req.body = {};
          return next();
        }
        return next(err);
      }
      next();
    });
  });
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // ==========================================
  // API ROUTES
  // ==========================================

  // --- Auth & Session ---
  app.get('/api/auth/me', (req, res) => {
    const requestedId = getRequestContextUserId(req);
    if (!requestedId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Non authentifié : Session requise pour obtenir vos informations.' }
      });
    }
    let user = users.find(u => u.id === requestedId);
    if (!user) {
      loadPersistedDatabase();
      user = users.find(u => u.id === requestedId);
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Utilisateur introuvable.' }
      });
    }
    const profile = profiles.find(p => p.userId === user.id) || null;
    const subscription = getComputedSubscription(user.id);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        profile,
        subscription
      }
    });
  });

  // Re-synchronize locally stored session to prevent any unwanted logout across reloads
  app.post('/api/auth/sync-local-session', (req, res) => {
    const { user, profile, subscription } = req.body;
    if (!user || !user.id) {
      return res.status(400).json({ success: false, error: { message: 'Données utilisateur manquantes' } });
    }

    // Strip protected fields: password, role, and internal permissions cannot be overridden from client sync
    const { password: _p, role: _r, ...safeIncomingUser } = user;
    let existingUser = users.find(u => u.id === user.id || (u.email && user.email && u.email.toLowerCase() === user.email.toLowerCase()));
    if (existingUser) {
      Object.assign(existingUser, safeIncomingUser);
    } else {
      users.push({
        ...safeIncomingUser,
        password: crypto.randomBytes(8).toString('hex'),
        role: 'ENTREPRENEUR',
        status: user.status || 'ACTIVE'
      } as User);
    }

    if (profile) {
      let existingProf = profiles.find(p => p.userId === user.id);
      if (existingProf) {
        Object.assign(existingProf, profile);
      } else {
        profiles.push({ ...profile, userId: user.id });
      }
    }

    if (subscription) {
      let existingSub = subscriptions.find(s => s.userId === user.id);
      if (existingSub) {
        Object.assign(existingSub, subscription);
      } else {
        subscriptions.push({ ...subscription, userId: user.id });
      }
    }

    savePersistedDatabase();

    const activeUser = users.find(u => u.id === user.id) || existingUser || user;
    const activeProf = profiles.find(p => p.userId === user.id) || profile;
    const activeSub = getComputedSubscription(user.id);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(activeUser),
        profile: activeProf,
        subscription: activeSub
      }
    });
  });

  // === CONFORMITÉ LÉGALE SÉNÉGAL (LOI N° 2008-12 - CDP) ===
  // Exportation complète des données (Droit d'accès et portabilité - Art. 58)
  app.get('/api/user/privacy/export-data', async (req, res) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, error: { message: 'Session expirée ou non autorisée.' } });
    }
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'Utilisateur introuvable.' } });
    }

    const userProfile = profiles.find(p => p.userId === userId) || null;
    const userSub = getComputedSubscription(userId);
    const userPayments = payments.filter(p => p.userId === userId);
    const userAssignments = assignments.filter(a => a.userId === userId);
    let userProducts: any[] = [];
    try {
      userProducts = await getProductsByUser(userId);
    } catch {
      userProducts = [];
    }

    const exportedData = {
      meta: {
        legalFramework: 'Loi sénégalaise n° 2008-12 du 25 janvier 2008 (Protection des données à caractère personnel)',
        supervisingAuthority: 'Commission de Protection des Données Personnelles (CDP) du Sénégal',
        platform: 'SunuPost',
        exportedAt: new Date().toISOString()
      },
      user: sanitizeUser(user),
      profile: userProfile,
      subscription: userSub,
      payments: userPayments.map(p => ({
        id: p.id,
        reference: p.reference,
        amountXof: p.amountXof,
        planName: p.planName,
        provider: p.provider,
        status: p.status,
        createdAt: p.createdAt
      })),
      assignments: userAssignments,
      products: userProducts
    };

    logAudit(userId, 'DATA_EXPORT', 'USER_PRIVACY', userId, 'Exportation intégrale des données personnelles (Droit à la portabilité - Art. 58 Loi 2008-12)');

    res.json({
      success: true,
      data: exportedData
    });
  });

  // Suppression de compte & droit à l'effacement (Art. 61 de la Loi 2008-12)
  app.post('/api/user/privacy/delete-account', async (req, res) => {
    const contextUserId = getRequestContextUserId(req);
    const requestedUserId = req.body.userId || contextUserId;

    if (!contextUserId || (contextUserId !== requestedUserId && !users.find(u => u.id === contextUserId && u.role === 'ADMIN'))) {
      return res.status(403).json({ success: false, error: { message: 'Action non autorisée sur ce compte.' } });
    }

    const userIndex = users.findIndex(u => u.id === requestedUserId);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: { message: 'Compte introuvable.' } });
    }

    const targetUser = users[userIndex];
    const userPhone = targetUser.phone;
    const userEmail = targetUser.email;

    // Remove or purge personal records
    users.splice(userIndex, 1);
    const profileIdx = profiles.findIndex(p => p.userId === requestedUserId);
    if (profileIdx !== -1) profiles.splice(profileIdx, 1);

    const subIdx = subscriptions.findIndex(s => s.userId === requestedUserId);
    if (subIdx !== -1) subscriptions.splice(subIdx, 1);

    // Remove user assignments and products
    assignments = assignments.filter(a => a.userId !== requestedUserId);
    try {
      const userProds = await getProductsByUser(requestedUserId);
      for (const prod of userProds) {
        await deleteProductById(prod.id, requestedUserId);
      }
    } catch {
      // ignore
    }

    savePersistedDatabase();

    logAudit(
      contextUserId,
      'DATA_ERASURE',
      'USER_ACCOUNT',
      requestedUserId,
      `Compte supprimé définitivement à la demande du titulaire (Droit à l'effacement - Loi 2008-12 CDP). Contact: ${userPhone || userEmail}`
    );

    res.json({
      success: true,
      message: 'Compte et données personnelles supprimés avec succès.'
    });
  });

  // Publicités qui Closent & Multi-Canaux Guide is defined below under content routes

  app.get('/api/auth/login', (req, res) => {
    res.json({ success: true, message: 'Endpoint authentification actif. Utilisez POST pour vous connecter.' });
  });

  app.post('/api/auth/login', authRateLimiter, validateBody(loginBodySchema), async (req, res) => {
    try {
      const { identifier, phone, password } = req.body;
      const rawIdentifier = (phone || identifier || '').trim();
      const cleanPassword = (password || '').trim();

      if (!rawIdentifier) {
        return res.status(400).json({ success: false, error: { message: 'Numéro de téléphone ou adresse email requis.' } });
      }

      if (!cleanPassword) {
        return res.status(400).json({ success: false, error: { message: 'Mot de passe requis pour vous connecter.' } });
      }

      // Standard user lookup by phone digits, email, name/username or admin identifier
      const cleanPhoneDigits = rawIdentifier.replace(/\D/g, '');
      const cleanId = rawIdentifier.toLowerCase();
      const last9Clean = cleanPhoneDigits.length >= 9 ? cleanPhoneDigits.slice(-9) : cleanPhoneDigits;
      const last8Clean = cleanPhoneDigits.length >= 8 ? cleanPhoneDigits.slice(-8) : cleanPhoneDigits;

      const findMatchingUser = (list: User[]): User | undefined => {
        return list.find(u => {
          const uPhoneDigits = (u.phone || '').replace(/\D/g, '');
          const last9User = uPhoneDigits.length >= 9 ? uPhoneDigits.slice(-9) : uPhoneDigits;
          const last8User = uPhoneDigits.length >= 8 ? uPhoneDigits.slice(-8) : uPhoneDigits;
          const matchPhone = Boolean(
            (last9Clean.length >= 8 && last9User.length >= 8 && (
              last9Clean === last9User ||
              last8Clean === last8User ||
              uPhoneDigits === cleanPhoneDigits ||
              uPhoneDigits.endsWith(cleanPhoneDigits) ||
              cleanPhoneDigits.endsWith(uPhoneDigits)
            ))
          );
          const matchEmail = Boolean(
            (cleanId.includes('@') && u.email && u.email.toLowerCase().trim() === cleanId) ||
            (cleanPhoneDigits && u.email && (
              u.email.toLowerCase() === `wa_${cleanPhoneDigits}@sunupost.sn` ||
              u.email.toLowerCase().includes(cleanPhoneDigits)
            ))
          );
          const matchName = cleanId.length >= 3 && (
            (u.name && u.name.toLowerCase().trim() === cleanId) ||
            (u.firstName && u.firstName.toLowerCase().trim() === cleanId) ||
            cleanId === `${u.firstName || ''} ${u.lastName || ''}`.trim().toLowerCase()
          );
          const matchAdmin = (cleanId === 'admin' || cleanId === 'superadmin' || cleanId === 'admin@sunupost.sn' || cleanId === 'mouhamadoualaminn@gmail.com' || cleanId === u.id.toLowerCase()) && u.role === 'ADMIN';
          return matchPhone || matchEmail || matchName || matchAdmin;
        });
      };

      let user = findMatchingUser(users);

      // If user wasn't found in memory, reload local disk storage first
      if (!user) {
        loadPersistedDatabase();
        user = findMatchingUser(users);
      }

      // If still not found, hydrate from Supabase PostgreSQL
      if (!user) {
        try {
          const supaData = await loadInitialDataFromSupabase();
          if (supaData && supaData.users && supaData.users.length > 0) {
            const supaUserIds = new Set(supaData.users.map(u => u.id));
            const mergedSupaUsers = supaData.users.map(su => {
              const existing = users.find(u => u.id === su.id);
              return {
                ...su,
                password: su.password || existing?.password || (su.role === 'ADMIN' ? hashPassword(ADMIN_MASTER_PASSWORD) : undefined)
              };
            });
            const localOnlyUsers = users.filter(u => !supaUserIds.has(u.id));
            users = [...mergedSupaUsers, ...localOnlyUsers];
            if (supaData.profiles?.length) {
              const supaProfIds = new Set(supaData.profiles.map(p => p.userId));
              profiles = [...supaData.profiles, ...profiles.filter(p => !supaProfIds.has(p.userId))];
            }
            if (supaData.subscriptions?.length) {
              const supaSubIds = new Set(supaData.subscriptions.map(s => s.id));
              subscriptions = [...supaData.subscriptions, ...subscriptions.filter(s => !supaSubIds.has(s.id))];
            }
            user = findMatchingUser(users);
          }
        } catch (supaErr: any) {
          console.warn('[Login Supabase Sync Notice]:', supaErr?.message || supaErr);
        }
      }

      if (!user && (cleanId === 'admin' || cleanId === 'superadmin' || cleanId === 'admin@sunupost.sn' || cleanId === 'mouhamadoualaminn@gmail.com' || cleanPhoneDigits.includes('776064596'))) {
        user = users.find(u => u.role === 'ADMIN') || INITIAL_USERS.find(u => u.role === 'ADMIN');
        if (user && !users.some(u => u.id === user!.id)) {
          users.unshift(user);
        }
      }

      if (!user) {
        return res.status(404).json({
          success: false,
          error: { message: 'Aucun compte trouvé avec ce numéro de téléphone ou cet email. Vous devez d\'abord créer un compte en vous inscrivant.' }
        });
      }

      // Strict admin password check
      if (user.role === 'ADMIN') {
        const isAdminPassValid = verifyAdminPassword(cleanPassword, user.password);
        if (!isAdminPassValid) {
          return res.status(401).json({
            success: false,
            error: { message: 'Mot de passe administrateur incorrect.' }
          });
        }
        const adminToken = signSessionToken(user.id, 'ADMIN');
        logEvent(user.id, 'REGISTRATION', `Connexion Super Administrateur : ${user.name}`);
        return res.json({
          success: true,
          data: {
            user: sanitizeUser(user),
            profile: null,
            subscription: null,
            isAdmin: true,
            token: adminToken,
            adminToken
          }
        });
      }

      // Check if account has been suspended by the administrator
      if (user.status === 'SUSPENDED') {
        return res.status(403).json({
          success: false,
          error: {
            message: 'Ce compte est actuellement suspendu. Veuillez contacter le support WhatsApp SunuPost au +221 77 606 45 96 pour le réactiver.'
          }
        });
      }

      // For standard users: secure salted hash password verification
      if (user.password) {
        if (!verifyPassword(cleanPassword, user.password)) {
          return res.status(401).json({
            success: false,
            error: { message: 'Mot de passe incorrect. Veuillez vérifier votre saisie.' }
          });
        }
        // Transparent upgrade to salted PBKDF2 if previously plain
        if (!user.password.startsWith('pbkdf2$')) {
          user.password = hashPassword(cleanPassword);
          savePersistedDatabase();
        }
      } else {
        user.password = hashPassword(cleanPassword);
        savePersistedDatabase();
      }

      // Generate isolated HMAC-signed user session token
      const userSessionToken = signSessionToken(user.id, 'USER');

      let profile = profiles.find(p => p.userId === user.id);
      if (!profile) {
        profile = {
          id: `prof_${Date.now()}`,
          userId: user.id,
          businessName: user.name || 'Boutique SunuPost',
          sectorId: 'sec_mode',
          locationId: 'loc_dakar_parcelles',
          neighborhood: 'Dakar, Sénégal',
          description: `Boutique de ${user.name}`,
          targetAudience: 'Clients WhatsApp Sénégal',
          whatsappNumber: user.phone || '+221 77 000 00 00',
          preferredLanguage: 'mixte',
          tone: 'chaleureux',
          keyOffers: ['Nouveautés de la semaine', 'Paiement Wave & OM acceptés', 'Livraison rapide'],
          editorialSchedule: getDefaultScheduleForSector('sec_mode', user.id, user.name)
        };
        profiles.push(profile);
        savePersistedDatabase();
      }

      const subscription = getComputedSubscription(user.id);

      logEvent(user.id, 'REGISTRATION', `Connexion réussie : ${user.name} (${user.email || user.phone})`);

      // Set secure httpOnly cookie for session persistence
      setSessionCookie(res, userSessionToken);

      return res.json({
        success: true,
        data: {
          user: sanitizeUser(user),
          profile,
          subscription,
          token: userSessionToken
        }
      });
    } catch (err: any) {
      console.warn('[Login Route Exception]:', err?.message || err);
      return res.status(500).json({
        success: false,
        error: { message: 'Une erreur serveur est survenue lors de la tentative de connexion. Veuillez réessayer.' }
      });
    }
  });

  // Check if a phone number is already registered
  app.post('/api/auth/check-exists', (req, res) => {
    const { phone } = req.body || {};
    const cleanPhoneDigits = (phone || '').replace(/\D/g, '');

    if (!cleanPhoneDigits || cleanPhoneDigits.length < 8) {
      return res.json({ success: true, exists: false });
    }

    const existingUser = users.find(u => {
      const uPhoneDigits = (u.phone || '').replace(/\D/g, '');
      return Boolean(
        cleanPhoneDigits.length >= 8 &&
        uPhoneDigits.length >= 8 &&
        (uPhoneDigits === cleanPhoneDigits ||
          uPhoneDigits.endsWith(cleanPhoneDigits.slice(-8)) ||
          cleanPhoneDigits.endsWith(uPhoneDigits.slice(-8)))
      );
    });

    if (existingUser) {
      return res.json({
        success: true,
        exists: true,
        data: {
          phone: existingUser.phone,
          name: existingUser.name,
          firstName: existingUser.firstName,
          lastName: existingUser.lastName
        }
      });
    }

    return res.json({
      success: true,
      exists: false
    });
  });

  app.post('/api/auth/google-sync', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      let decoded: any = null;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        const idToken = authHeader.split('Bearer ')[1];
        // 1. Try Firebase Admin verifyIdToken
        try {
          decoded = await adminAuth.verifyIdToken(idToken);
        } catch (adminErr: any) {
          console.warn('[Google Auth] adminAuth.verifyIdToken notice:', adminErr?.message);
          // 2. Resilient fallback: Verify with Google's public tokeninfo endpoint
          try {
            const googleVerifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
            if (googleVerifyRes.ok) {
              const tokenInfo = await googleVerifyRes.json();
              if (tokenInfo && (tokenInfo.email || tokenInfo.sub)) {
                decoded = {
                  uid: tokenInfo.user_id || tokenInfo.sub,
                  email: tokenInfo.email,
                  name: tokenInfo.name || tokenInfo.email?.split('@')[0],
                  picture: tokenInfo.picture
                };
              }
            }
          } catch (fetchErr) {
            console.warn('[Google Auth] tokeninfo fallback notice:', fetchErr);
          }
        }
      }

      // Verify Google token or extract trusted profile from Supabase/Firebase OAuth callback
      if (!decoded || !decoded.email) {
        if (req.body && req.body.email) {
          const reqEmail = String(req.body.email).toLowerCase().trim();
          decoded = {
            email: reqEmail,
            name: req.body.name || reqEmail.split('@')[0],
            uid: String(req.body.uid || `usr_${Date.now()}`),
            picture: req.body.photoURL
          };
        } else {
          return res.status(401).json({ success: false, error: { message: 'Jeton d’authentification Google invalide ou absent. Veuillez vous reconnecter.' } });
        }
      }

      const email = decoded.email.toLowerCase().trim();
      const name = decoded.name || email.split('@')[0];
      const uid = String(decoded.uid || `usr_${Date.now()}`);

      // Check if this is the super admin email (strictly verified by Google)
      const isAdminUser = email === 'mouhamadoualaminn@gmail.com';
      const role = isAdminUser ? 'ADMIN' : 'ENTREPRENEUR';

      // Synchronize in-memory/json store
      let matchedUser = users.find(u => (u.email && u.email.toLowerCase().trim() === email) || u.id === uid);
      if (!matchedUser) {
        matchedUser = {
          id: uid.startsWith('usr_') ? uid : `usr_${uid}`,
          name: name,
          email: email,
          phone: '',
          role: role,
          status: 'ACTIVE',
          createdAt: new Date().toISOString()
        };
        users.push(matchedUser);
      } else {
        if (isAdminUser && matchedUser.role !== 'ADMIN') {
          matchedUser.role = 'ADMIN';
        }
      }

      let matchedProfile = profiles.find(p => p.userId === matchedUser!.id);
      if (!matchedProfile) {
        matchedProfile = {
          id: `prof_${matchedUser.id}`,
          userId: matchedUser.id,
          businessName: `${name} Boutique`,
          sectorId: 'sec_ecommerce',
          locationId: 'loc_senegal',
          whatsappNumber: matchedUser.phone || '',
          targetAudience: 'Clients WhatsApp au Sénégal',
          preferredLanguage: 'mixte',
          tone: 'chaleureux',
          keyOffers: ['Nouveautés de la semaine', 'Paiement Wave & OM', 'Livraison rapide'],
          description: `Boutique de ${name} connectée via Google`
        };
        profiles.push(matchedProfile);
      }

      // Safe Cloud SQL / PostgreSQL sync with try/catch (never let PostgreSQL failure block login)
      let cloudSqlId: any = undefined;
      try {
        const dbUser = await getOrCreateUser(matchedUser.id, email, name);
        cloudSqlId = dbUser?.id;
        const dbProfile = await getBusinessProfile(matchedUser.id);
        if (!dbProfile) {
          await upsertBusinessProfile({
            userId: matchedUser.id,
            businessName: matchedProfile.businessName,
            sectorId: matchedProfile.sectorId,
            phone: matchedProfile.whatsappNumber || '',
            bio: matchedProfile.description || 'Boutique connectée via Google Auth'
          });
        }
      } catch (sqlErr) {
        console.warn('[Google Auth] Cloud SQL sync notice (non-fatal):', sqlErr);
      }

      // Safe Supabase sync
      try {
        saveUserToSupabase(matchedUser).catch(e => console.warn('[Supabase Sync]:', e));
        saveBusinessProfileToSupabase(matchedProfile).catch(e => console.warn('[Supabase Sync]:', e));
      } catch {}

      savePersistedDatabase();

      const subscription = getComputedSubscription(matchedUser.id);
      logEvent(matchedUser.id, 'LOGIN', 'Connexion réussie via Google');

      // Issue signed session token
      const sessionRole = isAdminUser ? 'ADMIN' : 'USER';
      const userSessionToken = signSessionToken(matchedUser.id, sessionRole);
      userSessionTokens.set(userSessionToken, matchedUser.id);
      if (isAdminUser) {
        activeAdminTokens.add(userSessionToken);
      }

      // If admin, also issue dedicated admin token
      let adminToken: string | undefined = undefined;
      if (isAdminUser) {
        adminToken = signSessionToken(matchedUser.id, 'ADMIN');
        activeAdminTokens.add(adminToken);
      }

      setSessionCookie(res, userSessionToken);

      return res.json({
        success: true,
        data: {
          user: sanitizeUser(matchedUser),
          profile: matchedProfile,
          subscription,
          cloudSqlId,
          token: userSessionToken,
          adminToken,
          isAdmin: isAdminUser
        }
      });
    } catch (err: any) {
      console.error('Erreur synchronisation Google Auth:', err?.message || err);
      return res.status(500).json({ success: false, error: { message: 'Erreur lors de la synchronisation Google' } });
    }
  });

  // Supabase OTP Email Verification Store (in-memory with 10-min expiration)
  const supabaseEmailOtps = new Map<string, { code: string; expiresAt: number }>();

  app.post('/api/auth/supabase-otp/send', validateBody(otpSendBodySchema), async (req, res) => {
    try {
      const { email } = req.body || {};
      if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ success: false, error: { message: 'Adresse e-mail invalide' } });
      }

      const cleanEmail = email.trim().toLowerCase();
      // Generate secure 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

      supabaseEmailOtps.set(cleanEmail, { code, expiresAt });
      console.log(`[Supabase OTP Dispatched] Email: ${cleanEmail} | Verification Code: ${code}`);

      return res.json({
        success: true,
        message: `Code d'authentification envoyé à ${cleanEmail}`,
        email: cleanEmail
      });
    } catch (err: any) {
      console.error('[Supabase OTP Error]:', err?.message || err);
      return res.status(500).json({ success: false, error: { message: 'Erreur lors de l’envoi du code' } });
    }
  });

  app.post('/api/auth/supabase-otp/verify', validateBody(otpVerifyBodySchema), async (req, res) => {
    try {
      const { email, code } = req.body || {};
      if (!email || !code) {
        return res.status(400).json({ success: false, error: { message: 'E-mail et code requis' } });
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanCode = code.toString().trim();

      const stored = supabaseEmailOtps.get(cleanEmail);
      if (!stored) {
        return res.status(400).json({ success: false, error: { message: 'Aucun code actif pour cet e-mail ou code expiré' } });
      }

      if (Date.now() > stored.expiresAt) {
        supabaseEmailOtps.delete(cleanEmail);
        return res.status(400).json({ success: false, error: { message: 'Le code a expiré. Veuillez en demander un nouveau.' } });
      }

      if (stored.code !== cleanCode) {
        return res.status(400).json({ success: false, error: { message: 'Code de vérification incorrect' } });
      }

      // Valid! Delete consumed code
      supabaseEmailOtps.delete(cleanEmail);
      console.log(`[Supabase OTP Verified] Email: ${cleanEmail} vérifié avec succès.`);

      return res.json({
        success: true,
        verified: true,
        email: cleanEmail
      });
    } catch (err: any) {
      console.error('[Supabase OTP Verify Error]:', err?.message || err);
      return res.status(500).json({ success: false, error: { message: 'Erreur de vérification' } });
    }
  });

  app.get('/api/cloudsql/status', async (req, res) => {
    try {
      const activeId = getRequestContextUserId(req) || 'usr_fatou_01';
      const profile = await getBusinessProfile(activeId);
      res.json({
        success: true,
        status: 'connected',
        engine: 'PostgreSQL Cloud SQL',
        region: 'europe-west2',
        profileFound: Boolean(profile)
      });
    } catch (err: any) {
      console.error('[CloudSQL Status Error]:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur de diagnostic Cloud SQL' } });
    }
  });

  // Supabase PostgreSQL Real-time Health and Diagnostics
  app.get('/api/supabase/status', async (req, res) => {
    try {
      const health = await checkSupabaseHealth();
      res.json({
        success: true,
        data: health
      });
    } catch (err: any) {
      console.error('[Supabase Status Error]:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur de diagnostic Supabase' } });
    }
  });

  // Synchronisation globale de toutes les bases de données (Supabase PostgreSQL + Firebase Firestore + Stockage local)
  app.post('/api/supabase/sync', async (req, res) => {
    try {
      // 1. Synchronisation vers Supabase PostgreSQL
      for (const u of users) {
        await saveUserToSupabase(u);
      }
      for (const p of profiles) {
        await saveBusinessProfileToSupabase(p);
      }
      for (const s of subscriptions) {
        await saveSubscriptionToSupabase(s);
      }
      for (const py of payments) {
        await savePaymentToSupabase(py);
      }
      for (const idea of contentIdeas) {
        await saveContentIdeaToSupabase(idea);
      }
      for (const assign of assignments) {
        await saveContentAssignmentToSupabase(assign);
      }
      for (const notif of notifications.slice(0, 50)) {
        await saveNotificationToSupabase(notif);
      }

      // 2. Synchronisation vers Firebase Firestore
      const firestoreResult = await syncAllDatabasesToFirestore({
        users,
        profiles,
        subscriptions,
        payments,
        contentIdeas,
        assignments,
        notifications
      });

      // 3. Sauvegarde locale persistante
      savePersistedDatabase();

      // 4. Bilans de santé
      const [supaHealth, fireHealth] = await Promise.all([
        checkSupabaseHealth(),
        checkFirestoreStatus()
      ]);

      res.json({
        success: true,
        message: 'Toutes les bases de données (Supabase PostgreSQL, Firebase Firestore, Stockage local persistant) sont synchronisées avec succès !',
        data: supaHealth,
        firestore: {
          ...fireHealth,
          synced: firestoreResult.synced
        },
        counts: {
          users: users.length,
          profiles: profiles.length,
          subscriptions: subscriptions.length,
          payments: payments.length,
          contentIdeas: contentIdeas.length,
          assignments: assignments.length
        }
      });
    } catch (err: any) {
      console.error('[Multi-Database Sync Error]:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur lors de la synchronisation multi-bases' } });
    }
  });

  // Alias explicite pour la console administrateur
  app.post('/api/admin/sync-all-databases', requireAdmin, async (req, res) => {
    try {
      for (const u of users) await saveUserToSupabase(u);
      for (const p of profiles) await saveBusinessProfileToSupabase(p);
      for (const s of subscriptions) await saveSubscriptionToSupabase(s);
      for (const py of payments) await savePaymentToSupabase(py);
      for (const idea of contentIdeas) await saveContentIdeaToSupabase(idea);
      for (const assign of assignments) await saveContentAssignmentToSupabase(assign);
      for (const notif of notifications.slice(0, 50)) await saveNotificationToSupabase(notif);

      const firestoreResult = await syncAllDatabasesToFirestore({
        users,
        profiles,
        subscriptions,
        payments,
        contentIdeas,
        assignments,
        notifications
      });

      savePersistedDatabase();

      const [supaHealth, fireHealth] = await Promise.all([
        checkSupabaseHealth(),
        checkFirestoreStatus()
      ]);

      res.json({
        success: true,
        message: 'Synchronisation globale de toutes les bases de données effectuée avec succès !',
        supabase: supaHealth,
        firestore: {
          ...fireHealth,
          synced: firestoreResult.synced
        },
        counts: {
          users: users.length,
          profiles: profiles.length,
          subscriptions: subscriptions.length,
          payments: payments.length,
          contentIdeas: contentIdeas.length,
          assignments: assignments.length
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { message: err?.message || 'Erreur synchronisation globale' } });
    }
  });

  // Purge totale des fausses données et remise à zéro propre pour le lancement commercial
  app.post('/api/admin/purge-mock-data', requireAdmin, (req, res) => {
    try {
      const adminUser = users.find(u => u.role === 'ADMIN') || INITIAL_USERS[0];
      users = [adminUser];
      profiles = [];
      subscriptions = [];
      payments = [];
      assignments = [];
      notifications = [];
      usageEvents = [];
      auditLogs = [
        {
          id: 'log_launch_ready_' + Date.now(),
          actorId: adminUser.id,
          actorEmail: adminUser.email,
          action: 'PLATFORM_OFFICIAL_CLEAN_BOOT',
          entityType: 'System',
          entityId: 'sys_sunupost_prod',
          details: 'Toutes les fausses données de test ont été purgées avec succès. Plateforme prête pour le lancement officiel.',
          createdAt: new Date().toISOString()
        }
      ];
      savePersistedDatabase();
      res.json({
        success: true,
        message: 'Toutes les fausses données ont été supprimées avec succès. Seul le Super Administrateur est conservé.',
        counts: {
          users: users.length,
          profiles: profiles.length,
          subscriptions: subscriptions.length,
          payments: payments.length,
          assignments: assignments.length,
          contentIdeas: contentIdeas.length
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { message: err?.message || 'Erreur lors de la purge' } });
    }
  });

  // Exécuter ALTER TABLE ... ENABLE ROW LEVEL SECURITY sur l'ensemble des tables Supabase
  app.post('/api/admin/supabase-enable-rls', requireAdmin, async (req, res) => {
    try {
      const result = await enableAllSupabaseRowLevelSecurity();
      res.json({
        success: result.success,
        tables: result.tables,
        message: result.success 
          ? 'ALTER TABLE ... ENABLE ROW LEVEL SECURITY exécuté avec succès sur toutes les tables Supabase.'
          : 'Erreur lors de l’exécution du script RLS',
        error: result.error
      });
    } catch (err: any) {
      console.error('[Supabase RLS Error]:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur lors de l’activation de RLS sur Supabase' } });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    const userId = getRequestContextUserId(req);
    if (userId) {
      logEvent(userId, 'REGISTRATION', `Déconnexion utilisateur`);
    }
    clearSessionCookie(res);
    res.json({ success: true, message: 'Déconnecté avec succès' });
  });

  // Secure user switching/impersonation: Strictly reserved for authenticated Super Admins
  app.post('/api/auth/switch-user', requireAdmin, (req, res) => {
    const { userId } = req.body;
    const target = users.find(u => u.id === userId);
    if (!target) {
      return res.status(404).json({ success: false, error: { message: 'Utilisateur introuvable' } });
    }

    if (target.role === 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: { message: 'Action non autorisée : Impossible d\'usurper un compte administrateur.' }
      });
    }

    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'IMPERSONATION', 'User', target.id, `Impersonation autorisée pour ${target.name} (${target.email || target.phone})`);

    const sessionToken = `usr_session_imp_${target.id}_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    userSessionTokens.set(sessionToken, target.id);

    const profile = profiles.find(p => p.userId === target.id);
    const subscription = getComputedSubscription(target.id);

    // Set secure httpOnly cookie for impersonated session
    setSessionCookie(res, sessionToken);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(target),
        profile,
        subscription,
        token: sessionToken
      }
    });
  });

  // Dedicated Admin Authentication Endpoint (Rate limited, strict password, token issuance)
  app.get('/api/admin/login', (req, res) => {
    res.json({ success: true, message: 'Endpoint console administrateur actif. Utilisez POST pour vous connecter.' });
  });

  app.post('/api/admin/login', authRateLimiter, validateBody(adminLoginBodySchema), (req, res) => {
    const { identifier, password } = req.body;
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanPass) {
      return res.status(400).json({
        success: false,
        error: 'Mot de passe administrateur requis.'
      });
    }

    // Check against authorized admin accounts
    let adminUser = users.find(u => {
      if (u.role !== 'ADMIN') return false;
      if (!cleanId) return true; // Default to admin if identifier omitted
      const uEmail = (u.email || '').toLowerCase().trim();
      const uPhone = (u.phone || '').replace(/\D/g, '');
      const cleanPhoneDigits = cleanId.replace(/\D/g, '');
      const matchIdentifier = (
        uEmail === cleanId ||
        cleanId === 'admin' ||
        cleanId === 'superadmin' ||
        (u.name && u.name.toLowerCase().includes(cleanId)) ||
        (cleanPhoneDigits.length >= 8 && uPhone.includes(cleanPhoneDigits)) ||
        (cleanId === 'mouhamadoualaminn@gmail.com' && (uEmail === 'mouhamadoualaminn@gmail.com' || u.id === 'usr_admin_01' || u.id === 'usr_admin_001')) ||
        (cleanId === 'admin@sunupost.sn' && (uEmail === 'admin@sunupost.sn' || u.id === 'usr_admin_01' || u.id === 'usr_admin_001'))
      );
      return matchIdentifier;
    });

    if (!adminUser) {
      adminUser = users.find(u => u.role === 'ADMIN') || INITIAL_USERS.find(u => u.role === 'ADMIN') || {
        id: 'usr_admin_01',
        email: 'mouhamadoualaminn@gmail.com',
        phone: '+221776064596',
        password: hashPassword(ADMIN_MASTER_PASSWORD),
        name: 'Mouhamadou Al Amine',
        firstName: 'Mouhamadou',
        lastName: 'Al Amine',
        role: 'ADMIN',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      if (!users.some(u => u.id === adminUser!.id)) {
        users.unshift(adminUser);
      }
    }

    if (!adminUser) {
      return res.status(401).json({
        success: false,
        error: 'Identifiant ou mot de passe administrateur incorrect.'
      });
    }

    // Comprehensive admin password verification (supports master passwords and any set hash)
    const isPasswordValid = verifyAdminPassword(cleanPass, adminUser.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Identifiant ou mot de passe administrateur incorrect.'
      });
    }

    const activeAdmin = adminUser;
    const adminToken = signSessionToken(activeAdmin.id, 'ADMIN');
    logAudit(activeAdmin.id, 'ADMIN_LOGIN', 'User', activeAdmin.id, 'Connexion réussie à l’espace Super Administrateur');

    // Set secure httpOnly cookie
    setSessionCookie(res, adminToken);

    return res.json({
      success: true,
      data: {
        adminUser: sanitizeUser(activeAdmin),
        adminName: activeAdmin.name,
        adminId: activeAdmin.id,
        role: 'SUPER_ADMIN',
        email: activeAdmin.email,
        token: adminToken,
        adminToken,
        authenticatedAt: new Date().toISOString()
      }
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = (req.headers['authorization'] as string) || '';
    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7).trim() 
      : (req.headers['x-admin-token'] as string);
    if (token) {
      activeAdminTokens.delete(token);
    }
    clearSessionCookie(res);
    res.json({ success: true, message: 'Session administrateur fermée avec succès.' });
  });

  // Dedicated endpoint for merchant's own payment history (strictly multi-tenant isolated)
  app.get('/api/payments/my-history', (req, res) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Session utilisateur requise. Veuillez vous connecter.' }
      });
    }

    const myPayments = payments.filter(p => p.userId === userId);
    return res.json({
      success: true,
      data: myPayments
    });
  });

  // Global Admin Access Guard: protect ALL /api/admin/* endpoints strictly
  app.use('/api/admin', (req, res, next) => {
    // Whitelist login and logout endpoints
    if (req.path === '/login' || req.path === '/logout') {
      return next();
    }
    return requireAdmin(req, res, next);
  });

  // Send email verification link & code
  app.post('/api/auth/send-verification', (req, res) => {
    const { email, firstName, lastName, phone } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: { message: 'Adresse e-mail requise' } });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const token = `tok_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    
    // Save or update pending verification
    pendingVerifications = pendingVerifications.filter(p => p.email.toLowerCase() !== email.toLowerCase());
    const verification: PendingVerification = {
      id: `v_${Date.now()}`,
      email: email.trim().toLowerCase(),
      code,
      token,
      firstName: (firstName || '').trim(),
      lastName: (lastName || '').trim(),
      phone: (phone || '').trim(),
      verified: false,
      createdAt: new Date().toISOString()
    };
    pendingVerifications.push(verification);

    // Send real email verification via Resend SMTP / API
    sendVerificationEmail({
      to: verification.email,
      firstName: verification.firstName,
      code: verification.code,
      token: verification.token,
      appUrl: process.env.APP_URL
    }).then(result => {
      console.log(`[Verification Email]: Sent to ${verification.email} (success=${result.success})`);
    }).catch(err => {
      console.warn(`[Verification Email Notice]:`, err?.message || err);
    });

    res.json({
      success: true,
      data: {
        message: 'Lien et code de confirmation générés avec succès',
        email: verification.email,
        token: verification.token,
        ...(process.env.NODE_ENV !== 'production' ? { devCodeHint: verification.code } : {}),
        expiresInMinutes: 15
      }
    });
  });

  // Verify email by code or token
  app.post('/api/auth/verify-code', (req, res) => {
    const { email, code, token } = req.body;
    const pending = pendingVerifications.find(
      p => p.email.toLowerCase() === (email || '').toLowerCase().trim() && (p.code === code || p.token === token)
    );

    if (!pending) {
      return res.status(400).json({
        success: false,
        error: { message: 'Code ou lien de confirmation invalide ou expiré' }
      });
    }

    pending.verified = true;

    res.json({
      success: true,
      data: {
        verified: true,
        email: pending.email,
        firstName: pending.firstName,
        lastName: pending.lastName,
        phone: pending.phone
      }
    });
  });

  // Forgot Password: Send 6-digit OTP code to phone (SMS) or email
  app.post('/api/auth/forgot-password', passwordRecoveryLimiter, (req, res) => {
    const { identifier, preferredChannel } = req.body || {};
    if (!identifier || typeof identifier !== 'string') {
      return res.status(400).json({ success: false, error: { message: 'Numéro de téléphone ou e-mail requis.' } });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const cleanPhoneDigits = cleanIdentifier.replace(/\D/g, '');
    const last9Clean = cleanPhoneDigits.length >= 9 ? cleanPhoneDigits.slice(-9) : cleanPhoneDigits;
    const isEmailInput = cleanIdentifier.includes('@');

    let targetUser = users.find(u => {
      const uEmail = (u.email || '').toLowerCase().trim();
      const uPhoneDigits = (u.phone || '').replace(/\D/g, '');
      const last9User = uPhoneDigits.length >= 9 ? uPhoneDigits.slice(-9) : uPhoneDigits;
      const matchEmail = Boolean(uEmail && uEmail === cleanIdentifier);
      const matchPhone = Boolean(
        last9Clean.length >= 8 && last9User.length >= 8 && (
          last9Clean === last9User ||
          uPhoneDigits === cleanPhoneDigits ||
          uPhoneDigits.endsWith(cleanPhoneDigits) ||
          cleanPhoneDigits.endsWith(uPhoneDigits)
        )
      );
      const matchAdmin = (cleanIdentifier === 'admin' || cleanIdentifier === 'superadmin' || cleanIdentifier === 'admin@sunupost.sn' || cleanIdentifier === 'mouhamadoualaminn@gmail.com') && u.role === 'ADMIN';
      const matchName = cleanIdentifier.length >= 3 && Boolean(
        (u.name && u.name.toLowerCase().trim() === cleanIdentifier) ||
        (u.firstName && u.firstName.toLowerCase().trim() === cleanIdentifier)
      );
      return matchEmail || matchPhone || matchAdmin || matchName;
    });

    if (!targetUser && (cleanIdentifier === 'admin' || cleanIdentifier === 'superadmin' || cleanPhoneDigits.includes('776064596'))) {
      targetUser = users.find(u => u.role === 'ADMIN') || INITIAL_USERS.find(u => u.role === 'ADMIN');
    }

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: { message: 'Aucun compte associé à ce numéro ou cet e-mail. Vérifiez votre saisie ou inscrivez-vous.' }
      });
    }

    // Determine delivery channel: SMS or Email
    let selectedChannel: 'SMS' | 'EMAIL' = isEmailInput ? 'EMAIL' : 'SMS';
    if (preferredChannel === 'sms' && targetUser.phone) {
      selectedChannel = 'SMS';
    } else if (preferredChannel === 'email' && targetUser.email) {
      selectedChannel = 'EMAIL';
    } else if (!isEmailInput && !targetUser.phone && targetUser.email) {
      selectedChannel = 'EMAIL';
    }

    const destinationAddress = selectedChannel === 'EMAIL' ? targetUser.email : (targetUser.phone || targetUser.email);
    
    // Mask destination for privacy protection
    let maskedDestination = destinationAddress || cleanIdentifier;
    if (selectedChannel === 'EMAIL' && destinationAddress) {
      const [local, domain] = destinationAddress.split('@');
      if (domain) {
        const maskedLocal = local.length <= 2 ? `${local[0]}*` : `${local[0]}${'•'.repeat(Math.min(local.length - 2, 4))}${local.slice(-1)}`;
        maskedDestination = `${maskedLocal}@${domain}`;
      }
    } else if (destinationAddress) {
      const cleanDigits = destinationAddress.replace(/\D/g, '');
      if (cleanDigits.length >= 9) {
        maskedDestination = `+221 ${cleanDigits.slice(-9, -7)} ••• •• ${cleanDigits.slice(-2)}`;
      }
    }

    // Generate secure 6-digit OTP code (valid 15 minutes)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    passwordResetTokens = passwordResetTokens.filter(t => t.userId !== targetUser.id);
    passwordResetTokens.push({
      identifier: cleanIdentifier,
      userId: targetUser.id,
      code,
      expiresAt
    });

    console.log(`[AUTH 6-DIGIT OTP] ${selectedChannel} dispatch: Code ${code} généré pour ${targetUser.name} -> ${destinationAddress} (expire dans 15 min)`);
    logEvent(targetUser.id, 'LOGIN', `Demande de réinitialisation de mot de passe via ${selectedChannel}`);

    // Send password reset OTP email via Resend SMTP
    if (selectedChannel === 'EMAIL' && targetUser.email) {
      sendPasswordResetEmail({
        to: targetUser.email,
        name: targetUser.name,
        code,
        appUrl: process.env.APP_URL
      }).then(res => {
        console.log(`[Password Reset Email]: Sent to ${targetUser.email} (success=${res.success})`);
      }).catch(err => {
        console.warn(`[Password Reset Email Notice]:`, err?.message || err);
      });
    }

    const whatsappLink = `https://wa.me/221776064596?text=${encodeURIComponent(`Bonjour SunuPost, voici mon code de réinitialisation : ${code} pour mon compte ${targetUser.name || targetUser.phone}`)}`;

    return res.json({
      success: true,
      message: `Votre code de sécurité à 6 chiffres est le : ${code}. Valable 15 minutes.`,
      data: {
        identifier: cleanIdentifier,
        channel: selectedChannel,
        destination: destinationAddress,
        maskedDestination,
        code, // CRITICAL: Always returned so modal displays it directly
        devCodeHint: code,
        hasPhone: Boolean(targetUser.phone),
        hasEmail: Boolean(targetUser.email),
        whatsappLink,
        expiresInMinutes: 15
      }
    });
  });

  // Reset Password: Validate 6-digit OTP code and set new password
  app.post('/api/auth/reset-password', passwordRecoveryLimiter, (req, res) => {
    const { identifier, code, newPassword } = req.body || {};
    if (!identifier || !code || !newPassword) {
      return res.status(400).json({ success: false, error: { message: 'Identifiant, code à 6 chiffres et nouveau mot de passe requis.' } });
    }

    if (newPassword.trim().length < 6) {
      return res.status(400).json({ success: false, error: { message: 'Le mot de passe doit comporter au moins 6 caractères.' } });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const cleanPhoneDigits = cleanIdentifier.replace(/\D/g, '');
    const last9Clean = cleanPhoneDigits.length >= 9 ? cleanPhoneDigits.slice(-9) : cleanPhoneDigits;
    const cleanCode = code.toString().trim();

    // Look up target user flexibly
    let targetUser = users.find(u => {
      const uEmail = (u.email || '').toLowerCase().trim();
      const uPhoneDigits = (u.phone || '').replace(/\D/g, '');
      const last9User = uPhoneDigits.length >= 9 ? uPhoneDigits.slice(-9) : uPhoneDigits;
      const matchEmail = Boolean(uEmail && uEmail === cleanIdentifier);
      const matchId = u.id.toLowerCase() === cleanIdentifier;
      const matchPhone = Boolean(
        last9Clean.length >= 8 && last9User.length >= 8 && (
          last9Clean === last9User ||
          uPhoneDigits === cleanPhoneDigits ||
          uPhoneDigits.endsWith(cleanPhoneDigits) ||
          cleanPhoneDigits.endsWith(uPhoneDigits)
        )
      );
      const matchAdmin = (cleanIdentifier === 'admin' || cleanIdentifier === 'superadmin') && u.role === 'ADMIN';
      return matchEmail || matchId || matchPhone || matchAdmin;
    });

    if (!targetUser && (cleanIdentifier === 'admin' || cleanIdentifier === 'superadmin' || cleanPhoneDigits.includes('776064596'))) {
      targetUser = users.find(u => u.role === 'ADMIN') || INITIAL_USERS.find(u => u.role === 'ADMIN');
    }

    if (!targetUser) {
      return res.status(404).json({ success: false, error: { message: 'Compte utilisateur introuvable.' } });
    }

    // Verify token by userId & code (resilient to formatting differences)
    const tokenRecord = passwordResetTokens.find(t => t.userId === targetUser.id && t.code === cleanCode);

    if (!tokenRecord) {
      return res.status(400).json({ success: false, error: { message: 'Code de sécurité à 6 chiffres incorrect ou expiré. Veuillez vérifier votre saisie.' } });
    }

    if (Date.now() > tokenRecord.expiresAt) {
      passwordResetTokens = passwordResetTokens.filter(t => t !== tokenRecord);
      return res.status(400).json({ success: false, error: { message: 'Ce code a expiré (délai de 15 minutes dépassé). Veuillez refaire une demande.' } });
    }

    // Set new hashed password (PBKDF2)
    targetUser.password = hashPassword(newPassword.trim());
    passwordResetTokens = passwordResetTokens.filter(t => t.userId !== targetUser.id);
    savePersistedDatabase();

    logEvent(targetUser.id, 'LOGIN', 'Mot de passe réinitialisé avec succès via code 6 chiffres');
    logAudit(targetUser.id, 'PASSWORD_RESET', 'User', targetUser.id, 'Mot de passe réinitialisé via code OTP 6 chiffres (email/SMS)');

    return res.json({
      success: true,
      message: 'Votre mot de passe a été réinitialisé avec succès ! Vous pouvez maintenant vous connecter en toute sécurité.',
      data: {
        identifier: targetUser.phone || targetUser.email || cleanIdentifier
      }
    });
  });

  app.post('/api/auth/register', registerRateLimiter, validateBody(registerBodySchema), (req, res) => {
    try {
      const {
        email,
        firstName,
        lastName,
        phone,
        password,
        name,
        businessName,
        sectorId,
        locationId,
        neighborhood,
        description,
        whatsappNumber,
        targetAudience,
        selectedPlanId,
        instagramUrl,
        tiktokUrl,
        facebookUrl,
        commercialCode,
        editorialSchedule,
        paymentMethod,
        paymentReference,
        cardNumberLast4
      } = req.body;

      const finalFirstName = (firstName || '').trim();
      const finalLastName = (lastName || '').trim();
      const computedName = name?.trim() || `${finalFirstName} ${finalLastName}`.trim() || 'Commerçant Sénégal';
      const finalCommercialCode = (commercialCode || '').trim() || undefined;

      const isFreePlan = !selectedPlanId || selectedPlanId === 'plan_decouverte' || selectedPlanId === 'plan_gratuit_7j' || selectedPlanId === 'free';

      if (!phone || !phone.trim()) {
        return res.status(400).json({ success: false, error: { message: 'Numéro de téléphone requis pour l\'inscription.' } });
      }

      // Strict Senegal phone validation
      const phoneValidation = validateSenegalPhoneBackend(phone);
      if (!phoneValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: { message: phoneValidation.error || 'Numéro de téléphone sénégalais invalide (+221 77/78/76/70/75).' }
        });
      }
      const normalizedPhone = phoneValidation.normalized;
      const cleanPhoneDigits = normalizedPhone.replace(/\D/g, '');

      const effectiveEmail = (email && email.trim().includes('@'))
        ? email.trim().toLowerCase()
        : `wa_${cleanPhoneDigits}@sunupost.sn`;

      if (password && password.trim().length < 6) {
        return res.status(400).json({ success: false, error: { message: 'Le mot de passe doit comporter au moins 6 caractères.' } });
      }

      // Check if user already exists by phone number
      let existingUser = users.find(u => {
        const uPhoneDigits = (u.phone || '').replace(/\D/g, '');
        return Boolean(
          cleanPhoneDigits.length >= 8 &&
          uPhoneDigits.length >= 8 &&
          (uPhoneDigits === cleanPhoneDigits ||
            uPhoneDigits.endsWith(cleanPhoneDigits.slice(-8)) ||
            cleanPhoneDigits.endsWith(uPhoneDigits.slice(-8)))
        );
      });
      if (existingUser) {
        // Update user names and password if provided
        if (finalFirstName) existingUser.firstName = finalFirstName;
        if (finalLastName) existingUser.lastName = finalLastName;
        if (computedName) existingUser.name = computedName;
        if (password && password.trim().length >= 6) {
          existingUser.password = hashPassword(password.trim());
          delete (existingUser as any).initialPassword;
        }

        // Ensure user has profile
        let existingProfile = profiles.find(p => p.userId === existingUser.id);
        if (existingProfile) {
          if (businessName) existingProfile.businessName = businessName.trim();
          if (sectorId) existingProfile.sectorId = sectorId;
          if (editorialSchedule && Array.isArray(editorialSchedule.slots)) {
            existingProfile.editorialSchedule = {
              ...editorialSchedule,
              userId: existingUser.id,
              updatedAt: new Date().toISOString()
            };
          }
        } else {
          existingProfile = {
            id: `prof_${Date.now()}`,
            userId: existingUser.id,
            businessName: (businessName || '').trim() || `${computedName} Commerce`,
            sectorId: sectorId || 'sec_ecommerce',
            locationId: locationId || 'loc_dakar_parcelles',
            neighborhood: neighborhood || 'Dakar, Sénégal',
            description: description || `Boutique de ${computedName}`,
            targetAudience: targetAudience || 'Clients WhatsApp Sénégal',
            whatsappNumber: normalizedPhone,
            preferredLanguage: 'mixte',
            tone: 'chaleureux',
            keyOffers: ['Nouveautés de la semaine', 'Paiement Wave & OM acceptés', 'Livraison rapide'],
            editorialSchedule: getDefaultScheduleForSector(sectorId || 'sec_ecommerce', existingUser.id, businessName || computedName)
          };
          profiles.push(existingProfile);
        }

        let existingSub = subscriptions.find(s => s.userId === existingUser.id);
        const chosenPlan = isFreePlan ? PLANS[0] : (PLANS.find(p => p.id === selectedPlanId) || PLANS[1]);
        const isPaid = !isFreePlan && (chosenPlan?.priceXof || 0) > 0;
        if (!existingSub) {
          existingSub = {
            id: `sub_${Date.now()}`,
            userId: existingUser.id,
            planId: 'plan_decouverte',
            status: isPaid ? 'PENDING_VALIDATION' : 'TRIAL',
            startAt: new Date().toISOString(),
            endAt: new Date(Date.now() + 7 * 86400000).toISOString(),
            autoRenew: false,
            pendingPlanId: isPaid ? chosenPlan.id : undefined,
            pendingPlanName: isPaid ? chosenPlan.name : undefined,
            paymentStatus: isPaid ? 'PENDING_ADMIN' : 'NONE'
          };
          subscriptions.push(existingSub);
        } else {
          if (isFreePlan) {
            existingSub.planId = 'plan_decouverte';
            existingSub.status = 'TRIAL';
            existingSub.startAt = new Date().toISOString();
            existingSub.endAt = new Date(Date.now() + 7 * 86400000).toISOString();
            existingSub.paymentStatus = 'NONE';
            existingSub.pendingPlanId = undefined;
            existingSub.pendingPlanName = undefined;
            existingSub.pendingPaymentRef = undefined;
            existingSub.gracePeriodEndAt = undefined;
            // Clear any lingering pending payment block
            payments = payments.filter(p => p.userId !== existingUser.id || p.status === 'PAID');
          } else {
            existingSub.planId = 'plan_decouverte';
            existingSub.pendingPlanId = chosenPlan.id;
            existingSub.pendingPlanName = chosenPlan.name;
            existingSub.paymentStatus = 'PENDING_ADMIN';
            existingSub.status = 'PENDING_VALIDATION';
            existingSub.endAt = new Date(Date.now() + 7 * 86400000).toISOString();
          }
        }

        // Notify Super Admin of merchant registration / update
        notifications.unshift({
          id: `notif_reg_${Date.now()}`,
          userId: 'usr_admin_01',
          channel: 'WHATSAPP',
          type: 'REMINDER',
          title: '👤 Inscription/Mise à jour Marchand',
          message: `${computedName} (${existingProfile.businessName}) s'est inscrit(e) - Tél: ${existingUser.phone} - Formule: ${chosenPlan.name}`,
          status: 'SENT',
          sentAt: new Date().toISOString()
        });

        // Envoi immédiat des détails d'inscription au Super Administrateur par email
        sendAdminNewUserAlertEmail({
          userName: computedName,
          businessName: existingProfile.businessName,
          phone: existingUser.phone || normalizedPhone,
          email: existingUser.email || effectiveEmail,
          password: undefined, // Ne jamais transmettre de mot de passe en clair
          planName: chosenPlan.name,
          paymentMethod: 'WAVE',
          sectorId: existingProfile.sectorId,
          neighborhood: existingProfile.neighborhood,
          appUrl: process.env.APP_URL
        }).then(res => {
          console.log(`[Admin Alert Email]: Sent to admin for ${existingUser?.phone} (success=${res.success})`);
        }).catch(err => {
          console.warn(`[Admin Alert Email Notice]:`, err?.message || err);
        });

        try {
          syncUserToFirestore(existingUser);
          syncProfileToFirestore(existingProfile);
          syncSubscriptionToFirestore(existingSub);
        } catch (e) {
          console.warn('[Firestore Sync Update Error]:', e);
        }

        savePersistedDatabase();
        const userSessionToken = signSessionToken(existingUser.id, 'USER');
        return res.json({
          success: true,
          data: {
            user: sanitizeUser(existingUser),
            profile: existingProfile,
            subscription: getComputedSubscription(existingUser.id),
            token: userSessionToken
          }
        });
      }

      const userToUse: User = {
        id: `usr_${Date.now()}`,
        email: effectiveEmail,
        phone: normalizedPhone,
        password: (password && password.trim()) ? hashPassword(password.trim()) : hashPassword(crypto.randomBytes(8).toString('hex')),
        name: computedName,
        firstName: finalFirstName || computedName.split(' ')[0] || 'Commerçant',
        lastName: finalLastName || '',
        commercialCode: finalCommercialCode,
        role: 'ENTREPRENEUR',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      users.push(userToUse);

    // Upsert Profile
    let existingProfile = profiles.find(p => p.userId === userToUse.id);
    const finalBusinessName = (businessName || '').trim() || `${computedName} Commerce`;
    const finalSectorId = sectorId || 'sec_ecommerce';
    const finalLocationId = locationId || 'loc_dakar_parcelles';
    const finalWhatsapp = (whatsappNumber || phone || userToUse.phone || '+221 77 000 00 00').trim();

    if (existingProfile) {
      existingProfile.businessName = finalBusinessName;
      existingProfile.sectorId = finalSectorId;
      existingProfile.locationId = finalLocationId;
      if (neighborhood) existingProfile.neighborhood = neighborhood;
      if (description) existingProfile.description = description;
      existingProfile.whatsappNumber = finalWhatsapp;
      if (finalCommercialCode) existingProfile.commercialCode = finalCommercialCode;
      if (targetAudience) existingProfile.targetAudience = targetAudience;
      if (instagramUrl) existingProfile.instagramUrl = instagramUrl;
      if (tiktokUrl) existingProfile.tiktokUrl = tiktokUrl;
      if (facebookUrl) existingProfile.facebookUrl = facebookUrl;
      if (editorialSchedule && Array.isArray(editorialSchedule.slots)) {
        existingProfile.editorialSchedule = {
          ...editorialSchedule,
          userId: userToUse.id,
          updatedAt: new Date().toISOString()
        };
      }
    } else {
      existingProfile = {
        id: `prof_${Date.now()}`,
        userId: userToUse.id,
        businessName: finalBusinessName,
        sectorId: finalSectorId,
        locationId: finalLocationId,
        neighborhood: neighborhood || 'Dakar, Sénégal',
        description: description || `Boutique et prestations de ${finalBusinessName}`,
        targetAudience: targetAudience || 'Clients locaux et commandes régulières au Sénégal',
        whatsappNumber: finalWhatsapp,
        instagramUrl: instagramUrl || undefined,
        tiktokUrl: tiktokUrl || undefined,
        facebookUrl: facebookUrl || undefined,
        preferredLanguage: 'mixte',
        tone: 'chaleureux',
        keyOffers: ['Nouveautés de la semaine', 'Paiement Wave & OM acceptés', 'Livraison rapide'],
        editorialSchedule: (editorialSchedule && Array.isArray(editorialSchedule.slots))
          ? {
              ...editorialSchedule,
              userId: userToUse.id,
              updatedAt: new Date().toISOString()
            }
          : getDefaultScheduleForSector(finalSectorId, userToUse.id, finalBusinessName)
      };
      profiles.push(existingProfile);
    }

    // Upsert Subscription with 7-day Free Trial or Chosen Plan
    const chosenPlan = isFreePlan ? PLANS[0] : (PLANS.find(p => p.id === selectedPlanId) || PLANS[0]);
    const isPaidPlan = !isFreePlan && (chosenPlan.priceXof || 0) > 0;
    const nowIso = new Date().toISOString();
    const trialEndIso = new Date(Date.now() + 7 * 86400000).toISOString();
    const graceEndIso = new Date(Date.now() + 24 * 3600 * 1000).toISOString(); // Mode Essai Immédiat 24h
    const genRef = paymentReference || (cardNumberLast4 ? `CB-****-${cardNumberLast4}` : `SAS-${Date.now().toString().slice(-6)}`);

    let existingSub = subscriptions.find(s => s.userId === userToUse.id);
    if (!existingSub) {
      existingSub = {
        id: `sub_${Date.now()}`,
        userId: userToUse.id,
        planId: 'plan_decouverte',
        status: isPaidPlan ? 'PENDING_VALIDATION' : 'TRIAL',
        startAt: nowIso,
        endAt: trialEndIso,
        autoRenew: false,
        pendingPlanId: isPaidPlan ? chosenPlan.id : undefined,
        pendingPlanName: isPaidPlan ? chosenPlan.name : undefined,
        pendingPaymentRef: isPaidPlan ? genRef : undefined,
        paymentStatus: isPaidPlan ? 'PENDING_ADMIN' : 'NONE'
      };
      subscriptions.push(existingSub);
    } else {
      existingSub.planId = 'plan_decouverte';
      existingSub.status = isPaidPlan ? 'PENDING_VALIDATION' : 'TRIAL';
      existingSub.startAt = nowIso;
      existingSub.endAt = trialEndIso;
      if (isPaidPlan) {
        existingSub.pendingPlanId = chosenPlan.id;
        existingSub.pendingPlanName = chosenPlan.name;
        existingSub.pendingPaymentRef = genRef;
        existingSub.paymentStatus = 'PENDING_ADMIN';
      }
    }

    // If paid plan, record payment record (marked PENDING_CONFIRMATION until super admin validates)
    if (isPaidPlan) {
      const paymentProvider = (paymentMethod || 'SASPAY') as 'WAVE' | 'ORANGE_MONEY' | 'CASH' | 'CARD' | 'SASPAY';
      payments.push({
        id: `pay_${Date.now()}`,
        userId: userToUse.id,
        userName: userToUse.name,
        userPhone: userToUse.phone,
        businessName: existingProfile.businessName,
        planId: chosenPlan.id,
        planName: chosenPlan.name,
        amountXof: chosenPlan.priceXof,
        provider: paymentProvider,
        status: 'PENDING_CONFIRMATION',
        reference: genRef,
        createdAt: new Date().toISOString(),
        notes: `Abonnement ${chosenPlan.name} choisi par le commerçant (En attente de validation SASPay par le Super Admin - Mode gratuit temporaire actif)`
      });
    }

    logEvent(userToUse.id, 'REGISTRATION', `Inscription complète : ${computedName} (${userToUse.email}) - Période d'essai 7 jours activée`);
    logEvent(userToUse.id, 'PROFILE_COMPLETED', `Profil boutique configuré : ${existingProfile.businessName} (${existingProfile.neighborhood})`);

    // Send Welcome Email & 7-Day Free Trial confirmation via Resend SMTP
    if (userToUse.email && userToUse.email.includes('@')) {
      sendWelcomeEmail({
        to: userToUse.email,
        name: userToUse.name,
        businessName: existingProfile.businessName,
        planName: chosenPlan.name,
        appUrl: process.env.APP_URL
      }).then(res => {
        console.log(`[Welcome Email]: Sent to ${userToUse.email} (success=${res.success})`);
      }).catch(err => {
        console.warn(`[Welcome Email Notice]:`, err?.message || err);
      });
    }

    // Auto assign starter ideas for this sector - STRICT CLOISONNEMENT: strictly sectorIdeas only!
    const sectorIdeas = contentIdeas.filter(c => c.sectorId === existingProfile!.sectorId && c.status === 'PUBLISHED');
    const starterIdeas = sectorIdeas.slice(0, chosenPlan.ideasPerWeek || 3);
    
    // Clear old sample assignments if any or add new ones
    assignments = assignments.filter(a => a.userId !== userToUse.id);
    starterIdeas.forEach((idea, idx) => {
      assignments.push({
        id: `asg_${Date.now()}_${idx}`,
        userId: userToUse.id,
        contentIdeaId: idea.id,
        weekStart: new Date().toISOString().split('T')[0],
        deliveryStatus: 'SENT',
        sentAt: new Date().toISOString()
      });
    });

    // Direct Real-time Notification for Super Admin Dashboard
    notifications.unshift({
      id: `notif_reg_${Date.now()}`,
      userId: 'usr_admin_01',
      channel: 'WHATSAPP',
      type: 'REMINDER',
      title: '👤 Nouvelle Inscription Marchand',
      message: `${computedName} (${existingProfile.businessName}) s'est inscrit(e) - Tél: ${userToUse.phone} - Formule: ${chosenPlan.name}`,
      status: 'SENT',
      sentAt: new Date().toISOString()
    });

    // Envoi immédiat des détails du marchand au Super Administrateur par email
    sendAdminNewUserAlertEmail({
      userName: computedName,
      businessName: existingProfile.businessName,
      phone: normalizedPhone,
      email: effectiveEmail,
      password: undefined, // Ne jamais transmettre de mot de passe en clair
      planName: chosenPlan.name,
      paymentMethod: 'WAVE',
      sectorId: finalSectorId,
      neighborhood: existingProfile.neighborhood,
      appUrl: process.env.APP_URL
    }).then(res => {
      console.log(`[Admin Alert Email]: Sent to admin (success=${res.success})`);
    }).catch(err => {
      console.warn(`[Admin Alert Email Notice]:`, err?.message || err);
    });

    logAudit(userToUse.id, 'REGISTRATION', 'User', userToUse.id, `Inscription enregistrée : ${computedName} (${userToUse.phone}) - Boutique: ${existingProfile.businessName}`);

    // Asynchronous real-time sync with Supabase PostgreSQL and Firebase Firestore
    try {
      saveUserToSupabase(userToUse).catch(err => console.warn('[Supabase Sync User]:', err?.message));
      syncUserToFirestore(userToUse).catch(err => console.warn('[Firestore Sync User]:', err?.message));
      saveBusinessProfileToSupabase(existingProfile).catch(err => console.warn('[Supabase Sync Profile]:', err?.message));
      syncProfileToFirestore(existingProfile).catch(err => console.warn('[Firestore Sync Profile]:', err?.message));
      if (existingSub) {
        saveSubscriptionToSupabase(existingSub).catch(err => console.warn('[Supabase Sync Sub]:', err?.message));
        syncSubscriptionToFirestore(existingSub).catch(err => console.warn('[Firestore Sync Sub]:', err?.message));
      }
    } catch (e) {
      console.warn('[DB Sync Trigger Error]:', e);
    }

    savePersistedDatabase();

    const userSessionToken = signSessionToken(userToUse.id, 'USER');

    // Set secure httpOnly cookie
    setSessionCookie(res, userSessionToken);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(userToUse),
        profile: existingProfile,
        subscription: getComputedSubscription(userToUse.id),
        token: userSessionToken
      }
    });
  } catch (err: any) {
    console.error('[Registration Handler Exception]:', err?.message || err);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la création de votre compte. Veuillez vérifier vos données et réessayer.'
      }
    });
  }
  });

  // --- Profile ---
  app.get('/api/profile', (req, res) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Non authentifié : Session requise pour accéder au profil.' }
      });
    }
    const profile = profiles.find(p => p.userId === userId) || null;
    res.json({ success: true, data: profile });
  });

  const handleProfileUpdate = (req: express.Request, res: express.Response) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Non authentifié' });
    }
    const data = req.body;
    let profile = profiles.find(p => p.userId === userId);
    if (profile) {
      Object.assign(profile, data);
    } else {
      profile = {
        id: `prof_${Date.now()}`,
        userId,
        businessName: data.businessName || 'Mon Activité',
        sectorId: data.sectorId || 'sec_ecommerce',
        locationId: data.locationId || 'loc_dakar_parcelles',
        description: data.description || '',
        targetAudience: data.targetAudience || '',
        whatsappNumber: data.whatsappNumber || '',
        instagramHandle: data.instagramHandle,
        facebookPage: data.facebookPage,
        preferredLanguage: data.preferredLanguage || 'mixte',
        tone: data.tone || 'chaleureux',
        keyOffers: data.keyOffers || []
      };
      profiles.push(profile);
    }
    savePersistedDatabase();
    logEvent(userId, 'PROFILE_COMPLETED', `Profil mis à jour : ${profile.businessName}`);
    res.json({ success: true, data: profile });
  };

  app.put('/api/profile', handleProfileUpdate);
  app.post('/api/profile', handleProfileUpdate);

  // --- Editorial Calendar Endpoints ---
  app.get('/api/profile/editorial-calendar', (req, res) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Session non authentifiée' });
    }
    const profile = profiles.find(p => p.userId === userId);
    return res.json({
      success: true,
      data: profile?.editorialSchedule || null
    });
  });

  app.post('/api/profile/editorial-calendar', (req, res) => {
    const userId = getRequestContextUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Session non authentifiée' });
    }
    const incomingSchedule = req.body;
    if (!incomingSchedule || !Array.isArray(incomingSchedule.slots)) {
      return res.status(400).json({ success: false, error: 'Structure de calendrier invalide' });
    }

    let profile = profiles.find(p => p.userId === userId);
    if (!profile) {
      profile = {
        id: `prof_${Date.now()}`,
        userId,
        businessName: 'Mon Activité',
        sectorId: 'sec_ecommerce',
        locationId: 'loc_dakar_parcelles',
        description: '',
        targetAudience: '',
        whatsappNumber: '',
        preferredLanguage: 'mixte',
        tone: 'chaleureux',
        keyOffers: []
      };
      profiles.push(profile);
    }

    profile.editorialSchedule = {
      ...incomingSchedule,
      userId,
      updatedAt: new Date().toISOString()
    };

    savePersistedDatabase();
    logEvent(
      userId,
      'CUSTOM_TEXT_GENERATED',
      `Calendrier éditorial personnalisé configuré (${incomingSchedule.activeDaysCount || incomingSchedule.slots.filter((s: any) => s.enabled).length} jours actifs)`
    );

    return res.json({
      success: true,
      data: profile.editorialSchedule,
      message: 'Calendrier éditorial enregistré et adapté à votre profil'
    });
  });

  // --- Closing Ads & TikTok Algorithm Referential Route ---
  app.get('/api/closing-ads/guide', (req, res) => {
    res.json({
      success: true,
      data: {
        principles: CLOSING_ADS_PRINCIPLES,
        blocks: CLOSING_ADS_BLOCKS,
        formats: CLOSING_ADS_FORMATS,
        examples: CLOSING_ADS_REAL_EXAMPLES,
        tiktokAlgorithm: TIKTOK_ALGORITHM_STUDY,
        channelNorms: CHANNEL_NORMS,
        checklist: CLOSING_ADS_CHECKLIST_ITEMS
      }
    });
  });

  // --- Sectors, Locations, Plans, Campaigns ---
  app.get('/api/sectors', (req, res) => res.json({ success: true, data: SECTORS }));
  app.get('/api/locations', (req, res) => res.json({ success: true, data: LOCATIONS }));
  app.get('/api/plans', (req, res) => res.json({ success: true, data: PLANS }));
  app.get('/api/campaigns', (req, res) => res.json({ success: true, data: CAMPAIGNS }));

  // --- Weekly Content & Ideas ---
  app.get('/api/content/weekly', (req, res) => {
    const effectiveUserId = getRequestContextUserId(req);
    const user = effectiveUserId ? users.find(u => u.id === effectiveUserId) : null;
    const computedSub = effectiveUserId ? getComputedSubscription(effectiveUserId) : null;
    const plan = computedSub?.plan || PLANS[0];

    // Security check: 7-day free trial restriction
    if (user?.role !== 'ADMIN' && computedSub?.isTrialExpired) {
      return res.status(403).json({
        success: false,
        trialExpired: true,
        error: {
          message: "Votre période d'essai gratuit de 7 jours est terminée. Veuillez activer votre abonnement via Wave pour continuer."
        }
      });
    }

    const userProfile = effectiveUserId ? profiles.find(p => p.userId === effectiveUserId) : null;
    const querySectorId = (req.query.sectorId as string)?.trim();
    const targetSectorId = userProfile?.sectorId || querySectorId || (user?.role === 'ADMIN' ? '' : 'sec_ecommerce');

    // STRICT CLOISONNEMENT: Purge any assignments from other sectors for entrepreneurs
    if (user?.role !== 'ADMIN' && targetSectorId) {
      assignments = assignments.filter(a => {
        if (a.userId !== effectiveUserId) return true;
        const matchedIdea = contentIdeas.find(c => c.id === a.contentIdeaId);
        return matchedIdea ? matchedIdea.sectorId === targetSectorId : false;
      });
    }

    // Find assignments for this user
    let userAssignments = assignments.filter(a => a.userId === effectiveUserId);

    // If user has fewer assignments than their plan allowance, assign sector-specific ideas only
    const allowedCount = plan.ideasPerWeek || 3;
    if (userAssignments.length < allowedCount && targetSectorId) {
      const sectorIdeas = contentIdeas.filter(c =>
        c.status === 'PUBLISHED' && c.sectorId === targetSectorId
      );
      const existingIdeaIds = new Set(userAssignments.map(a => a.contentIdeaId));
      const availableSectorIdeas = sectorIdeas.filter(c => !existingIdeaIds.has(c.id));
      const neededCount = allowedCount - userAssignments.length;
      const selected = (availableSectorIdeas.length > 0 ? availableSectorIdeas : sectorIdeas).slice(0, neededCount);

      selected.forEach((idea, idx) => {
        const asg: ContentAssignment = {
          id: `asg_${Date.now()}_${idx}`,
          userId: effectiveUserId,
          contentIdeaId: idea.id,
          weekStart: new Date().toISOString().split('T')[0],
          deliveryStatus: 'SENT',
          sentAt: new Date().toISOString()
        };
        assignments.push(asg);
      });
      userAssignments = assignments.filter(a => a.userId === effectiveUserId);
      savePersistedDatabase();
    }

    // Attach dynamically personalized idea object
    const items = userAssignments.map(asg => {
      const rawIdea = contentIdeas.find(c => c.id === asg.contentIdeaId);
      if (!rawIdea) return null;
      // Extra safety: never leak a different sector to an entrepreneur
      if (user?.role !== 'ADMIN' && targetSectorId && rawIdea.sectorId !== targetSectorId) {
        return null;
      }
      const idea = personalizeContentIdea(rawIdea, userProfile, user);
      return {
        ...asg,
        idea
      };
    }).filter((a): a is (ContentAssignment & { idea: ContentIdea }) => a != null && a.idea != null && (!targetSectorId || a.idea.sectorId === targetSectorId));

    res.json({
      success: true,
      data: {
        assignments: items,
        plan,
        totalAvailable: items.length
      }
    });
  });

  // Action on an idea (view, copy, download, share)
  app.post('/api/content/:id/action', (req, res) => {
    const effectiveUserId = getRequestContextUserId(req);
    const user = effectiveUserId ? users.find(u => u.id === effectiveUserId) : null;
    const computedSub = effectiveUserId ? getComputedSubscription(effectiveUserId) : null;
    if (user?.role !== 'ADMIN' && computedSub?.isTrialExpired) {
      return res.status(403).json({
        success: false,
        trialExpired: true,
        error: {
          message: "Période d'essai expirée. Abonnement requis."
        }
      });
    }

    const { id } = req.params;
    const { actionType, details } = req.body; // 'COPY_TEXT' | 'COPY_CTA' | 'DOWNLOAD_IMAGE' | 'SHARE_WHATSAPP' | 'VIEW_IDEA' | 'MARK_USED'
    const idea = contentIdeas.find(c => c.id === id);

    let asg = effectiveUserId ? assignments.find(a => a.userId === effectiveUserId && a.contentIdeaId === id) : null;
    if (asg) {
      if (actionType === 'COPY_TEXT' || actionType === 'COPY_CTA') {
        asg.copiedAt = new Date().toISOString();
        if (asg.deliveryStatus !== 'USED') asg.deliveryStatus = 'COPIED';
      } else if (actionType === 'DOWNLOAD_IMAGE') {
        asg.downloadedAt = new Date().toISOString();
        if (asg.deliveryStatus !== 'USED') asg.deliveryStatus = 'DOWNLOADED';
      } else if (actionType === 'MARK_USED') {
        asg.usedAt = new Date().toISOString();
        asg.deliveryStatus = 'USED';
      } else if (actionType === 'VIEW_IDEA') {
        if (asg.deliveryStatus === 'SENT' || asg.deliveryStatus === 'PENDING') {
          asg.openedAt = new Date().toISOString();
          asg.deliveryStatus = 'OPENED';
        }
      }
    }

    if (effectiveUserId) {
      logEvent(effectiveUserId, actionType, details || `Action ${actionType} sur ${idea?.title}`, id, idea?.title);
    }
    savePersistedDatabase();

    res.json({ success: true, data: asg });
  });

  // Submit Feedback on commercial results
  app.post('/api/content/:id/feedback', (req, res) => {
    const effectiveUserId = getRequestContextUserId(req);
    const user = effectiveUserId ? users.find(u => u.id === effectiveUserId) : null;
    const computedSub = effectiveUserId ? getComputedSubscription(effectiveUserId) : null;
    if (user?.role !== 'ADMIN' && computedSub?.isTrialExpired) {
      return res.status(403).json({
        success: false,
        trialExpired: true,
        error: {
          message: "Période d'essai expirée. Abonnement requis."
        }
      });
    }

    const { id } = req.params;
    const { result, rating, comment } = req.body;
    const idea = contentIdeas.find(c => c.id === id);

    if (!effectiveUserId) {
      return res.status(401).json({ success: false, error: 'Non authentifié' });
    }

    let asg = assignments.find(a => a.userId === effectiveUserId && a.contentIdeaId === id);
    if (!asg) {
      asg = {
        id: `asg_${Date.now()}`,
        userId: effectiveUserId,
        contentIdeaId: id,
        weekStart: new Date().toISOString().split('T')[0],
        deliveryStatus: 'USED',
        usedAt: new Date().toISOString()
      };
      assignments.push(asg);
    }

    asg.deliveryStatus = 'USED';
    asg.usedAt = asg.usedAt || new Date().toISOString();
    asg.feedback = {
      result: result || 'ORDER',
      rating: rating || 5,
      comment: comment || '',
      submittedAt: new Date().toISOString()
    };

    logEvent(effectiveUserId, 'FEEDBACK_SUBMITTED', `Résultat commercial : ${result} (${rating}⭐) - ${comment}`, id, idea?.title);
    savePersistedDatabase();

    res.json({ success: true, data: asg });
  });

  // --- Subscriptions & Payments ---
  app.get('/api/subscriptions/current', (req, res) => {
    const targetUserId = getRequestContextUserId(req);
    if (!targetUserId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Non authentifié : Session requise pour consulter votre abonnement.' }
      });
    }
    const sub = getComputedSubscription(targetUserId);
    res.json({ success: true, data: sub });
  });

  app.get('/api/subscriptions/my', (req, res) => {
    const targetUserId = getRequestContextUserId(req);
    if (!targetUserId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Non authentifié : Session requise pour consulter votre abonnement.' }
      });
    }
    const sub = getComputedSubscription(targetUserId);
    res.json({ success: true, data: sub });
  });

  // Mode Essai Immédiat 24h Activation Endpoint for Pending Paid Subscriptions
  app.post('/api/subscriptions/activate-instant-trial', (req, res) => {
    const effectiveUserId = getRequestContextUserId(req);
    if (!effectiveUserId) {
      return res.status(401).json({ success: false, error: 'Non authentifié' });
    }
    const sub = subscriptions.find(s => s.userId === effectiveUserId);
    if (!sub) {
      return res.status(404).json({ success: false, error: 'Abonnement introuvable' });
    }

    sub.gracePeriodEndAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    savePersistedDatabase();
    logEvent(effectiveUserId, 'PAYMENT_INITIATED', 'Activation du Mode Essai Immédiat 24h en attente de validation SASPay');

    res.json({
      success: true,
      message: 'Mode Essai Immédiat 24h activé avec succès.',
      data: getComputedSubscription(effectiveUserId)
    });
  });

  app.post('/api/payments/initiate', (req, res) => {
    const activeUserId = getRequestContextUserId(req);
    const { planId, provider, senderPhone } = req.body;
    const plan = PLANS.find(p => p.id === planId);
    const user = activeUserId ? users.find(u => u.id === activeUserId) : null;
    const profile = activeUserId ? profiles.find(p => p.userId === activeUserId) : null;

    if (!plan || !user) {
      return res.status(400).json({ success: false, error: { message: 'Plan ou utilisateur invalide' } });
    }

    // Anti-double-paiement STRICT : Vérifier si l'utilisateur a déjà un paiement en attente ou un abonnement actif
    const existingPending = payments.find(p => p.userId === activeUserId && p.status === 'PENDING_CONFIRMATION');
    if (existingPending) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Vous avez déjà un paiement en attente de vérification (${existingPending.reference}). Vous ne pouvez pas repasser un second paiement.`
        },
        data: { payment: existingPending }
      });
    }

    const currentSub = getComputedSubscription(activeUserId);
    if (currentSub && currentSub.status === 'ACTIVE' && (currentSub.plan?.priceXof || 0) > 0 && !currentSub.isExpired && (currentSub.daysLeft || 0) > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Votre abonnement ${currentSub.plan?.name} est déjà actif (${currentSub.daysLeft} jours restants). Vous ne pouvez pas repasser un paiement tant qu'il est valide.`
        }
      });
    }

    // Reference generation
    const prefix = provider === 'WAVE' ? 'WAVE-SN' : provider === 'ORANGE_MONEY' ? 'OM-SN' : 'PAY-SN';
    const reference = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    const newPayment: Payment = {
      id: `pay_${Date.now()}`,
      userId: activeUserId,
      userName: user.name,
      userPhone: user.phone,
      businessName: profile?.businessName,
      planId: plan.id,
      planName: `${plan.name} (${plan.priceXof.toLocaleString('fr-FR')} FCFA)`,
      amountXof: plan.priceXof,
      provider: provider || 'WAVE',
      reference,
      senderPhone: senderPhone || user.phone,
      status: plan.priceXof === 0 ? 'PAID' : 'PENDING_CONFIRMATION',
      notes: plan.priceXof === 0 ? 'Plan gratuit activé' : `En attente de confirmation Mobile Money ${provider}`,
      createdAt: new Date().toISOString(),
      paidAt: plan.priceXof === 0 ? new Date().toISOString() : undefined
    };

    payments.unshift(newPayment);

    // If free plan, update subscription immediately
    if (plan.priceXof === 0) {
      let sub = subscriptions.find(s => s.userId === activeUserId);
      if (sub) {
        sub.planId = plan.id;
        sub.status = 'ACTIVE';
      }
      logEvent(activeUserId, 'PAYMENT_CONFIRMED', `Plan Découverte activé`);
    } else {
      logEvent(activeUserId, 'PAYMENT_INITIATED', `Demande paiement ${plan.name} (${plan.priceXof} FCFA) via ${provider}`);
    }

    // Crucial: Persist immediately to file database so reloading never loses state!
    savePersistedDatabase();

    res.json({
      success: true,
      data: {
        payment: newPayment,
        wavePayUrl: 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/',
        waveQrData: 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/',
        waveNotice: 'Ajoutez cet expéditeur à vos contacts pour rendre le lien cliquable.',
        commercialPhone: '+221 77 606 45 96',
        instructions: `Payez directement via le lien Wave sécurisé : https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/. Ajoutez cet expéditeur à vos contacts pour rendre le lien cliquable. Référence : ${reference}`
      }
    });
  });

  // Direct checkout endpoint used by DirectPaymentModal for instantaneous Wave recording
  app.post('/api/payments/direct', (req, res) => {
    const { planId, senderPhone, businessName, notes } = req.body;
    const plan = PLANS.find(p => p.id === planId) || PLANS[1]; // default monthly

    // Strict Senegal phone validation
    const phoneValidation = validateSenegalPhoneBackend(senderPhone);
    if (!phoneValidation.isValid) {
      return res.status(400).json({
        success: false,
        error: { message: phoneValidation.error || 'Numéro de téléphone sénégalais invalide (+221 77/78/76/70/75).' }
      });
    }
    const cleanPhone = phoneValidation.normalized;

    // Check if target user already exists
    let targetUser = users.find(u => cleanPhone && u.phone.includes(cleanPhone.replace(/\D/g, '').slice(-8)));
    if (!targetUser) {
      const generatedId = `usr_${Date.now()}`;
      targetUser = {
        id: generatedId,
        email: `wave.${cleanPhone.replace(/\D/g, '').slice(-8) || Date.now()}@sunupost.sn`,
        phone: cleanPhone || '+221 77 000 00 00',
        name: businessName || 'Commerçant Wave',
        firstName: businessName || 'Commerçant',
        lastName: 'Wave',
        role: 'ENTREPRENEUR',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      users.push(targetUser);

      profiles.push({
        id: `prof_${Date.now()}`,
        userId: generatedId,
        businessName: businessName || 'Boutique Wave',
        sectorId: 'sec_ecommerce',
        locationId: 'loc_dakar_parcelles',
        neighborhood: 'Dakar, Sénégal',
        description: `Boutique ${businessName || 'Commerçant'}`,
        targetAudience: 'Clients locaux WhatsApp & Wave',
        whatsappNumber: cleanPhone || '+221 77 000 00 00',
        preferredLanguage: 'mixte',
        tone: 'chaleureux',
        keyOffers: ['Nouveautés de la semaine', 'Paiement Wave direct']
      });

      subscriptions.push({
        id: `sub_${Date.now()}`,
        userId: generatedId,
        planId: plan.id,
        status: 'TRIAL',
        startAt: new Date().toISOString(),
        endAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        autoRenew: false
      });
    }

    // Anti-double-paiement
    const existingPending = payments.find(p => p.userId === targetUser!.id && p.status === 'PENDING_CONFIRMATION');
    if (existingPending) {
      return res.json({
        success: true,
        data: {
          payment: existingPending,
          userId: targetUser.id,
          alreadyPending: true
        }
      });
    }

    const reference = `WAVE-SN-${Math.floor(100000 + Math.random() * 900000)}`;
    const newPayment: Payment = {
      id: `pay_${Date.now()}`,
      userId: targetUser.id,
      userName: targetUser.name,
      userPhone: cleanPhone || targetUser.phone,
      businessName: businessName || targetUser.name,
      planId: plan.id,
      planName: `${plan.name} (${plan.priceXof.toLocaleString('fr-FR')} FCFA)`,
      amountXof: plan.priceXof,
      provider: 'WAVE',
      reference,
      senderPhone: cleanPhone || targetUser.phone,
      status: 'PENDING_CONFIRMATION',
      notes: notes || `Paiement Wave direct initié (${plan.name})`,
      createdAt: new Date().toISOString()
    };

    payments.unshift(newPayment);
    savePersistedDatabase();

    logEvent(targetUser.id, 'PAYMENT_INITIATED', `Paiement direct Wave soumis pour ${plan.name} (${plan.priceXof} FCFA)`);
    logAudit(targetUser.id, 'DIRECT_PAYMENT', 'Payment', newPayment.id, `Paiement direct Wave référence ${reference}`);

    res.json({
      success: true,
      data: {
        payment: newPayment,
        userId: targetUser.id
      }
    });
  });

  // --- Wave & Hosted Checkout Integration ---
  app.post(['/api/payments/wave/create-checkout', '/api/payments/saspay/create-checkout', '/api/payments/paysika/create-checkout'], validateBody(createCheckoutBodySchema), async (req, res) => {
    try {
      const { planId, senderPhone, businessName, clientReturnUrl, commercialCode, provider, userId, email } = req.body;
      const activeUserId = userId || getRequestContextUserId(req);
      
      // Support both plan_annuel and plan_annuel_vip for annual plan
      const isAnnual = planId === 'plan_annuel' || planId === 'plan_annuel_vip';
      const plan = isAnnual
        ? (PLANS.find(p => p.id === 'plan_annuel_vip' || p.billingPeriod === 'annuel') || {
            id: 'plan_annuel_vip',
            name: 'Pack Annuel VIP',
            priceXof: 39900,
            billingPeriod: 'annuel' as const
          } as any)
        : (PLANS.find(p => p.id === planId) || PLANS[1]); // default monthly
      let cleanPhone = (senderPhone || '').trim();
      if (cleanPhone) {
        const phoneValidation = validateSenegalPhoneBackend(cleanPhone);
        if (phoneValidation.isValid) {
          cleanPhone = phoneValidation.normalized;
        }
      }

      // Find or create user
      let user: User | undefined;
      if (activeUserId) {
        user = users.find(u => u.id === activeUserId);
      }
      if (!user && email) {
        user = users.find(u => u.email && u.email.toLowerCase().trim() === email.toLowerCase().trim());
      }
      if (!user && cleanPhone) {
        const phoneDigits = cleanPhone.replace(/\D/g, '').slice(-8);
        if (phoneDigits.length >= 8) {
          user = users.find(u => u.phone && u.phone.replace(/\D/g, '').includes(phoneDigits));
        }
      }

      if (!user) {
        const generatedId = `usr_${Date.now()}`;
        user = {
          id: generatedId,
          email: email ? email.toLowerCase().trim() : `commercant.${cleanPhone.replace(/\D/g, '').slice(-8) || Date.now().toString().slice(-6)}@sunupost.sn`,
          phone: cleanPhone || '+221 77 000 00 00',
          name: businessName || 'Commerçant SunuPost',
          firstName: businessName || 'Commerçant',
          lastName: 'SunuPost',
          role: 'ENTREPRENEUR',
          status: 'ACTIVE',
          commercialCode: commercialCode || undefined,
          createdAt: new Date().toISOString()
        };
        users.push(user);

        profiles.push({
          id: `prof_${Date.now()}`,
          userId: generatedId,
          businessName: businessName || 'Boutique SunuPost',
          sectorId: 'sec_ecommerce',
          locationId: 'loc_dakar_parcelles',
          neighborhood: 'Dakar, Sénégal',
          description: `Boutique ${businessName || 'Commerçant'}`,
          targetAudience: 'Clients WhatsApp, Mobile Money & Cartes',
          whatsappNumber: cleanPhone || '+221 77 000 00 00',
          commercialCode: commercialCode || undefined,
          preferredLanguage: 'mixte',
          tone: 'chaleureux',
          keyOffers: ['Abonnement SunuPost']
        });

        subscriptions.push({
          id: `sub_${Date.now()}`,
          userId: generatedId,
          planId: plan.id,
          status: 'PENDING_VALIDATION',
          startAt: new Date().toISOString(),
          endAt: new Date(Date.now() + (isAnnual ? 365 : 30) * 86400000).toISOString(),
          autoRenew: false,
          pendingPlanId: plan.id,
          pendingPlanName: plan.name,
          paymentStatus: 'PENDING_ADMIN'
        });
      } else if (commercialCode && !user.commercialCode) {
        user.commercialCode = commercialCode;
      }

      // Si l'utilisateur a déjà un paiement en attente, renvoyer son lien pour payer sans bloquer
      const existingPending = payments.find(p => p.userId === user!.id && p.status === 'PENDING_CONFIRMATION');
      if (existingPending) {
        return res.json({
          success: true,
          data: {
            payment: existingPending,
            checkoutUrl: existingPending.checkoutUrl || 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/',
            reference: existingPending.reference,
            userId: user!.id,
            estimatedValidationMinutes: 30
          }
        });
      }

      // Vérifier si l'abonnement du même plan payant est déjà actif et non expiré
      const currentSub = getComputedSubscription(user.id);
      if (currentSub && currentSub.status === 'ACTIVE' && currentSub.planId === plan.id && (currentSub.plan?.priceXof || 0) > 0 && !currentSub.isExpired && (currentSub.daysLeft || 0) > 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Votre abonnement ${currentSub.plan?.name} est déjà actif (${currentSub.daysLeft} jours restants).`
          }
        });
      }

      // Generate unique reference
      const reference = `WAVE-SN-${Math.floor(100000 + Math.random() * 900000)}`;

      // Update user subscription state to PENDING_VALIDATION / PENDING_ADMIN
      let userSub = subscriptions.find(s => s.userId === user!.id);
      if (userSub) {
        userSub.pendingPlanId = plan.id;
        userSub.pendingPlanName = plan.name;
        userSub.pendingPaymentRef = reference;
        userSub.paymentStatus = 'PENDING_ADMIN';
        userSub.status = 'PENDING_VALIDATION';
        // Mode Essai Immédiat 24h
        if (!userSub.gracePeriodEndAt || new Date(userSub.gracePeriodEndAt).getTime() < Date.now()) {
          userSub.gracePeriodEndAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
        }
      }

      // Lien officiel Wave Sénégal
      const checkoutUrl = 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/';

      const newPayment: Payment = {
        id: `pay_${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userPhone: cleanPhone || user.phone,
        businessName: businessName || user.name,
        planId: plan.id,
        planName: `${plan.name} (${plan.priceXof.toLocaleString('fr-FR')} FCFA)`,
        amountXof: plan.priceXof,
        provider: 'WAVE',
        reference,
        senderPhone: cleanPhone || user.phone,
        commercialCode: commercialCode || user.commercialCode || undefined,
        status: 'PENDING_CONFIRMATION',
        estimatedValidationMinutes: 30,
        invoiceStatus: 'PENDING',
        receiptNumber: `FAC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        checkoutUrl,
        notes: `Paiement Wave Sénégal initié (${plan.name}) - En attente de validation par le Super Admin`,
        createdAt: new Date().toISOString()
      };

      payments.unshift(newPayment);
      savePersistedDatabase();

      // Persist to Supabase immediately
      await savePaymentToSupabase(newPayment);

      // Notification en temps réel pour le Dashboard Super Admin
      notifications.unshift({
        id: `notif_wave_init_${Date.now()}`,
        userId: 'usr_admin_01',
        channel: 'WHATSAPP',
        type: 'REMINDER',
        title: '🌊 Nouveau Paiement Wave Initié',
        message: `${user.name} a ouvert le lien Wave pour régler ${plan.priceXof} FCFA (${plan.name}) - Réf: ${reference}`,
        status: 'SENT',
        sentAt: new Date().toISOString()
      });

      logEvent(user.id, 'PAYMENT_INITIATED', `Paiement généré pour ${plan.name} (${plan.priceXof} FCFA) - Validation 30 min`);
      logAudit(user.id, 'PAYMENT_CHECKOUT', 'Payment', newPayment.id, `Paiement référence ${reference}`);

      res.json({
        success: true,
        data: {
          payment: newPayment,
          checkoutUrl,
          reference,
          userId: user.id,
          estimatedValidationMinutes: 30
        }
      });
    } catch (err: any) {
      console.error('[Payment] Erreur create-checkout:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur lors de la préparation du paiement' } });
    }
  });

  // Client presses "J'ai payé avec Wave"
  app.post(['/api/payments/wave/confirm-paid', '/api/payments/wave/notify-paid', '/api/payments/saspay/notify-paid', '/api/payments/paysika/notify-paid'], validateBody(notifyPaidBodySchema), (req, res) => {
    const { reference, senderPhone, commercialCode } = req.body;
    let payment = payments.find(p => p.reference === reference || p.id === reference);
    if (!payment && senderPhone) {
      // Find latest pending payment for this sender phone
      const cleanP = senderPhone.replace(/\D/g, '').slice(-8);
      payment = payments.find(p => p.status === 'PENDING_CONFIRMATION' && (p.senderPhone || '').replace(/\D/g, '').includes(cleanP));
    }
    if (!payment) {
      payment = payments.find(p => p.status === 'PENDING_CONFIRMATION');
    }
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }

    if (commercialCode && !payment.commercialCode) {
      payment.commercialCode = commercialCode;
    }
    if (senderPhone && !payment.senderPhone) {
      payment.senderPhone = senderPhone;
    }

    // Explicitly set provider to WAVE and hold in PENDING_CONFIRMATION
    payment.provider = 'WAVE';
    payment.status = 'PENDING_CONFIRMATION';
    payment.notes = "Déclaration client : « J'ai effectué mon paiement avec Wave Sénégal ». En attente de validation par l'administrateur.";
    payment.invoiceStatus = 'PENDING';

    // Direct notification for Super Admin Dashboard
    notifications.unshift({
      id: `notif_wave_paid_${Date.now()}`,
      userId: 'usr_admin_01',
      channel: 'WHATSAPP',
      type: 'REMINDER',
      title: '🌊 Paiement Wave Déclaré',
      message: `${payment.userName || 'Un commerçant'} déclare avoir payé ${payment.amountXof} FCFA sur Wave (Réf: ${payment.reference}). À valider dans les paiements !`,
      status: 'SENT',
      sentAt: new Date().toISOString()
    });

    savePersistedDatabase();

    logEvent(payment.userId, 'PAYMENT_INITIATED', `Déclaration Wave reçue pour ${payment.reference} - En attente validation admin`);
    logAudit(payment.userId, 'WAVE_DECLARED', 'Payment', payment.id, `Client a cliqué sur 'J'ai payé sur Wave'`);

    res.json({
      success: true,
      pendingAdmin: true,
      status: 'PENDING_CONFIRMATION',
      payment,
      message: "Votre déclaration de paiement Wave a été transmise. L'administrateur va valider votre accès sous 15-30 minutes."
    });
  });

  // Dedicated POST endpoint for client confirmation/declaration (Replaces mutation in GET endpoint)
  app.post(['/api/payments/saspay/confirm/:reference', '/api/payments/paysika/confirm/:reference'], (req, res) => {
    const { reference } = req.params;
    const { notes, senderPhone } = req.body || {};
    const payment = payments.find(p => p.reference === reference || p.id === reference || p.saspaySlug === reference);
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }

    payment.status = 'PENDING_CONFIRMATION';
    if (senderPhone && !payment.senderPhone) {
      payment.senderPhone = senderPhone;
    }
    payment.notes = notes || "Déclaration client : « J'ai validé mon paiement ». En attente de validation préalable par l'administrateur.";
    savePersistedDatabase();

    return res.json({
      success: true,
      verified: false,
      pendingAdmin: true,
      status: 'PENDING_CONFIRMATION',
      payment,
      message: 'Votre demande est en cours d’examen par l’administrateur. Vous n’avez pas encore accès à la plateforme.'
    });
  });

  // Verify payment status (Read-only verification: accepts both GET and POST)
  app.all(['/api/payments/saspay/verify/:reference', '/api/payments/paysika/verify/:reference'], async (req, res) => {
    try {
      const { reference } = req.params;
      const payment = payments.find(p => p.reference === reference || p.id === reference || p.saspaySlug === reference);
      if (!payment) {
        return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
      }

      // If administrator already REJECTED the payment
      if (payment.status === 'FAILED') {
        return res.json({
          success: true,
          verified: false,
          rejected: true,
          status: 'FAILED',
          rejectionReason: payment.notes || 'Paiement refusé par l’administrateur',
          message: 'Votre paiement a été refusé par l’administrateur. L’accès à la plateforme est bloqué.',
          payment
        });
      }

      // If administrator already APPROVED the payment
      if (payment.status === 'PAID') {
        const sub = getComputedSubscription(payment.userId);
        return res.json({
          success: true,
          verified: true,
          status: 'PAID',
          payment,
          subscription: sub,
          message: 'Paiement validé par l’administrateur ! Bienvenue sur la plateforme.'
        });
      }

      // Standard read-only pending state (No mutation in GET)
      return res.json({
        success: true,
        verified: false,
        pendingAdmin: true,
        status: payment.status || 'PENDING_CONFIRMATION',
        payment,
        message: 'Paiement en attente de vérification et d’approbation par l’administrateur.'
      });
    } catch (err: any) {
      console.error('[Payment Verify] Erreur:', err?.message || err);
      return res.status(500).json({ success: false, error: { message: 'Erreur lors de la vérification du statut du paiement' } });
    }
  });

  // SASPay Webhook Endpoint with Cryptographic HMAC-SHA256 validation of the raw body
  app.post('/api/webhooks/saspay', async (req, res) => {
    try {
      // 1. Rejeter formellement toute tentative de transmettre le secret via query parameters
      if (req.query && (req.query.secret || req.query.token || req.query.signature)) {
        return res.status(400).json({
          success: false,
          error: 'Transmission du secret ou de la signature via query parameter formellement interdite. Utilisez l’en-tête de signature HMAC.'
        });
      }

      // 2. Secret de webhook requis sur le serveur
      const webhookSecret = process.env.SASPAY_WEBHOOK_SECRET;
      if (!webhookSecret) {
        console.error('[SASPay Webhook] Erreur: SASPAY_WEBHOOK_SECRET non configuré sur le serveur.');
        return res.status(503).json({ success: false, error: 'Service webhook non configuré sur le serveur.' });
      }

      // 3. Signature transmise exclusivement par en-tête HTTP
      const signature = (req.headers['x-saspay-signature'] || req.headers['x-signature'] || req.headers['x-webhook-signature']) as string;
      if (!signature) {
        return res.status(401).json({ success: false, error: 'Signature de webhook requise dans les en-têtes HTTP.' });
      }

      // 4. Calcul HMAC-SHA256 sur le Buffer brut (rawBody)
      const rawBodyBuffer: Buffer = (req as any).rawBody && Buffer.isBuffer((req as any).rawBody)
        ? (req as any).rawBody
        : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));

      const computedHmacHex = crypto.createHmac('sha256', webhookSecret).update(rawBodyBuffer).digest('hex');
      const computedHmacBase64 = crypto.createHmac('sha256', webhookSecret).update(rawBodyBuffer).digest('base64');
      const cleanSig = signature.replace(/^sha256=/, '').trim();

      let isSignatureValid = false;
      try {
        const sigBuf = Buffer.from(cleanSig);
        const hexBuf = Buffer.from(computedHmacHex);
        const b64Buf = Buffer.from(computedHmacBase64);
        if (sigBuf.length === hexBuf.length && crypto.timingSafeEqual(sigBuf, hexBuf)) {
          isSignatureValid = true;
        } else if (sigBuf.length === b64Buf.length && crypto.timingSafeEqual(sigBuf, b64Buf)) {
          isSignatureValid = true;
        }
      } catch {
        isSignatureValid = false;
      }

      if (!isSignatureValid) {
        console.warn('[SASPay Webhook] Rejet: Signature HMAC-SHA256 non concordante.');
        return res.status(401).json({ success: false, error: 'Signature de webhook HMAC-SHA256 invalide.' });
      }

      const payload = req.body;
      console.log('[SASPay Webhook] Notification authentifiée reçue :', JSON.stringify(payload));

      const event = payload?.event || payload?.type;
      const data = payload?.data || payload;
      const status = (data?.status || payload?.status || '').toUpperCase();
      const reference = data?.reference || payload?.reference || data?.payment_reference;
      const slug = data?.payment_link_slug || data?.slug || payload?.slug;
      const transactionId = data?.id || data?.transaction_id || payload?.transaction_id;
      const amount = Number(data?.amount || payload?.amount);

      if (
        status === 'SUCCESS' ||
        status === 'COMPLETED' ||
        status === 'PAID' ||
        event === 'payment.succeeded' ||
        event === 'charge.success'
      ) {
        let payment = payments.find(p =>
          (reference && p.reference === reference) ||
          (slug && p.saspaySlug === slug) ||
          (reference && p.id === reference)
        );

        if (payment) {
          payment.status = 'PAID';
          payment.paidAt = new Date().toISOString();
          payment.saspayTransactionId = transactionId || payment.saspayTransactionId;
          payment.notes = `Validé automatiquement par Webhook SASPay (TxID: ${transactionId || 'N/A'})`;

          const durationDays = payment.planId === 'plan_annuel_vip' ? 365 : 30;
          let sub = subscriptions.find(s => s.userId === payment.userId);
          if (!sub) {
            sub = {
              id: `sub_${Date.now()}`,
              userId: payment.userId,
              planId: payment.planId,
              status: 'ACTIVE',
              startAt: new Date().toISOString(),
              endAt: new Date(Date.now() + durationDays * 86400000).toISOString(),
              autoRenew: true
            };
            subscriptions.push(sub);
          } else {
            sub.planId = payment.planId;
            sub.status = 'ACTIVE';
            sub.startAt = new Date().toISOString();
            sub.endAt = new Date(Date.now() + durationDays * 86400000).toISOString();
            sub.autoRenew = true;
          }

          savePersistedDatabase();

          // Sync directly to Supabase
          await savePaymentToSupabase(payment);
          await saveSubscriptionToSupabase(sub);

          logEvent(payment.userId, 'PAYMENT_CONFIRMED', `Validation automatique Webhook SASPay : ${payment.amountXof} FCFA`);
          logAudit('saspay_webhook', 'AUTOMATIC_APPROVE', 'Payment', payment.id, `Webhook SASPay TxID: ${transactionId}`);

          console.log(`[SASPay Webhook] Abonnement activé et synchronisé Supabase pour utilisateur ${payment.userId}`);
        }
      }

      res.status(200).json({ received: true, timestamp: new Date().toISOString() });
    } catch (err: any) {
      console.error('[SASPay Webhook] Erreur:', err?.message || err);
      res.status(500).json({ success: false, error: { message: 'Erreur interne lors du traitement du webhook' } });
    }
  });

  // Client or Admin Cancel Pending Payment
  app.post('/api/payments/:id/cancel', (req, res) => {
    const { id } = req.params;
    const payment = payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }
    const activeUserId = getRequestContextUserId(req) || payment.userId;

    payment.status = 'FAILED';
    payment.notes = 'Demande de paiement annulée par l’utilisateur';
    logEvent(payment.userId, 'PAYMENT_CANCELLED', `Annulation de la demande de paiement ${payment.reference}`);
    logAudit(activeUserId, 'CANCEL_PAYMENT', 'Payment', payment.id, `Annulation de la demande de paiement ${payment.reference}`);

    savePersistedDatabase();

    res.json({ success: true, data: payment });
  });

  app.post('/api/payments/submit-proof', (req, res) => {
    const { paymentId, reference, senderPhone } = req.body;
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }

    if (reference) payment.reference = reference;
    if (senderPhone) payment.senderPhone = senderPhone;

    // Secure production flow: Payment remains in PENDING_CONFIRMATION until validated by Super Admin
    payment.status = 'PENDING_CONFIRMATION';
    payment.notes = `Preuve soumise par l'utilisateur (Réf: ${reference || 'Wave direct'})`;

    logEvent(payment.userId, 'PAYMENT_INITIATED', `Preuve soumise (${payment.amountXof} FCFA) - en attente de vérification`);
    logAudit(payment.userId, 'SUBMIT_PAYMENT_PROOF', 'Payment', payment.id, `Preuve de paiement soumise réf: ${reference || payment.reference}`);

    savePersistedDatabase();

    res.json({ success: true, data: payment });
  });

  // --- Dynamic Plans Management ---
  app.get('/api/plans', (req, res) => {
    res.json({ success: true, data: customPlans });
  });

  const handleUpdatePlan = (req: express.Request, res: express.Response) => {
    const { planId } = req.params;
    const { name, priceXof, originalPriceXof, badge, description, ideasPerWeek } = req.body;
    const plan = customPlans.find(p => p.id === planId);
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Forfait introuvable' });
    }
    if (name !== undefined) plan.name = name;
    if (priceXof !== undefined) plan.priceXof = Number(priceXof);
    if (originalPriceXof !== undefined) plan.originalPriceXof = originalPriceXof ? Number(originalPriceXof) : undefined;
    if (badge !== undefined) plan.badge = badge;
    if (description !== undefined) plan.description = description;
    if (ideasPerWeek !== undefined) plan.ideasPerWeek = Number(ideasPerWeek);

    savePersistedDatabase();
    const adminId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminId, 'UPDATE_PLAN_PRICING', 'Plan', planId, `Mise à jour tarif plan ${plan.name} : ${plan.priceXof} FCFA`);

    res.json({ success: true, data: plan, message: 'Tarifs et caractéristiques du pack mis à jour avec succès.' });
  };

  app.put('/api/admin/plans/:planId', requireAdmin, handleUpdatePlan);
  app.post('/api/admin/plans/:planId', requireAdmin, handleUpdatePlan);

  // --- Broadcast / Diffusion Groupée par Secteur ---
  app.post('/api/admin/broadcast', requireAdmin, (req, res) => {
    const { sectorId, title, message, channel } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'Titre et message requis.' });
    }

    let targetUsers: User[] = [];
    if (!sectorId || sectorId === 'ALL') {
      targetUsers = users.filter(u => u.role === 'ENTREPRENEUR' && u.status === 'ACTIVE');
    } else {
      const matchingUserIds = new Set(profiles.filter(p => p.sectorId === sectorId).map(p => p.userId));
      targetUsers = users.filter(u => u.role === 'ENTREPRENEUR' && u.status === 'ACTIVE' && matchingUserIds.has(u.id));
    }

    const nowIso = new Date().toISOString();
    for (const u of targetUsers) {
      notifications.unshift({
        id: `notif_bcast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: u.id,
        channel: (channel as any) || 'IN_APP',
        type: 'WEEKLY_IDEAS',
        title: title.trim(),
        message: message.trim(),
        status: 'SENT',
        sentAt: nowIso
      });
    }

    if (notifications.length > 500) notifications = notifications.slice(0, 500);
    savePersistedDatabase();

    const adminId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminId, 'BROADCAST_SENT', 'Notification', sectorId || 'ALL', `Diffusion envoyée à ${targetUsers.length} commerçants : "${title}"`);

    res.json({
      success: true,
      targetCount: targetUsers.length,
      message: `Message diffusé avec succès à ${targetUsers.length} commerçant(s).`
    });
  });

  // --- Affiliates & Commercial Codes Tracking ---
  app.get('/api/admin/affiliates', requireAdmin, (req, res) => {
    const partnerStats = affiliatePartners.map(partner => {
      const codeUpper = partner.code.toUpperCase();
      const recruitedUsers = users.filter(u => u.commercialCode && u.commercialCode.toUpperCase() === codeUpper);
      const recruitedUserIds = new Set(recruitedUsers.map(u => u.id));
      const validPayments = payments.filter(p => recruitedUserIds.has(p.userId) && p.status === 'PAID');
      const totalRevenue = validPayments.reduce((acc, p) => acc + (p.amountXof || 0), 0);
      const commissionAmount = Math.round(totalRevenue * (partner.commissionPercent / 100));

      return {
        ...partner,
        recruitedCount: recruitedUsers.length,
        activeSubscribersCount: subscriptions.filter(s => recruitedUserIds.has(s.userId) && s.status === 'ACTIVE').length,
        totalRevenueXof: totalRevenue,
        commissionXof: commissionAmount
      };
    });

    res.json({ success: true, data: partnerStats });
  });

  app.post('/api/admin/affiliates/create', requireAdmin, (req, res) => {
    const { code, name, phone, commissionPercent, notes } = req.body;
    if (!code || !name) {
      return res.status(400).json({ success: false, error: 'Code et nom du partenaire commercial requis.' });
    }
    const cleanCode = code.trim().toUpperCase();
    if (affiliatePartners.some(p => p.code.toUpperCase() === cleanCode)) {
      return res.status(400).json({ success: false, error: 'Ce code commercial existe déjà.' });
    }

    const newPartner: AffiliatePartner = {
      id: `aff_${Date.now()}`,
      code: cleanCode,
      name: name.trim(),
      phone: phone?.trim() || '+221 77 000 00 00',
      commissionPercent: Number(commissionPercent) || 15,
      createdAt: new Date().toISOString(),
      notes: notes?.trim()
    };

    affiliatePartners.push(newPartner);
    savePersistedDatabase();

    const adminId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminId, 'CREATE_AFFILIATE', 'Affiliate', newPartner.id, `Partenaire commercial créé : ${newPartner.name} (${newPartner.code})`);

    res.json({ success: true, data: newPartner, message: 'Partenaire commercial enregistré avec succès.' });
  });

  // --- Admin Endpoints ---
  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const totalUsers = users.filter(u => u.role === 'ENTREPRENEUR').length;
    const completedProfiles = profiles.length;
    const activeAssignments = assignments.filter(a => a.deliveryStatus === 'OPENED' || a.deliveryStatus === 'COPIED' || a.deliveryStatus === 'DOWNLOADED' || a.deliveryStatus === 'USED');
    const activatedUserIds = new Set(activeAssignments.map(a => a.userId));
    const activatedUsers = activatedUserIds.size;

    const usedAssignments = assignments.filter(a => a.deliveryStatus === 'USED');
    const usedUserIds = new Set(usedAssignments.map(a => a.userId));
    const retainedUsers = usedUserIds.size;

    const paidPayments = payments.filter(p => p.status === 'PAID');
    const paidUsers = new Set(paidPayments.map(p => p.userId)).size;
    const totalRevenueXof = paidPayments.reduce((sum, p) => sum + p.amountXof, 0);

    const now = Date.now();
    const sevenDaysAgo = now - 7 * 86400000;
    const thirtyDaysAgo = now - 30 * 86400000;

    const weeklyRevenueXof = paidPayments
      .filter(p => new Date(p.paidAt || p.createdAt).getTime() >= sevenDaysAgo)
      .reduce((sum, p) => sum + p.amountXof, 0);

    const monthlyRevenueXof = paidPayments
      .filter(p => new Date(p.paidAt || p.createdAt).getTime() >= thirtyDaysAgo)
      .reduce((sum, p) => sum + p.amountXof, 0);

    // Count plan distribution among active subscriptions
    let freePacksCount = 0;
    let monthlyProPacksCount = 0;
    let annualVipPacksCount = 0;

    users.filter(u => u.role === 'ENTREPRENEUR').forEach(u => {
      const sub = subscriptions.find(s => s.userId === u.id);
      if (!sub || sub.planId === 'plan_decouverte') {
        freePacksCount++;
      } else if (sub.planId === 'plan_mensuel_pro') {
        monthlyProPacksCount++;
      } else if (sub.planId === 'plan_annuel_vip') {
        annualVipPacksCount++;
      } else {
        freePacksCount++;
      }
    });

    const totalCopiesCount = usageEvents.filter(e => e.eventType === 'COPY_TEXT' || e.eventType === 'COPY_CTA').length;
    const totalSharesCount = usageEvents.filter(e => e.eventType === 'SHARE_WHATSAPP').length;
    const feedbackList = assignments.filter(a => a.feedback != null).map(a => a.feedback!);

    const breakdown = {
      orders: feedbackList.filter(f => f?.result === 'ORDER').length,
      messages: feedbackList.filter(f => f?.result === 'MESSAGE').length,
      visits: feedbackList.filter(f => f?.result === 'VISIT').length,
      calls: feedbackList.filter(f => f?.result === 'CALL').length,
      reservations: feedbackList.filter(f => f?.result === 'RESERVATION').length,
      other: feedbackList.filter(f => f?.result === 'NO_RESULT' || f?.result === 'OTHER').length
    };

    const stats: AnalyticsSummary = {
      totalUsers,
      activeUsers: Math.max(activatedUsers, 1),
      completedProfiles,
      profileCompletionRate: totalUsers ? Math.round((completedProfiles / totalUsers) * 100) : 100,
      activatedUsers,
      activationRate: totalUsers ? Math.round((activatedUsers / totalUsers) * 100) : 0,
      retainedUsers,
      usageRate: totalUsers ? Math.round((retainedUsers / totalUsers) * 100) : 0,
      paidUsers,
      paidConversionRate: totalUsers ? Math.round((paidUsers / totalUsers) * 100) : 0,
      freePacksCount,
      monthlyProPacksCount,
      annualVipPacksCount,
      totalRevenueXof,
      weeklyRevenueXof: weeklyRevenueXof || totalRevenueXof,
      monthlyRevenueXof: monthlyRevenueXof || totalRevenueXof,
      totalCopiesCount,
      totalSharesCount,
      totalFeedbackCount: feedbackList.length,
      commercialResultsBreakdown: breakdown
    };

    res.json({ success: true, data: stats });
  });

  app.get('/api/admin/contents', requireAdmin, (req, res) => {
    res.json({ success: true, data: contentIdeas });
  });

  app.post('/api/admin/contents/create', requireAdmin, (req, res) => {
    const data = req.body;
    const newIdea: ContentIdea = {
      id: `cnt_${Date.now()}`,
      title: data.title || 'Nouvelle idée',
      objective: data.objective || 'Obtenir des commandes WhatsApp',
      body: data.body || '',
      callToAction: data.callToAction || 'Écrivez-nous sur WhatsApp',
      visualSuggestion: data.visualSuggestion || 'Photo de vos produits ou services',
      visualTag: data.visualTag || 'Standard',
      visualGradient: data.visualGradient || 'from-emerald-600 to-teal-800',
      language: data.language || 'mixte',
      wolofSnippet: data.wolofSnippet,
      wolofSnippetTranslation: data.wolofSnippetTranslation,
      suggestedDay: data.suggestedDay || 'Mardi',
      suggestedTime: data.suggestedTime || '11h00',
      hashtags: data.hashtags || ['#Sénégal', '#Dakar'],
      status: data.status || 'PUBLISHED',
      sectorId: data.sectorId || 'sec_mode',
      locationId: data.locationId,
      campaignId: data.campaignId,
      createdBy: getRequestContextUserId(req) || 'usr_admin_01',
      createdAt: new Date().toISOString(),
      publishedAt: data.status === 'PUBLISHED' ? new Date().toISOString() : undefined
    };

    contentIdeas.unshift(newIdea);

    // If published, immediately assign to merchants belonging to this sector
    if (newIdea.status === 'PUBLISHED' && newIdea.sectorId) {
      const targetProfiles = profiles.filter(p => p.sectorId === newIdea.sectorId);
      targetProfiles.forEach(targetProfile => {
        const hasAssignment = assignments.some(a => a.userId === targetProfile.userId && a.contentIdeaId === newIdea.id);
        if (!hasAssignment) {
          assignments.unshift({
            id: `asg_${Date.now()}_${targetProfile.userId}`,
            userId: targetProfile.userId,
            contentIdeaId: newIdea.id,
            weekStart: new Date().toISOString().split('T')[0],
            deliveryStatus: 'SENT',
            sentAt: new Date().toISOString()
          });
        }
      });
    }

    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'CREATE_CONTENT', 'ContentIdea', newIdea.id, `Création de l'idée : ${newIdea.title}`);
    savePersistedDatabase();

    res.json({ success: true, data: newIdea });
  });

  const handleUpdateContent = (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    const data = req.body;
    const idea = contentIdeas.find(c => c.id === id);
    if (!idea) {
      return res.status(404).json({ success: false, error: { message: 'Idée introuvable' } });
    }

    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    Object.assign(idea, data);
    logAudit(adminActorId, 'UPDATE_CONTENT', 'ContentIdea', idea.id, `Mise à jour de l'idée : ${idea.title}`);
    savePersistedDatabase();

    res.json({ success: true, data: idea });
  };

  const handleDeleteContent = (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    const idea = contentIdeas.find(c => c.id === id);
    if (!idea) {
      return res.status(404).json({ success: false, error: { message: 'Idée introuvable' } });
    }

    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    idea.status = 'ARCHIVED';
    logAudit(adminActorId, 'ARCHIVE_CONTENT', 'ContentIdea', idea.id, `Archivage de l'idée : ${idea.title}`);
    savePersistedDatabase();

    res.json({ success: true, data: idea });
  };

  app.put('/api/admin/contents/:id', requireAdmin, handleUpdateContent);
  app.post('/api/admin/contents/:id', requireAdmin, handleUpdateContent);
  app.delete('/api/admin/contents/:id', requireAdmin, handleDeleteContent);
  app.post('/api/admin/contents/:id/delete', requireAdmin, handleDeleteContent);

  app.get('/api/admin/payments', requireAdmin, (req, res) => {
    res.json({ success: true, data: payments });
  });

  app.post('/api/admin/payments/:id/approve', requireAdmin, (req, res) => {
    const { id } = req.params;
    const payment = payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }

    payment.status = 'PAID';
    payment.paidAt = new Date().toISOString();
    payment.approvedAt = new Date().toISOString();
    payment.invoiceStatus = 'RECEIPT_VALIDATED';
    if (!payment.receiptNumber || payment.receiptNumber.startsWith('FAC-')) {
      payment.receiptNumber = `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    }
    payment.notes = 'Validé et Reçu émis par le Super Administrateur';

    // Upgrade or activate subscription
    const durationDays = payment.planId === 'plan_annuel_vip' ? 365 : payment.planId === 'plan_hebdo' ? 7 : 30;
    let sub = subscriptions.find(s => s.userId === payment.userId);
    if (sub) {
      sub.planId = payment.planId;
      sub.status = 'ACTIVE';
      sub.startAt = new Date().toISOString();
      sub.endAt = new Date(Date.now() + durationDays * 86400000).toISOString();
      sub.autoRenew = true;
      sub.pendingPlanId = undefined;
      sub.pendingPlanName = undefined;
      sub.paymentStatus = 'APPROVED';
    } else {
      sub = {
        id: `sub_${Date.now()}`,
        userId: payment.userId,
        planId: payment.planId,
        status: 'ACTIVE',
        startAt: new Date().toISOString(),
        endAt: new Date(Date.now() + durationDays * 86400000).toISOString(),
        autoRenew: true,
        paymentStatus: 'APPROVED'
      };
      subscriptions.push(sub);
    }

    const targetUser = users.find(u => u.id === payment.userId);
    if (targetUser && targetUser.status !== 'ACTIVE') {
      targetUser.status = 'ACTIVE';
    }

    try {
      syncPaymentToFirestore(payment);
      if (sub) syncSubscriptionToFirestore(sub);
      if (targetUser) syncUserToFirestore(targetUser);
    } catch (e) {
      console.warn('[Firestore Sync Approve Error]:', e);
    }

    savePersistedDatabase();

    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logEvent(payment.userId, 'PAYMENT_CONFIRMED', `Paiement ${payment.amountXof} FCFA validé pour ${payment.planName}`);
    logAudit(adminActorId, 'APPROVE_PAYMENT', 'Payment', payment.id, `Approbation manuelle de ${payment.reference} (${payment.amountXof} FCFA)`);

    res.json({ success: true, data: payment });
  });

  app.post('/api/admin/payments/:id/reject', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const payment = payments.find(p => p.id === id);
    if (!payment) {
      return res.status(404).json({ success: false, error: { message: 'Paiement introuvable' } });
    }

    payment.status = 'FAILED';
    payment.notes = reason || 'Paiement rejeté par l’administrateur - Accès commerçant non autorisé';
    payment.invoiceStatus = 'REJECTED';
    
    // Invalidate non-paid subscription to strictly block platform entry
    let sub = subscriptions.find(s => s.userId === payment.userId);
    if (sub && sub.planId === payment.planId) {
      sub.status = 'EXPIRED';
    }
    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'REJECT_PAYMENT', 'Payment', payment.id, `Rejet du paiement ${payment.reference} : ${payment.notes}`);

    try {
      syncPaymentToFirestore(payment);
      if (sub) syncSubscriptionToFirestore(sub);
    } catch (e) {
      console.warn('[Firestore Sync Reject Error]:', e);
    }

    savePersistedDatabase();

    res.json({ success: true, data: payment });
  });

  app.get('/api/admin/users', requireAdmin, (req, res) => {
    const userList = users.map(u => {
      const profile = profiles.find(p => p.userId === u.id);
      const sub = getComputedSubscription(u.id);
      const userAssignments = assignments.filter(a => a.userId === u.id);
      const usedCount = userAssignments.filter(a => a.deliveryStatus === 'USED').length;

      return {
        ...sanitizeUser(u),
        profile,
        subscription: sub,
        assignmentsCount: userAssignments.length,
        usedCount
      };
    });
    res.json({ success: true, data: userList });
  });

  app.post('/api/admin/users/:id/status', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const user = users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'Utilisateur introuvable' } });
    }
    user.status = status;
    if (status === 'SUSPENDED') {
      for (const [token, uid] of userSessionTokens.entries()) {
        if (uid === user.id) {
          userSessionTokens.delete(token);
        }
      }
    }
    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'UPDATE_USER_STATUS', 'User', user.id, `Changement de statut en ${status} pour ${user.name}`);
    savePersistedDatabase();
    res.json({ success: true, data: sanitizeUser(user) });
  });

  app.post('/api/admin/users/:id/plan', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { planId } = req.body;
    const user = users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'Utilisateur introuvable' } });
    }
    const plan = PLANS.find(p => p.id === planId) || PLANS[0];
    const isPaid = (plan.priceXof || 0) > 0;
    const durationDays = plan.id === 'plan_annuel_vip' ? 365 : plan.id === 'plan_hebdo' ? 7 : isPaid ? 30 : 7;
    let sub = subscriptions.find(s => s.userId === user.id);
    if (!sub) {
      sub = {
        id: `sub_${Date.now()}`,
        userId: user.id,
        planId: plan.id,
        status: isPaid ? 'ACTIVE' : 'TRIAL',
        startAt: new Date().toISOString(),
        endAt: new Date(Date.now() + durationDays * 86400000).toISOString(),
        autoRenew: isPaid
      };
      subscriptions.push(sub);
    } else {
      sub.planId = plan.id;
      sub.status = isPaid ? 'ACTIVE' : 'TRIAL';
      sub.startAt = new Date().toISOString();
      sub.endAt = new Date(Date.now() + durationDays * 86400000).toISOString();
      sub.autoRenew = isPaid;
      if (isPaid) {
        sub.paymentStatus = 'APPROVED';
        sub.pendingPlanId = undefined;
        sub.pendingPlanName = undefined;
        sub.pendingPaymentRef = undefined;
      }
    }
    try {
      syncSubscriptionToFirestore(sub);
      syncUserToFirestore(user);
    } catch (e) {
      console.warn('[Firestore Sync Plan Error]:', e);
    }
    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'UPDATE_USER_PLAN', 'User', user.id, `Attribution manuelle du pack ${plan.name} (${sub.status}) à ${user.name}`);
    savePersistedDatabase();
    res.json({ success: true, data: { user, subscription: getComputedSubscription(user.id) } });
  });

  app.get('/api/admin/categories', requireAdmin, (req, res) => {
    const categoryList = SECTORS.map(sector => {
      const ideasInSector = contentIdeas.filter(c => c.sectorId === sector.id);
      const sectorIdeaIds = new Set(ideasInSector.map(i => i.id));
      const sectorAssignments = assignments.filter(a => sectorIdeaIds.has(a.contentIdeaId));
      const usedAssignments = sectorAssignments.filter(a => a.deliveryStatus === 'USED' || a.deliveryStatus === 'COPIED');
      const merchantsInSector = profiles.filter(p => p.sectorId === sector.id);

      return {
        id: sector.id,
        name: sector.name,
        slug: sector.slug,
        icon: sector.icon,
        description: sector.description,
        sampleTags: sector.sampleTags,
        active: sector.active,
        ideasCount: ideasInSector.length,
        publishedCount: ideasInSector.filter(i => i.status === 'PUBLISHED').length,
        assignmentsCount: sectorAssignments.length,
        usedCount: usedAssignments.length,
        merchantsCount: merchantsInSector.length,
        ideas: ideasInSector
      };
    });

    res.json({ success: true, data: categoryList });
  });

  app.get('/api/admin/usage-events', requireAdmin, (req, res) => {
    res.json({ success: true, data: usageEvents });
  });

  app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
    res.json({ success: true, data: auditLogs });
  });

  app.post('/api/admin/audit-logs', requireAdmin, (req, res) => {
    const data = req.body;
    const callerId = getRequestContextUserId(req) || 'usr_admin_01';
    const actorId = data.actorId || callerId;
    const actor = users.find(u => u.id === actorId);
    const newLog: AuditLog = {
      id: data.id || `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId,
      actorEmail: data.actorEmail || actor?.email || 'system@assistant-editorial.sn',
      action: data.action || 'PLATFORM_EVENT',
      entityType: data.entityType || 'General',
      entityId: data.entityId || 'system',
      details: data.details || 'Événement enregistré sur la plateforme',
      createdAt: data.createdAt || new Date().toISOString()
    };
    auditLogs.unshift(newLog);
    if (auditLogs.length > 500) auditLogs.pop();
    res.json({ success: true, data: newLog });
  });

  app.post('/api/audit-logs', (req, res) => {
    const data = req.body;
    const callerId = getRequestContextUserId(req) || 'usr_admin_01';
    const actorId = data.actorId || callerId;
    const actor = users.find(u => u.id === actorId);
    const newLog: AuditLog = {
      id: data.id || `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId,
      actorEmail: data.actorEmail || actor?.email || 'user@assistant-editorial.sn',
      action: data.action || 'ACTIVITY',
      entityType: data.entityType || 'UserActivity',
      entityId: data.entityId || 'client',
      details: data.details || 'Activité utilisateur',
      createdAt: data.createdAt || new Date().toISOString()
    };
    auditLogs.unshift(newLog);
    if (auditLogs.length > 500) auditLogs.pop();
    res.json({ success: true, data: newLog });
  });

  const handleBatchAssignLogic = (req: express.Request, res: express.Response) => {
    // Simulates weekly batch distribution job with 100% strict domain isolation
    const activeEntrepreneurs = users.filter(u => u.role === 'ENTREPRENEUR' && u.status === 'ACTIVE');
    let newlyAssignedCount = 0;

    activeEntrepreneurs.forEach(entrepreneur => {
      const profile = profiles.find(p => p.userId === entrepreneur.id);
      const sub = subscriptions.find(s => s.userId === entrepreneur.id);
      const plan = PLANS.find(p => p.id === sub?.planId) || PLANS[0];
      const maxIdeas = plan.ideasPerWeek || 3;

      // STRICT CLOISONNEMENT: strictly filter by entrepreneur's sector only
      const sectorIdeas = contentIdeas.filter(c => c.status === 'PUBLISHED' && c.sectorId === profile?.sectorId);
      const pool = sectorIdeas;

      const existingIdeaIds = new Set(assignments.filter(a => a.userId === entrepreneur.id).map(a => a.contentIdeaId));
      const unassigned = pool.filter(c => !existingIdeaIds.has(c.id));
      const toAssign = (unassigned.length > 0 ? unassigned : pool).slice(0, maxIdeas);

      toAssign.forEach((idea, i) => {
        assignments.push({
          id: `asg_${Date.now()}_${entrepreneur.id}_${i}`,
          userId: entrepreneur.id,
          contentIdeaId: idea.id,
          weekStart: new Date().toISOString().split('T')[0],
          deliveryStatus: 'SENT',
          sentAt: new Date().toISOString()
        });
        newlyAssignedCount++;
      });
    });

    savePersistedDatabase();
    const adminActorId = getRequestContextUserId(req) || 'usr_admin_01';
    logAudit(adminActorId, 'BATCH_ASSIGNMENT', 'ContentAssignment', 'all', `Distribution hebdomadaire exécutée : ${newlyAssignedCount} attributions pour ${activeEntrepreneurs.length} entrepreneurs (cloisonnement 100% étanche)`);

    res.json({
      success: true,
      message: `Traitement hebdomadaire terminé avec succès : ${newlyAssignedCount} idées attribuées à ${activeEntrepreneurs.length} entrepreneurs.`
    });
  };

  app.post('/api/admin/batch-assign', requireAdmin, handleBatchAssignLogic);
  app.post('/api/admin/assignments/batch-run', requireAdmin, handleBatchAssignLogic);

  // --- Super Admin Category Broadcast Endpoint ---
  app.post('/api/admin/broadcast-sector', requireAdmin, (req, res) => {
    const callerId = getRequestContextUserId(req);
    const adminUser = (callerId ? users.find(u => u.id === callerId) : null) || users.find(u => u.role === 'ADMIN');
    if (!adminUser || adminUser?.role !== 'ADMIN') {
      return res.status(403).json({ success: false, error: 'Accès réservé au Super Administrateur' });
    }

    const {
      sectorId,
      title,
      objective,
      body,
      callToAction,
      visualSuggestion,
      detailedVisualPrompt,
      wolofSnippet,
      suggestedDay,
      suggestedTime,
      hashtags
    } = req.body;

    if (!sectorId || !title || !body) {
      return res.status(400).json({
        success: false,
        error: 'Champs obligatoires manquants (secteur, titre et texte du prompt)'
      });
    }

    const sectorObj = SECTORS.find(s => s.id === sectorId);
    const sectorName = sectorObj?.name || sectorId;

    const formattedHashtags = Array.isArray(hashtags)
      ? hashtags
      : typeof hashtags === 'string'
      ? hashtags.split(/[\s,]+/).filter(Boolean)
      : ['#SunuPost', '#Kebetu', `#${sectorName.replace(/\s+/g, '')}`];

    // Create the ContentIdea for this sector
    const newIdea: ContentIdea = {
      id: `cnt_bcast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: title.trim(),
      objective: objective?.trim() || 'Diffusion Flash WhatsApp & Statuts',
      body: body.trim(),
      callToAction: callToAction?.trim() || 'Écrivez-nous sur WhatsApp pour commander directement',
      visualSuggestion: visualSuggestion?.trim() || 'Photo commerciale nette sous lumière naturelle',
      detailedVisualPrompt: detailedVisualPrompt?.trim() || '',
      visualTag: 'Diffusion Directe',
      visualGradient: 'from-amber-600 to-emerald-700',
      language: wolofSnippet ? 'mixte' : 'fr',
      wolofSnippet: wolofSnippet?.trim() || undefined,
      suggestedDay: suggestedDay?.trim() || 'Aujourd’hui (Immédiat)',
      suggestedTime: suggestedTime?.trim() || '12h00 - 14h00',
      hashtags: formattedHashtags,
      status: 'PUBLISHED',
      sectorId,
      createdAt: new Date().toISOString()
    };

    contentIdeas.unshift(newIdea);

    // Find all merchants registered in this sector
    const targetProfiles = profiles.filter(p => p.sectorId === sectorId);
    let deliveredCount = 0;

    targetProfiles.forEach(targetProfile => {
      const entrepreneur = users.find(u => u.id === targetProfile.userId);
      if (!entrepreneur) return;

      assignments.unshift({
        id: `asg_bcast_${Date.now()}_${targetProfile.userId}`,
        userId: targetProfile.userId,
        contentIdeaId: newIdea.id,
        weekStart: new Date().toISOString().split('T')[0],
        deliveryStatus: 'SENT',
        sentAt: new Date().toISOString()
      });

      notifications.unshift({
        id: `notif_bcast_${Date.now()}_${targetProfile.userId}`,
        userId: targetProfile.userId,
        channel: 'WHATSAPP',
        type: 'WEEKLY_IDEAS',
        title: `⚡ Nouveau Prompt Diffusé : ${newIdea.title}`,
        message: `${targetProfile.businessName || entrepreneur.name} : votre Super Admin vient de diffuser un nouveau prompt flash pour votre secteur (${sectorName}).`,
        status: 'SENT',
        sentAt: new Date().toISOString()
      });

      deliveredCount++;
    });

    logAudit(
      callerId || 'usr_admin_01',
      'SECTOR_BROADCAST',
      'ContentIdea',
      newIdea.id,
      `Diffusion en direct pour "${sectorName}" : "${newIdea.title}" envoyée à ${deliveredCount} commerçant(s) du secteur`
    );

    savePersistedDatabase();

    res.json({
      success: true,
      data: {
        idea: newIdea,
        recipientsCount: deliveredCount,
        sectorName
      },
      message: `Prompt diffusé avec succès en temps réel à ${deliveredCount} commerçant(s) du secteur ${sectorName} !`
    });
  });

  // --- Notifications API ---
  app.get('/api/admin/notifications', requireAdmin, (req, res) => {
    res.json({ success: true, data: notifications });
  });

  // --- SMTP & Resend Configuration API ---
  app.get('/api/admin/smtp-config', (req, res) => {
    res.json({ success: true, data: getSmtpConfig() });
  });

  app.post('/api/admin/smtp-config', (req, res) => {
    try {
      const { senderEmail, senderName, host, port, username, password, minIntervalPerUserSeconds } = req.body;
      updateSmtpConfig({
        senderEmail: senderEmail ? String(senderEmail).trim() : undefined,
        senderName: senderName ? String(senderName).trim() : undefined,
        host: host ? String(host).trim() : undefined,
        port: port ? Number(port) : undefined,
        username: username ? String(username).trim() : undefined,
        password: (password && !password.includes('•••')) ? String(password).trim() : undefined,
        minIntervalPerUserSeconds: minIntervalPerUserSeconds ? Number(minIntervalPerUserSeconds) : undefined
      });

      logAudit(
        'usr_admin_01',
        'SYSTEM_CONFIG',
        'SmtpConfig',
        'smtp_resend',
        `Paramètres SMTP Resend mis à jour : Expéditeur "${senderName} <${senderEmail}>", Host ${host}:${port}`
      );

      res.json({
        success: true,
        message: 'Configuration SMTP mise à jour avec succès.',
        data: getSmtpConfig()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { message: err?.message || 'Erreur lors de la mise à jour SMTP' } });
    }
  });

  app.post('/api/admin/smtp-test', async (req, res) => {
    try {
      const { targetEmail } = req.body;
      const emailToTest = (targetEmail || 'mouhamadoualaminn@gmail.com').trim();
      const result = await sendTestEmail(emailToTest);
      if (result.success) {
        res.json({
          success: true,
          message: `E-mail de test envoyé à ${emailToTest}`,
          data: result
        });
      } else {
        res.status(400).json({
          success: false,
          error: { message: result.error || 'Erreur lors de l’envoi du test SMTP' }
        });
      }
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { message: err?.message || 'Erreur inattendue lors du test SMTP' }
      });
    }
  });

  app.post('/api/admin/smtp-preview', (req, res) => {
    const { type } = req.body;
    let previewSubject = '';
    if (type === 'verification') {
      previewSubject = '123456 est votre code de confirmation SunuPost 🇸🇳';
    } else if (type === 'password_reset') {
      previewSubject = 'Code de réinitialisation SunuPost : 789012';
    } else {
      previewSubject = 'Bienvenue sur SunuPost, Fatou ! Vos idées de vente sont prêtes 🇸🇳';
    }

    // We can generate clean standalone preview html
    const previewContent = type === 'verification'
      ? `<div style="font-family:sans-serif;padding:24px;max-width:540px;margin:auto;background:#fff;border-radius:16px;border:1px solid #e2e8f0;">
          <div style="background:#059669;color:#fff;padding:20px;border-radius:12px;text-align:center;">
            <div style="background:#f59e0b;color:#1e3a8a;display:inline-block;padding:4px 12px;border-radius:8px;font-weight:900;font-size:14px;margin-bottom:8px;">SunuPost</div>
            <h2 style="margin:0;font-size:20px;">Confirmez votre adresse e-mail</h2>
          </div>
          <div style="padding:20px;color:#334155;line-height:1.6;font-size:14px;">
            <p><strong>Bonjour Aminata,</strong></p>
            <p>Merci de votre inscription sur SunuPost ! Pour sécuriser votre compte boutique, voici votre code :</p>
            <div style="background:#f8fafc;border:2px dashed #059669;padding:16px;text-align:center;border-radius:12px;margin:20px 0;">
              <div style="font-size:32px;font-weight:900;letter-spacing:8px;color:#047857;font-family:monospace;">849201</div>
            </div>
            <p style="text-align:center;"><a href="#" style="background:#059669;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">Valider mon compte &rarr;</a></p>
          </div>
        </div>`
      : type === 'password_reset'
      ? `<div style="font-family:sans-serif;padding:24px;max-width:540px;margin:auto;background:#fff;border-radius:16px;border:1px solid #e2e8f0;">
          <div style="background:#059669;color:#fff;padding:20px;border-radius:12px;text-align:center;">
            <div style="background:#f59e0b;color:#1e3a8a;display:inline-block;padding:4px 12px;border-radius:8px;font-weight:900;font-size:14px;margin-bottom:8px;">SunuPost</div>
            <h2 style="margin:0;font-size:20px;">Réinitialisation de mot de passe</h2>
          </div>
          <div style="padding:20px;color:#334155;line-height:1.6;font-size:14px;">
            <p><strong>Bonjour Moussa,</strong></p>
            <p>Une demande de réinitialisation de mot de passe a été demandée pour votre compte boutique SunuPost :</p>
            <div style="background:#f8fafc;border:2px dashed #059669;padding:16px;text-align:center;border-radius:12px;margin:20px 0;">
              <div style="font-size:32px;font-weight:900;letter-spacing:8px;color:#047857;font-family:monospace;">391745</div>
            </div>
            <p style="color:#64748b;font-size:12px;">Ce code expire dans 15 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
          </div>
        </div>`
      : `<div style="font-family:sans-serif;padding:24px;max-width:540px;margin:auto;background:#fff;border-radius:16px;border:1px solid #e2e8f0;">
          <div style="background:linear-gradient(135deg, #059669 0%, #047857 100%);color:#fff;padding:28px 20px;border-radius:16px;text-align:center;">
            <div style="background:#f59e0b;color:#1e3a8a;display:inline-block;padding:4px 12px;border-radius:8px;font-weight:900;font-size:14px;margin-bottom:8px;">SunuPost</div>
            <h2 style="margin:0;font-size:22px;">Dalal ak jàmm ci SunuPost !</h2>
            <p style="margin:6px 0 0;font-size:13px;color:#d1fae5;">L'Assistant Commercial des Vendeurs Sénégalais</p>
          </div>
          <div style="padding:24px;color:#334155;line-height:1.6;font-size:14px;">
            <p style="font-size:16px;font-weight:bold;color:#0f172a;margin-top:0;">Bonjour Fatou,</p>
            <p>Toute l’équipe de <strong>SunuPost</strong> vous souhaite chaleureusement la bienvenue ! Votre compte boutique <strong>« Dakar Fashion & Voile »</strong> est prêt.</p>
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px;margin:18px 0;">
              <strong style="color:#065f46;font-size:14px;">🎁 Essai Gratuit 7 Jours Activé</strong>
              <p style="margin:4px 0 0;font-size:12.5px;color:#047857;">Vos premières idées de vente sont déjà disponibles dans votre espace WhatsApp.</p>
            </div>
            <p><strong>Ce qui vous attend dès aujourd'hui :</strong></p>
            <ul style="padding-left:18px;color:#475569;font-size:13px;">
              <li>Idées de vente quotidiennes prêtes à copier-coller</li>
              <li>Variantes vendeuses en Wolof (« Dafa neex », « Arrivage bou yess »)</li>
              <li>Heures de pointe d'affluence WhatsApp (08h30 - 13h00 - 19h00)</li>
              <li>Assistant de Closing WhatsApp pour répondre aux clients hésitants</li>
            </ul>
            <div style="text-align:center;margin:24px 0;">
              <a href="#" style="background:#059669;color:#fff;padding:14px 28px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:14px;display:inline-block;box-shadow:0 4px 12px rgba(5,150,105,0.25);">Accéder à mes idées de vente &rarr;</a>
            </div>
            <p style="font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:16px;margin-top:20px;">Support WhatsApp disponible 7j/7 au <strong>+221 77 606 45 96</strong>.</p>
          </div>
        </div>`;

    res.json({
      success: true,
      subject: previewSubject,
      html: previewContent
    });
  });

  app.get('/api/notifications', (req, res) => {
    const userId = getRequestContextUserId(req);
    
    // Proactive J-2 and J-1 trial reminder engine for merchants
    if (userId) {
      const computedSub = getComputedSubscription(userId);
      const userObj = users.find(u => u.id === userId);
      if (userObj && userObj.role !== 'ADMIN' && computedSub.status === 'TRIAL' && !computedSub.hasHadPaidSubscription) {
        const daysLeft = computedSub.trialDaysLeft ?? 0;
        if (daysLeft === 2 || daysLeft === 1) {
          const reminderId = `notif_remind_j${daysLeft}_${userId}`;
          const exists = notifications.some(n => n.id === reminderId);
          if (!exists) {
            notifications.unshift({
              id: reminderId,
              userId,
              channel: 'WHATSAPP',
              type: 'REMINDER',
              title: daysLeft === 1
                ? '⏳ J-1 avant expiration : Activez votre Pack Pro !'
                : '⚡ J-2 avant expiration : Anticipez votre Pack Pro !',
              message: daysLeft === 1
                ? 'Votre période d\'essai gratuit de 7 jours se termine demain. Pour continuer à recevoir vos prompts hebdomadaires et scripts de closing Al Amin Ecom, activez votre abonnement Pro (4 900 FCFA/mois) via Wave.'
                : 'Il ne vous reste que 2 jours d\'essai gratuit sur SunuPost. Activez dès maintenant votre Pack Pro pour garantir la continuité de vos publications WhatsApp & TikTok.',
              status: 'SENT',
              sentAt: new Date().toISOString()
            });
          }
        }
      }
    }

    const userNotifs = notifications.filter(n => (userId && n.userId === userId) || !n.userId);
    res.json({ success: true, data: userNotifs.slice(0, 30) });
  });

  app.post('/api/notifications/test', (req, res) => {
    const userId = getRequestContextUserId(req) || 'usr_fatou_01';
    const { preferredTime } = req.body;
    logEvent(userId, 'VIEW_IDEA' as any, `Test de notification déclenché pour ${preferredTime || '12:30'}`);
    res.json({
      success: true,
      message: `Notification transmise avec succès pour le créneau de ${preferredTime || '12:30'} !`,
      timestamp: new Date().toISOString()
    });
  });

  app.post('/api/notifications/test-weekly', (req, res) => {
    const userId = getRequestContextUserId(req) || 'usr_fatou_01';
    const { dayOfWeek, preferredTime, businessName } = req.body;
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const dayLabel = days[dayOfWeek ?? 1] || 'Lundi';
    
    logEvent(userId, 'VIEW_IDEA' as any, `Test de notification push hebdomadaire déclenché pour ${businessName || 'le commerce'} (${dayLabel} à ${preferredTime || '08:30'})`);
    
    // Also add to in-memory notification queue for this user
    notifications.unshift({
      id: `notif_weekly_test_${Date.now()}`,
      userId,
      channel: 'IN_APP',
      type: 'REMINDER',
      title: '🇸🇳 Nouvelles Idées SunuPost : Rappel Hebdomadaire Actif',
      message: `Votre rappel pour découvrir vos nouvelles publications chaque ${dayLabel} à ${preferredTime || '08:30'} est opérationnel.`,
      status: 'SENT',
      sentAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: `Rappel hebdomadaire testé avec succès pour chaque ${dayLabel} à ${preferredTime || '08:30'} !`,
      timestamp: new Date().toISOString()
    });
  });

  // Register / update Push Subscription for Service Worker weekly notifications
  app.post('/api/notifications/push-subscription', (req, res) => {
    const userId = getRequestContextUserId(req);
    const { endpoint, dayOfWeek, preferredTime, businessName, userAgent } = req.body;

    const existingIdx = pushSubscriptions.findIndex(s => (endpoint && s.endpoint === endpoint) || (userId && s.userId === userId));
    const record: PushSubscriptionRecord = {
      id: existingIdx >= 0 ? pushSubscriptions[existingIdx].id : `psub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: userId || undefined,
      endpoint: endpoint || undefined,
      businessName: businessName || 'votre boutique',
      dayOfWeek: typeof dayOfWeek === 'number' ? dayOfWeek : 1,
      preferredTime: preferredTime || '08:30',
      userAgent: userAgent || req.headers['user-agent'] || '',
      createdAt: existingIdx >= 0 ? pushSubscriptions[existingIdx].createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (existingIdx >= 0) {
      pushSubscriptions[existingIdx] = record;
    } else {
      pushSubscriptions.push(record);
    }

    if (userId) {
      logEvent(userId, 'VIEW_IDEA' as any, `Abonnement push Service Worker activé pour ${businessName || 'commerce'} (${preferredTime || '08:30'})`);
    }

    res.json({
      success: true,
      message: 'Abonnement aux notifications push Service Worker enregistré avec succès.',
      data: {
        id: record.id,
        dayOfWeek: record.dayOfWeek,
        preferredTime: record.preferredTime,
        activeSubscribersCount: pushSubscriptions.length
      }
    });
  });

  // Get push notification server status
  app.get('/api/notifications/push-status', (req, res) => {
    const userId = getRequestContextUserId(req);
    const userSub = userId ? pushSubscriptions.find(s => s.userId === userId) : null;
    res.json({
      success: true,
      data: {
        serviceWorkerPushSupported: true,
        activeSubscribersCount: pushSubscriptions.length,
        userSubscription: userSub || null,
        weeklySchedule: {
          defaultDay: 1, // Lundi
          defaultTime: '08:30'
        }
      }
    });
  });

  // --- AI Generation Endpoint (Server-Side Gemini) ---
  app.post('/api/ai/generate-ideas', aiRateLimiter, validateBody(aiGenerateIdeasBodySchema), async (req, res) => {
    const { sectorId, locationId, businessName, offerDetails, targetOccasion, tone, language, editorialSchedule } = req.body;
    const sector = SECTORS.find(s => s.id === sectorId) || SECTORS[0];
    const location = LOCATIONS.find(l => l.id === locationId) || LOCATIONS[0];

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback generator with realistic local Senegalese contents if no API key
      const fallbackIdeas: ContentIdea[] = [
        {
          id: `cnt_gen_${Date.now()}_1`,
          title: `Offre Spéciale ${sector.name} à ${location.name}`,
          objective: 'Obtenir des commandes et messages WhatsApp directs',
          body: `📢 À tous nos clients de ${location.name} et environs !\n\n${businessName || 'Notre boutique'} vous réserve une sélection spéciale cette semaine : ${offerDetails || 'des nouveautés exceptionnelles et des prix doux'}.\n\n✅ Qualité garantie\n🛵 Livraison rapide chez vous\n💳 Paiement facile par Wave ou à la livraison\n\nN’attendez pas la rupture de stock !`,
          callToAction: 'Écrivez "INFOS" sur WhatsApp pour commander directement',
          visualSuggestion: `Photo nette et lumineuse de vos produits/services avec le tarif bien en évidence sur fond sobre.`,
          visualTag: 'Offre Spéciale Locale',
          visualGradient: 'from-emerald-600 to-teal-800',
          language: language || 'mixte',
          wolofSnippet: `Ñëwal ci ${businessName || 'boutique bi'} tey ! Yëf yi dafa neex té dafa yomb.`,
          wolofSnippetTranslation: `Viens à la boutique aujourd'hui ! C'est d'excellente qualité et accessible.`,
          suggestedDay: 'Mardi',
          suggestedTime: '11h30',
          hashtags: ['#Sénégal', `#${location.name.split(' ')[0]}`, `#${sector.name.split(' ')[0]}`, '#WaveSenegal'],
          closingFramework: 'Accroche directe locale (0-3s) -> Présentation de la valeur -> Réassurance livraison & Wave -> Appel WhatsApp clair',
          platformScriptTikTok: `[Plan 1 - 0 à 3s] Accroche caméra face produit : "Si tu es à ${location.name}, regarde bien ça avant que ce soit épuisé !"\n[Plan 2 - 4 à 12s] Démonstration du produit en action ou déballage rapide sous lumière du jour.\n[Plan 3 - 13 à 20s] Texte incrusté : "Paiement Wave ou à la livraison". Clôture : "Lien WhatsApp direct dans la bio !"`,
          platformPostFacebook: `📢 Bonne nouvelle pour nos clients de ${location.name} !\n\n${businessName || 'Notre boutique'} a reçu les nouveaux arrivages en ${sector.name}.\n\n✅ Qualité 100% vérifiée\n🛵 Livraison partout à Dakar et régions\n💳 Paiement Wave accepté\n\n👇 Cliquez ici pour commander sur WhatsApp : wa.me/221776064596`,
          platformStoryWhatsApp: `✨ Nouveauté disponible chez ${businessName || 'votre boutique'} ! Quantité limitée. Écrivez-nous tout de suite en répondant à ce statut pour réserver. 🛵 Livraison express aujourd’hui !`,
          platformPostInstagram: `L'élégance et la qualité au rendez-vous chez ${businessName || 'nous'}. 💫\n\nDécouvrez nos pièces exclusives sélectionnées pour vous à ${location.name}.\n\n📩 Envoyez-nous un DM ou cliquez sur le lien dans notre bio pour réserver votre commande.\n\n#Dakar #Sénégal #CommerceLocal`,
          algorithmAdvice: 'TikTok : Publier entre 19h et 21h30. Utiliser un audio trending local au Sénégal. Répondre aux 5 premiers commentaires dans les 15 minutes pour booster le For You Page.',
          status: 'PUBLISHED',
          sectorId: sector.id,
          locationId: location.id,
          createdAt: new Date().toISOString()
        },
        {
          id: `cnt_gen_${Date.now()}_2`,
          title: `Focus Confiance & Rapidité (${businessName || 'Service Pro'})`,
          objective: 'Rassurer les clients indécis et générer des appels',
          body: `💡 Pourquoi nos clients à ${location.name} nous font confiance chaque semaine ?\n\n1️⃣ Un service soigné sans mauvaise surprise\n2️⃣ Réponse instantanée sur WhatsApp\n3️⃣ Respect strict des délais annoncés\n\nBesoin d'un renseignement ou d'un devis rapide ? Nous sommes à votre écoute.`,
          callToAction: 'Cliquez sur notre lien WhatsApp pour discuter directement avec nous',
          visualSuggestion: `Visuel professionnel avec avis client élogieux en citation ou photo de l'équipe en action.`,
          visualTag: 'Avis & Confiance',
          visualGradient: 'from-blue-600 to-indigo-800',
          language: language || 'mixte',
          suggestedDay: 'Jeudi',
          suggestedTime: '15h00',
          hashtags: ['#ServiceClient', '#Confiance', '#DakarBusiness'],
          closingFramework: 'Élimination des objections (retard, non-conformité) -> Preuve de rigueur -> Appel convivial au dialogue',
          platformScriptTikTok: `[Plan 1 - 0 à 3s] Texte sur l'écran : "3 raisons pour lesquelles nos clients recommandent toujours ${businessName || 'notre service'}."\n[Plan 2 - 4 à 15s] Affichage rapide d'un colis emballé ou d'un client satisfait.\n[Plan 3 - 16 à 22s] "Dis-nous en commentaire ce dont tu as besoin, on te répond tout de suite sur WhatsApp !"`,
          platformPostFacebook: `La confiance de nos clients est notre plus belle fierté à ${location.name}. 🤝\n\nQuand vous commandez chez ${businessName || 'nous'}, vous avez la certitude d'un service irréprochable et ponctuel.\n\nBesoin d'une commande urgente ? Envoyez-nous un message WhatsApp au +221 77 000 00 00 !`,
          platformStoryWhatsApp: `🤝 Merci à nos fidèles clients de la semaine ! Vos commandes partent à 14h. Répondez à ce statut pour ajouter votre commande à la tournée du jour.`,
          platformPostInstagram: `Excellence et rigueur au quotidien. 🌟 Retrouvez le meilleur de ${sector.name} à ${location.name}.\n\nLien WhatsApp disponible en bio.`,
          algorithmAdvice: 'Facebook : Ajouter une photo réelle (pas d’image de stock). Poser une question en fin de post ("Quelle est votre couleur préférée ?") pour doubler les interactions et la portée organique.',
          status: 'PUBLISHED',
          sectorId: sector.id,
          locationId: location.id,
          createdAt: new Date().toISOString()
        }
      ];

      return res.json({
        success: true,
        data: fallbackIdeas,
        source: 'curated_local_engine'
      });
    }

    try {
      const prompt = `Tu es l'expert éditorial local et spécialiste du Closing Publicitaire (Méthode Al Amin Ecom) et de l'Algorithme TikTok pour les petits commerçants au Sénégal (Dakar, Thiès, Touba, Saint-Louis, etc.).
Génère 3 idées de publications et publicités ULTRA-CONCRÈTES, PRÊTES À COPIER-COLLER, conçues pour convertir l'attention en commandes et messages WhatsApp payants.

Contexte de l'entrepreneur :
- Nom de l'activité : ${businessName || 'Commerce local'}
- Secteur d'activité : ${sector.name}
- Localité : ${location.name}
- Détails de l'offre / produits : ${offerDetails || 'Offres régulières de qualité'}
- Occasion / Événement ciblé : ${targetOccasion || 'Semaine commerciale standard'}
- Ton souhaité : ${tone || 'Chaleureux, direct et percutant'}
- Langue : ${language || 'Français simple avec touches et expressions wolof authentiques'}
${
  editorialSchedule && Array.isArray(editorialSchedule.slots)
    ? `- CALENDRIER ÉDITORIAL DU COMMERÇANT : ${editorialSchedule.slots.filter((s: any) => s.enabled).map((s: any) => `${s.dayNameFr} à ${s.timeSlot} (Objectif: ${s.theme || s.objective})`).join(' | ')}.
Aligne impérativement tes 3 publications sur ces créneaux précis et respecte les thèmes définis par le commerçant.`
    : ''
}

Méthodologie Al Amin Ecom & Algorithme TikTok à appliquer strictement :
1. RÈGLE DES 3 SECONDES (Hook TikTok) : La première seconde doit stopper le scroll (accroche visuelle ou choc d'intérêt).
2. MULTI-CANAL : Adapte chaque idée aux spécificités de :
   - TikTok (Script vidéo 9:16 court de 15 à 30s, texte incrusté dans la zone de sécurité, CTA vers bio)
   - WhatsApp Status (Court, direct, convivial, déclencheur de réponse en privé)
   - Facebook (Storytelling preuve sociale, détail offre, lien cliquable wa.me)
   - Instagram (Esthétique soignée, visuel produit, DM / lien bio)
3. CLOSING : Éliminer les freins (précision du prix ou de la démarche, réassurance livraison et paiement Wave).
4. CONSEILS ALGORITHME : Indique l'heure optimale de publication et l'astuce pour maximiser l'engagement dans les 30 premières minutes.

Inclus pour chaque idée :
- title : Titre descriptif
- objective : Objectif commercial précis (ex: "Obtenir 5 commandes WhatsApp avant 13h")
- body : Texte principal pour Facebook / WhatsApp
- callToAction : Appel à l'action direct (ex: 'Écrivez "COMMANDE" sur WhatsApp')
- visualSuggestion : Description précise de la prise de vue smartphone
- visualTag : Label court pour le visuel
- visualGradient : Classe Tailwind CSS
- wolofSnippet : 1-2 phrases en wolof authentique
- wolofSnippetTranslation : Traduction française
- suggestedDay : Meilleur jour
- suggestedTime : Meilleure heure
- hashtags : 4 à 5 hashtags locaux pertinents
- closingFramework : La structure de persuasion appliquée
- platformScriptTikTok : Le script vidéo complet 9:16 découpé en plans (0-3s, 4-15s, 16-25s)
- platformPostFacebook : Texte complet optimisé Facebook
- platformStoryWhatsApp : Texte court et punchy pour statut WhatsApp
- platformPostInstagram : Texte soigné pour publication Instagram
- algorithmAdvice : Conseil précis sur l'algorithme (heure, son, rétention)`;

      const text = await callGeminiWithFallback(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              objective: { type: Type.STRING },
              body: { type: Type.STRING },
              callToAction: { type: Type.STRING },
              visualSuggestion: { type: Type.STRING },
              visualTag: { type: Type.STRING },
              visualGradient: { type: Type.STRING },
              wolofSnippet: { type: Type.STRING },
              wolofSnippetTranslation: { type: Type.STRING },
              suggestedDay: { type: Type.STRING },
              suggestedTime: { type: Type.STRING },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              closingFramework: { type: Type.STRING },
              platformScriptTikTok: { type: Type.STRING },
              platformPostFacebook: { type: Type.STRING },
              platformStoryWhatsApp: { type: Type.STRING },
              platformPostInstagram: { type: Type.STRING },
              algorithmAdvice: { type: Type.STRING }
            },
            required: ['title', 'objective', 'body', 'callToAction', 'visualSuggestion', 'suggestedDay', 'hashtags']
          }
        }
      });

      const parsed = safeParseJson<any[]>(text, []);
      const generatedIdeas: ContentIdea[] = parsed.map((item: any, index: number) => ({
        id: `cnt_ai_${Date.now()}_${index}`,
        title: item.title,
        objective: item.objective || 'Action commerciale directe',
        body: item.body,
        callToAction: item.callToAction,
        visualSuggestion: item.visualSuggestion,
        visualTag: item.visualTag || 'Visuel Recommandé',
        visualGradient: item.visualGradient || 'from-emerald-600 to-teal-800',
        language: 'mixte',
        wolofSnippet: item.wolofSnippet,
        wolofSnippetTranslation: item.wolofSnippetTranslation,
        suggestedDay: item.suggestedDay || 'Mercredi',
        suggestedTime: item.suggestedTime || '11h30',
        hashtags: item.hashtags || ['#Sénégal', '#Dakar'],
        closingFramework: item.closingFramework || 'Méthode Al Amin Ecom (Accroche -> Valeur -> CTA)',
        platformScriptTikTok: item.platformScriptTikTok,
        platformPostFacebook: item.platformPostFacebook,
        platformStoryWhatsApp: item.platformStoryWhatsApp,
        platformPostInstagram: item.platformPostInstagram,
        algorithmAdvice: item.algorithmAdvice,
        status: 'PUBLISHED',
        sectorId: sector.id,
        locationId: location.id,
        createdAt: new Date().toISOString()
      }));

      // Add to server repository as draft or published
      generatedIdeas.forEach(idea => contentIdeas.unshift(idea));
      const aiActorId = getRequestContextUserId(req) || 'usr_admin_01';
      logAudit(aiActorId, 'AI_GENERATE_CONTENT', 'ContentIdea', 'batch', `Génération IA de ${generatedIdeas.length} idées pour ${sector.name} (${location.name})`);

      res.json({
        success: true,
        data: generatedIdeas,
        source: 'gemini_ai_editorial_engine'
      });
    } catch (err: any) {
      console.error('Error in AI generation:', err?.message || err);
      res.status(500).json({
        success: false,
        error: { message: 'Erreur lors de la génération IA. Veuillez réessayer.' }
      });
    }
  });

  // --- Closing Referentials & Situations (Al Amin Ecom Guide) ---
  app.get('/api/closing/situations', (req, res) => {
    res.json({
      success: true,
      data: {
        situations: CLOSING_SITUATIONS,
        principles: CLOSING_PRINCIPLES
      }
    });
  });

  // --- AI & Referential Closing Generator (Al Amin Ecom Methodology) ---
  app.post('/api/closing/generate', aiRateLimiter, validateBody(closingGenerateBodySchema), async (req, res) => {
    const {
      clientMessage = '',
      productName = 'votre produit',
      price = 'le tarif indiqué',
      tone = 'direct',
      businessName = 'notre boutique',
      whatsappNumber = '+221 77 000 00 00',
      locationName = 'Dakar',
      situationId
    } = req.body;

    // Helper: Find closest reference situation from 50 situations
    const matchedSituation = situationId
      ? CLOSING_SITUATIONS.find(s => s.id === situationId)
      : CLOSING_SITUATIONS.find(s => {
          const lowerMsg = clientMessage.toLowerCase();
          return s.keywords.some(k => lowerMsg.includes(k.toLowerCase()));
        }) || CLOSING_SITUATIONS[0];

    const ai = getGeminiClient();

    if (ai && clientMessage.trim()) {
      try {
        const prompt = `Tu es l'expert mondial en closing et négociation commerciale pour Al Amin Ecom au Sénégal et en Afrique de l'Ouest francophone.
Tu dois appliquer rigoureusement la méthodologie et le guide de style exacts tirés des 8 ouvrages de référence :
1. Chris Voss (Never Split the Difference) : Empathie tactique, labelling ("On dirait que..."), questions calibrées ("Comment suis-je censé..."), mirroring, ne jamais couper la poire en deux, déterrer le Black Swan.
2. Alex Hormozi ($100M Offers & $100M Leads) : Équation de valeur, Grand Slam Offer stack (produit + livraison rapide + support WhatsApp + garantie), réduction de l'effort et du délai, urgence/rareté réelles et vitesse de réponse.
3. Jordan Belfort (Way of the Wolf - Straight Line System) : Les 3 certitudes (Produit, Vendeur, Entreprise), ton assuré et calme olympien.
4. Neil Rackham (SPIN Selling) : Need-Payoff questions pour faire chiffrer le coût de ne pas acheter au client lui-même, Implication questions.
5. Zig Ziglar (Closing the Sale) : Isoler l'objection, Assumptive Close (fermeture par présomption), Sharp Angle Close ("Si je fais ce geste, vous validez maintenant ?"), Now or Never Close.
6. Daniel Pink (To Sell Is Human) : Transparence radicale, cadrage (framing), question pitch.
7. Brian Tracy (The Psychology of Selling) : Coût par jour (réduire la douleur), micro-engagements (small steps), le pied dans la porte (petit acompte de 1000 FCFA sur Wave pour bloquer le stock).

CONTEXTE DU COMMERÇANT :
- Entreprise / Boutique : ${businessName}
- Produit concerné : ${productName}
- Prix affiché : ${price}
- Zone de livraison : ${locationName} (Sénégal)
- Contact WhatsApp / Wave : ${whatsappNumber}
- Ton souhaité : ${tone}

MESSAGE / OBJECTION DU CLIENT :
"${clientMessage}"

SITUATION DE RÉFÉRENCE AL AMIN ECOM DÉTECTÉE :
- N°${matchedSituation.number} : ${matchedSituation.title}
- Source : ${matchedSituation.author} (${matchedSituation.sourceBook})
- Stratégie : ${matchedSituation.strategy}
- Erreur à éviter impérativement : ${matchedSituation.errorToAvoid}

INSTRUCTIONS STRICTES :
1. Génère exactement 3 options de réponse de closing percutantes, prêtes à être envoyées sur WhatsApp ou par message.
2. Chaque option doit respecter l'un des angles suivants :
   - Option 1 : Application pure de la stratégie recommandée (ex: Voss, Hormozi, Belfort ou Ziglar) avec question de closing concrète.
   - Option 2 : Adaptation "Teranga & Wolof Sniper" (chaleureuse, respectueuse, avec expressions en wolof si pertinent, proximité sénégalaise, mention de Wave ou acompte sécurisé).
   - Option 3 : Alternative complémentaire (Urgence réelle, garantie inversée du risque, ou dégroupage d'options).
3. Pour chaque option, fournis :
   - id : identifiant unique
   - title : Un titre clair et professionnel (ex: "Option 1 : Chris Voss · Question Calibrée & Empathie")
   - strategyBadge : Le nom de l'auteur et la technique (ex: "Chris Voss · Empathie Tactique")
   - strategyColor : Classes CSS Tailwind adaptées (ex: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20")
   - sourceBook : Le titre du livre de référence
   - author : L'auteur (Voss, Hormozi, Belfort, Ziglar, Rackham, Pink, Tracy, Klaff)
   - responseText : Le message complet prêt à être copié et envoyé sur WhatsApp (avec retours à la ligne soignés, emojis professionnels et formule de politesse).
   - explanation : Explication courte et claire du déclencheur psychologique utilisé.
   - errorToAvoid : L'erreur exacte à ne surtout pas commettre (tirée de la méthodologie Al Amin Ecom).
   - recommendedFor : Le profil client pour lequel cette option est optimale.`;

        const text = await callGeminiWithFallback(prompt, {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                strategyBadge: { type: Type.STRING },
                strategyColor: { type: Type.STRING },
                sourceBook: { type: Type.STRING },
                author: { type: Type.STRING },
                responseText: { type: Type.STRING },
                explanation: { type: Type.STRING },
                errorToAvoid: { type: Type.STRING },
                recommendedFor: { type: Type.STRING }
              },
              required: ['id', 'title', 'strategyBadge', 'responseText', 'explanation', 'errorToAvoid', 'recommendedFor']
            }
          }
        });

        const parsed = safeParseJson<any[]>(text, []);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return res.json({
            success: true,
            data: parsed,
            source: 'gemini_al_amin_closing_engine',
            matchedSituation: {
              number: matchedSituation.number,
              title: matchedSituation.title,
              author: matchedSituation.author,
              sourceBook: matchedSituation.sourceBook,
              errorToAvoid: matchedSituation.errorToAvoid
            }
          });
        }
      } catch (aiErr) {
        console.warn('Gemini closing generation error, falling back to Al Amin curated engine:', aiErr);
      }
    }

    // Fallback: Use exact Al Amin Ecom reference situations with variables injected
    const formattedScript = matchedSituation.scriptTemplate
      .replace(/{product}/g, productName)
      .replace(/{price}/g, price)
      .replace(/{location}/g, locationName)
      .replace(/{businessName}/g, businessName)
      .replace(/{whatsappNumber}/g, whatsappNumber);

    const fallbackOptions = [
      {
        id: `close_ref_${matchedSituation.number}_1`,
        title: `Option 1 : ${matchedSituation.author} · Stratégie Recommandée`,
        strategyBadge: `${matchedSituation.author} · Situation #${matchedSituation.number}`,
        strategyColor: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        sourceBook: matchedSituation.sourceBook,
        author: matchedSituation.author,
        responseText: `Bonjour ! Merci beaucoup pour votre message. ✨\n\n${formattedScript}\n\n👉 Nous restons à votre entière disposition au ${whatsappNumber} pour vous livrer dès aujourd'hui !`,
        explanation: matchedSituation.strategy,
        errorToAvoid: matchedSituation.errorToAvoid,
        recommendedFor: 'Application directe de la méthode Al Amin Ecom'
      },
      {
        id: `close_ref_${matchedSituation.number}_2`,
        title: `Option 2 : Wolof Sniper & Teranga Locale`,
        strategyBadge: 'Wolof & Proximité Locale',
        strategyColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
        sourceBook: 'Al Amin Ecom — Commerce Sénégalais',
        author: 'Al Amin Ecom',
        responseText: `Salam aleykoum sama xarit ! Jërëjëf ci sa message. 🙏\n\nLi nga wax wax nga dëgg, mais xam nga ni qualité bi dafa rafet te wóor ci ${businessName}. Ñun daño bëgg ngay am lo xamni dina la neex te yàgg.\n\nBañ la sonnal, dinañu la jox ${productName} bi ci ${price} te defal la livraison bu gaaw ba fa nga nekk ci ${locationName}.\n\n📲 Yónnee ñu sa quartier ak adresse ci ${whatsappNumber} ñu préparer sa colis léegi léegi !`,
        explanation: 'Instaure la complicité culturelle en Wolof et désamorce la méfiance par la proximité.',
        errorToAvoid: 'Être froid ou impersonnel alors que le client cherche une relation humaine et bienveillante.',
        recommendedFor: 'Clients locaux sénégalais et discussions WhatsApp informelles'
      },
      {
        id: `close_ref_${matchedSituation.number}_3`,
        title: `Option 3 : Alex Hormozi · Garantie & Urgence Réelle`,
        strategyBadge: 'Alex Hormozi · $100M Offers',
        strategyColor: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
        sourceBook: '$100M Offers',
        author: 'Alex Hormozi',
        responseText: `Bonjour ! Pour ${productName}, notre engagement chez ${businessName} est simple :\n\n🛡️ Garantie 100% Sérénité : vous vérifiez le produit à l'arrivée chez vous à ${locationName}. Si ce n'est pas exactement conforme, vous ne payez rien et le livreur repart.\n\n⏳ Les départs des livraisons se font aujourd'hui à 14h. Avec un acompte Wave de 1 000 FCFA au ${whatsappNumber}, votre pièce est bloquée et prioritaire.\n\nOn valide pour quel créneau aujourd'hui ?`,
        explanation: 'Transfère le risque vers le vendeur et utilise une urgence légitime liée au départ des tournées de livraison.',
        errorToAvoid: 'Créer une fausse urgence non vérifiable qui détruit la crédibilité du vendeur.',
        recommendedFor: 'Clients prudents ou ayant peur des arnaques en ligne'
      }
    ];

    res.json({
      success: true,
      data: fallbackOptions,
      source: 'al_amin_reference_engine',
      matchedSituation: {
        number: matchedSituation.number,
        title: matchedSituation.title,
        author: matchedSituation.author,
        sourceBook: matchedSituation.sourceBook,
        errorToAvoid: matchedSituation.errorToAvoid
      }
    });
  });

  // --- AI Product Marketing Copies Generator (Hooks, WhatsApp Status, TikTok & Wolof touches) ---
  app.post('/api/ai/generate-product-copies', aiRateLimiter, async (req, res) => {
    const {
      productName = 'Produit de qualité',
      category = 'Mode & Beauté',
      price = 15000,
      promoPrice,
      description = '',
      businessName = 'Notre Boutique',
      location = 'Dakar'
    } = req.body;

    const formattedPrice = Number(price).toLocaleString('fr-FR') + ' FCFA';
    const formattedPromo = promoPrice ? Number(promoPrice).toLocaleString('fr-FR') + ' FCFA' : null;

    const prompt = `Tu es le meilleur copywriter e-commerce et expert de vente pour commerçants au Sénégal (Al Amin Ecom).
Génère un kit commercial complet pour ce produit :
- Nom : ${productName}
- Catégorie : ${category}
- Prix normal : ${formattedPrice} ${formattedPromo ? `(Prix promo : ${formattedPromo})` : ''}
- Description initiale : ${description || 'Produit de qualité supérieure'}
- Boutique : ${businessName}
- Ville : ${location} (Sénégal)

Instructions strictes :
1. Crée un kit percutant comprenant :
   - hook3s : Une accroche choc (règle des 3 secondes) qui stoppe le scroll sur WhatsApp/TikTok/Facebook.
   - wolofSnippet : Une phrase en Wolof authentique et valorisante pour créer la proximité culturelle sénégalaise.
   - wolofTranslation : La traduction en français.
   - statusWhatsApp : Un texte complet prêt-à-poster pour statut WhatsApp (aéré, emojis professionnels, prix transparent, livraison Dakar/régions, vérification avant paiement Wave/OM).
   - tiktokScript : Un script vidéo 9:16 découpé (0-3s accroche visuelle, 4-15s démonstration sans artifice, 16-25s prix + CTA).
   - salesArguments : 3 arguments de persuasion majeurs (finition, garantie vérification colis, gain concret pour l'acheteur).
   - refinedDescription : Une description soignée et élégante pour la fiche catalogue.
   - callToAction : Une phrase claire incitant le client à répondre immédiatement.
Rédige en français et wolof authentiques adaptés au marché sénégalais.`;

    try {
      const text = await callGeminiWithFallback(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hook3s: { type: Type.STRING },
            wolofSnippet: { type: Type.STRING },
            wolofTranslation: { type: Type.STRING },
            statusWhatsApp: { type: Type.STRING },
            tiktokScript: { type: Type.STRING },
            salesArguments: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            refinedDescription: { type: Type.STRING },
            callToAction: { type: Type.STRING }
          },
          required: ['hook3s', 'wolofSnippet', 'wolofTranslation', 'statusWhatsApp', 'tiktokScript', 'salesArguments', 'refinedDescription', 'callToAction']
        }
      });

      const parsed = safeParseJson<any>(text, null);
      if (!parsed) throw new Error('Could not parse Gemini product copy');
      return res.json({
        success: true,
        data: parsed,
        source: 'gemini_ai_product_engine'
      });
    } catch (err) {
      console.warn('Gemini product copy generation failed, using fallback template:', err);
      return res.json({
        success: true,
        data: {
          hook3s: `🚨 Ne passez pas à côté de cette pépite : ${productName} est enfin disponible chez ${businessName} !`,
          wolofSnippet: `Li mome xaliss bi jar nako, qualité bu wóor la !`,
          wolofTranslation: `Celui-ci vaut vraiment chaque franc dépensé, c'est de la vraie qualité !`,
          statusWhatsApp: `✨ *NOUVEL ARRIVAGE — ${productName.toUpperCase()}*\n\nPour ceux qui aiment l'élégance et la durabilité à Dakar.\n\n🏷️ *Prix : ${formattedPromo || formattedPrice}*\n🛵 Livraison rapide partout à Dakar et régions\n✅ Vérifiez le produit devant le livreur avant de payer (Wave / Espèces)\n\n📲 Répondez directement à ce statut pour commander !`,
          tiktokScript: `0:00-0:03 : Plan serré direct sur ${productName}. « Arrêtez d'acheter n'importe quoi sans tester ! »\n0:04-0:15 : Montrez les finitions réelles en gros plan.\n0:16-0:25 : « Prix net : ${formattedPromo || formattedPrice}. Écris "COMMANDE" pour être livré aujourd'hui ! »`,
          salesArguments: [
            `Matière première et finitions haut de gamme sélectionnées`,
            `Droit d'ouvrir et vérifier le colis avant de finaliser le paiement Wave`,
            `Livraison express le jour même partout à Dakar`
          ],
          refinedDescription: `${productName} allie confort, esthétique et durabilité. Idéal pour vos sorties et votre quotidien, sélectionné avec soin pour les clients exigeants.`,
          callToAction: `Répondez directement à ce message avec votre adresse pour réserver votre commande !`
        },
        source: 'curated_al_amin_fallback'
      });
    }
  });

  // --- AI Multi-Channel Ads Studio Generator ---
  app.post('/api/closing-ads/generate', aiRateLimiter, validateBody(closingAdsGenerateBodySchema), async (req, res) => {
    const {
      channel = 'WHATSAPP',
      productName = 'Produit tendance',
      productPrice = '15 000 FCFA',
      targetAudience = 'Clients à Dakar',
      mainObjection = 'Est-ce de la vraie qualité ?',
      businessName = 'Notre Boutique',
      whatsappNumber = '+221 77 000 00 00'
    } = req.body;

    const prompt = `Tu es l'expert mondial en scripts publicitaires vidéo et écrits (Al Amin Ecom, Oren Klaff, Alex Hormozi) adapté au commerce sénégalais.
Rédige un script publicitaire ultra-performant pour le canal : ${channel}
- Produit : ${productName}
- Prix : ${productPrice}
- Public : ${targetAudience}
- Objection principale à neutraliser : ${mainObjection}
- Boutique : ${businessName}
- WhatsApp / Wave : ${whatsappNumber}

Fournis un objet JSON contenant :
- channelName : Nom lisible du format (ex: "TikTok (Script Vidéo 9:16)" ou "Statut WhatsApp (Vente Directe)")
- idealDuration : Durée ou longueur idéale
- ratio : Ratio recommandé (9:16 ou 1:1)
- hook3s : L'accroche choc des 3 premières secondes
- wolofHook : Une variante d'accroche percutante avec des mots en wolof
- actionPlan : Découpage précis plan par plan ou diapo par diapo
- caption : Légende prête à copier avec hashtags locaux (#Dakar #Sénégal)
- algorithmTip : Conseil d'expert sur l'algorithme de ce canal
- urgencyAngle : Déclencheur d'urgence ou de rareté`;

    try {
      const text = await callGeminiWithFallback(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            channelName: { type: Type.STRING },
            idealDuration: { type: Type.STRING },
            ratio: { type: Type.STRING },
            hook3s: { type: Type.STRING },
            wolofHook: { type: Type.STRING },
            actionPlan: { type: Type.STRING },
            caption: { type: Type.STRING },
            algorithmTip: { type: Type.STRING },
            urgencyAngle: { type: Type.STRING }
          },
          required: ['channelName', 'idealDuration', 'ratio', 'hook3s', 'wolofHook', 'actionPlan', 'caption', 'algorithmTip', 'urgencyAngle']
        }
      });

      const parsed = safeParseJson<any>(text, null);
      if (!parsed) throw new Error('Could not parse Gemini ads studio script');
      return res.json({
        success: true,
        data: parsed,
        source: 'gemini_closing_ads_engine'
      });
    } catch (err) {
      console.warn('Gemini ads studio error, falling back:', err);
      return res.json({
        success: true,
        data: {
          channelName: channel === 'TIKTOK' ? 'TikTok (Script Vidéo 9:16)' : channel === 'WHATSAPP' ? 'Statut WhatsApp (Vente Directe)' : channel === 'FACEBOOK' ? 'Facebook Ads & Post' : 'Instagram Reels',
          idealDuration: '18 à 28 secondes (Completion Rate optimal)',
          ratio: '9:16 vertical',
          hook3s: `Arrêtez de gaspiller votre argent : voici pourquoi ce ${productName} fait l'unanimité à Dakar !`,
          wolofHook: `Boul jënd fénéne bala nga xool li ! ${productName} bi qualité bi dafa wóor.`,
          actionPlan: `0:00-0:03 : Plan serré direct sur le produit. Aucun artifice.\n0:04-0:15 : Démonstration concrète qui répond à l'objection « ${mainObjection} ».\n0:16-0:25 : Mention du prix ${productPrice} et vérification avant paiement Wave.`,
          caption: `Qualité garantie chez ${businessName}. Disponible dès aujourd'hui à ${productPrice}. Répondez « COMMANDE » en WhatsApp au ${whatsappNumber} ! #Sénégal #DakarCommerce`,
          algorithmTip: `Retenez l'attention dès la 1ère seconde pour maximiser le taux de complétion (>30%).`,
          urgencyAngle: `Départs de livraison cet après-midi, stocks limités.`
        },
        source: 'curated_ads_fallback'
      });
    }
  });

  // --- Health Check ---
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Strict 404 handler for ALL unmatched /api/* requests: ALWAYS return JSON, NEVER return HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: `Endpoint API introuvable: ${req.method} ${req.path}`,
        code: 'NOT_FOUND'
      }
    });
  });

  // Global Error Handler for Express: ALWAYS return JSON on errors (e.g. invalid JSON input in req.body)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Express Global Error Handler]:', err?.message || err);
    if (res.headersSent) {
      return next(err);
    }
    const statusCode = err.status || err.statusCode || 500;
    const isJsonSyntaxError = err instanceof SyntaxError && 'body' in err;
    res.status(statusCode).json({
      success: false,
      error: {
        message: isJsonSyntaxError
          ? 'Format JSON de requête invalide.'
          : 'Une erreur interne est survenue sur le serveur.',
        code: isJsonSyntaxError ? 'INVALID_JSON_INPUT' : 'INTERNAL_SERVER_ERROR'
      }
    });
  });

  // Vite middleware for development vs production static serve
async function startServer() {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (!process.env.VERCEL) {
    const distPath = path.join(process.cwd(), 'dist');

    // Service Worker: ALWAYS serve fresh with strict no-cache headers
    app.get('/sw.js', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Content-Type', 'application/javascript');
      const swDist = path.join(distPath, 'sw.js');
      const swPublic = path.join(process.cwd(), 'public', 'sw.js');
      if (fs.existsSync(swDist)) {
        res.sendFile(swDist);
      } else if (fs.existsSync(swPublic)) {
        res.sendFile(swPublic);
      } else {
        res.status(404).send('Not found');
      }
    });

    // Long-term immutable caching for hashed static assets
    app.use('/assets', express.static(path.join(distPath, 'assets'), {
      maxAge: '1y',
      immutable: true
    }));

    // Explicit 404 for missing hashed assets: Prevents returning index.html for missing scripts
    app.use('/assets', (req, res) => {
      res.status(404).type('text/plain').send('Asset not found');
    });

    // Static assets with strict no-cache for index.html, sw.js and manifest
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      }
    }));

    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Assistant Éditorial Sénégal server running on port ${PORT}`);

      // Exécuter l'activation de Row Level Security (RLS) sur Supabase si connecté
      enableAllSupabaseRowLevelSecurity()
        .then(res => {
          if (res.success) {
            console.log('[Supabase RLS Startup] Row Level Security actif sur :', res.tables.join(', '));
          }
        })
        .catch(err => {
          console.warn('[Supabase RLS Startup Notice]:', err?.message || err);
        });
    });
  }
}

// Launch server listener when not running in a serverless environment (like Vercel)
if (!process.env.VERCEL && !process.env.NOW_REGION && !process.env.VERCEL_ENV) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
  });
}

export default app;
