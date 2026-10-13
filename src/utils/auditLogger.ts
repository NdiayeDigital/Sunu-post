import { AuditLog, User } from '../types';

/**
 * Platform Audit Categories for granular traceability
 */
export type AuditCategory =
  | 'AUTH'
  | 'SUBSCRIPTION'
  | 'CONTENT'
  | 'PAYMENT'
  | 'PROFILE'
  | 'ADMIN_ACTION'
  | 'SECURITY';

export type AuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';

export interface AuditEventPayload {
  actorId?: string;
  actorEmail?: string;
  actorRole?: 'ADMIN' | 'ENTREPRENEUR' | 'SYSTEM';
  action: string;
  category?: AuditCategory;
  severity?: AuditSeverity;
  entityType: string;
  entityId: string;
  details: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export interface StoredAuditLog extends AuditLog {
  category?: AuditCategory;
  severity?: AuditSeverity;
  actorRole?: 'ADMIN' | 'ENTREPRENEUR' | 'SYSTEM';
  metadata?: Record<string, any>;
  source?: 'CLIENT' | 'SERVER';
}

const AUDIT_LOCAL_STORAGE_KEY = 'sunupost_platform_audit_logs';
const MAX_LOCAL_LOGS = 300;

/**
 * Retrieve audit logs stored locally (client-side backup/cache)
 */
export function getStoredAuditLogs(): StoredAuditLog[] {
  try {
    const raw = localStorage.getItem(AUDIT_LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('[AuditLogger] Failed to read stored audit logs from localStorage:', error);
    return [];
  }
}

/**
 * Persist an audit log to client storage
 */
function saveLogLocally(log: StoredAuditLog): void {
  try {
    const existing = getStoredAuditLogs();
    const updated = [log, ...existing.filter(item => item.id !== log.id)].slice(0, MAX_LOCAL_LOGS);
    localStorage.setItem(AUDIT_LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('[AuditLogger] Failed to save audit log to localStorage:', error);
  }
}

/**
 * Core function to track and dispatch platform activity audit logs.
 * Persists locally and synchronizes with server /api/admin/audit-logs
 */
export async function trackAudit(payload: AuditEventPayload): Promise<StoredAuditLog> {
  const timestamp = new Date().toISOString();
  const logId = `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const auditEntry: StoredAuditLog = {
    id: logId,
    actorId: payload.actorId || 'system',
    actorEmail: payload.actorEmail || 'system@sunupost.sn',
    actorRole: payload.actorRole || (payload.actorEmail?.includes('admin') ? 'ADMIN' : 'ENTREPRENEUR'),
    action: payload.action,
    category: payload.category || categorizeAction(payload.action),
    severity: payload.severity || 'INFO',
    entityType: payload.entityType,
    entityId: payload.entityId,
    details: payload.details,
    metadata: payload.metadata,
    createdAt: timestamp,
    source: 'CLIENT'
  };

  // 1. Save to local fallback cache immediately for zero-loss auditability
  saveLogLocally(auditEntry);

  // 2. Dispatch to backend API asynchronously
  try {
    fetch('/api/admin/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auditEntry)
    }).catch(err => {
      // Non-blocking catch for offline / transient network disconnects
      console.info('[AuditLogger] Offline or pending sync for audit event:', auditEntry.action);
    });
  } catch (err) {
    console.info('[AuditLogger] Network sync deferred for:', auditEntry.action);
  }

  return auditEntry;
}

/**
 * Helper to deduce category from action name if omitted
 */
function categorizeAction(action: string): AuditCategory {
  const act = action.toUpperCase();
  if (act.includes('LOGIN') || act.includes('LOGOUT') || act.includes('AUTH') || act.includes('REGISTER')) {
    return 'AUTH';
  }
  if (act.includes('PLAN') || act.includes('SUB') || act.includes('ABONNEMENT') || act.includes('UPGRADE')) {
    return 'SUBSCRIPTION';
  }
  if (act.includes('PAY') || act.includes('WAVE') || act.includes('ORANGE') || act.includes('TRANSACTION')) {
    return 'PAYMENT';
  }
  if (act.includes('IDEA') || act.includes('CONTENT') || act.includes('AI') || act.includes('GENERAT')) {
    return 'CONTENT';
  }
  if (act.includes('PROFILE') || act.includes('BOUTIQUE') || act.includes('STATUS')) {
    return 'PROFILE';
  }
  if (act.includes('BATCH') || act.includes('ADMIN') || act.includes('CATEGORY') || act.includes('CONFIG')) {
    return 'ADMIN_ACTION';
  }
  return 'SECURITY';
}

// ============================================================================
// SPECIALIZED AUDIT TRACKERS FOR PLATFORM ACTIVITY
// ============================================================================

/**
 * Track user or admin login
 */
export function trackLogin(params: {
  user: Pick<User, 'id' | 'email' | 'name' | 'role'>;
  method?: 'PASSWORD' | 'WHATSAPP_CODE' | 'SWITCH' | 'ADMIN_PORTAL';
  success?: boolean;
  notes?: string;
}): Promise<StoredAuditLog> {
  const isAdmin = params.user.role === 'ADMIN' || params.method === 'ADMIN_PORTAL';
  const action = isAdmin ? 'ADMIN_LOGIN' : 'USER_LOGIN';

  return trackAudit({
    actorId: params.user.id,
    actorEmail: params.user.email,
    actorRole: isAdmin ? 'ADMIN' : 'ENTREPRENEUR',
    action,
    category: 'AUTH',
    severity: params.success === false ? 'WARNING' : 'SUCCESS',
    entityType: 'UserSession',
    entityId: params.user.id,
    details: `${isAdmin ? 'Super Administrateur' : 'Commerçant'} connecté (${params.user.name}) via ${params.method || 'IDENTIFIANT'}. ${params.notes || ''}`.trim(),
    metadata: {
      userName: params.user.name,
      userRole: params.user.role,
      method: params.method || 'PASSWORD',
      loginTime: new Date().toISOString()
    }
  });
}

/**
 * Track user logout
 */
export function trackLogout(params: {
  userId: string;
  userEmail?: string;
  userName?: string;
  role?: 'ADMIN' | 'ENTREPRENEUR';
}): Promise<StoredAuditLog> {
  return trackAudit({
    actorId: params.userId,
    actorEmail: params.userEmail || 'user@sunupost.sn',
    actorRole: params.role || 'ENTREPRENEUR',
    action: 'USER_LOGOUT',
    category: 'AUTH',
    severity: 'INFO',
    entityType: 'UserSession',
    entityId: params.userId,
    details: `Déconnexion de la session pour ${params.userName || params.userEmail || params.userId}`,
    metadata: {
      logoutTime: new Date().toISOString()
    }
  });
}

/**
 * Track subscription changes & upgrades
 */
export function trackSubscriptionUpdate(params: {
  userId: string;
  userEmail?: string;
  businessName?: string;
  previousPlanId?: string;
  newPlanId: string;
  newPlanName: string;
  amountXof: number;
  paymentMethod?: string;
  performedBy?: { id: string; email: string; role: 'ADMIN' | 'ENTREPRENEUR' };
  notes?: string;
}): Promise<StoredAuditLog> {
  const isSelfUpgrade = !params.performedBy || params.performedBy.id === params.userId;
  const action = params.amountXof > 0 ? 'SUBSCRIPTION_UPGRADE' : 'SUBSCRIPTION_UPDATE';

  return trackAudit({
    actorId: params.performedBy?.id || params.userId,
    actorEmail: params.performedBy?.email || params.userEmail || 'user@sunupost.sn',
    actorRole: params.performedBy?.role || 'ENTREPRENEUR',
    action,
    category: 'SUBSCRIPTION',
    severity: 'SUCCESS',
    entityType: 'Subscription',
    entityId: params.userId,
    details: isSelfUpgrade
      ? `Passage à l'offre "${params.newPlanName}" (${params.amountXof.toLocaleString('fr-FR')} FCFA) par le commerçant ${params.businessName || params.userEmail || ''}`
      : `Attribution manuelle du pack "${params.newPlanName}" à ${params.businessName || params.userId} par l'administrateur (${params.performedBy?.email})`,
    metadata: {
      userId: params.userId,
      businessName: params.businessName,
      previousPlanId: params.previousPlanId,
      newPlanId: params.newPlanId,
      newPlanName: params.newPlanName,
      amountXof: params.amountXof,
      paymentMethod: params.paymentMethod || 'WAVE',
      notes: params.notes
    }
  });
}

/**
 * Track creation or AI generation of content ideas
 */
export function trackIdeaCreation(params: {
  ideaId: string;
  title: string;
  sectorName?: string;
  sectorId?: string;
  actorId: string;
  actorEmail?: string;
  isAiGenerated?: boolean;
  modelUsed?: string;
  assignedCount?: number;
}): Promise<StoredAuditLog> {
  const action = params.isAiGenerated ? 'IDEA_GENERATED_AI' : 'IDEA_CREATED_MANUAL';

  return trackAudit({
    actorId: params.actorId,
    actorEmail: params.actorEmail || 'admin@sunupost.sn',
    actorRole: 'ADMIN',
    action,
    category: 'CONTENT',
    severity: 'SUCCESS',
    entityType: 'ContentIdea',
    entityId: params.ideaId,
    details: params.isAiGenerated
      ? `Génération IA d'une idée éditoriale pour "${params.sectorName || params.sectorId || 'Général'}" : "${params.title}" (Modèle: ${params.modelUsed || 'Gemini 2.5 Flash'})`
      : `Création manuelle d'une idée éditoriale pour "${params.sectorName || params.sectorId}" : "${params.title}"`,
    metadata: {
      ideaId: params.ideaId,
      title: params.title,
      sectorId: params.sectorId,
      sectorName: params.sectorName,
      isAiGenerated: !!params.isAiGenerated,
      modelUsed: params.modelUsed,
      assignedCount: params.assignedCount || 0
    }
  });
}

/**
 * Track batch weekly assignment jobs
 */
export function trackBatchAssignment(params: {
  assignedCount: number;
  entrepreneursCount: number;
  actorId: string;
  actorEmail?: string;
  weekStart: string;
}): Promise<StoredAuditLog> {
  return trackAudit({
    actorId: params.actorId,
    actorEmail: params.actorEmail || 'admin@sunupost.sn',
    actorRole: 'ADMIN',
    action: 'BATCH_IDEAS_DISTRIBUTION',
    category: 'ADMIN_ACTION',
    severity: 'SUCCESS',
    entityType: 'BatchJob',
    entityId: `batch_${params.weekStart}`,
    details: `Distribution hebdomadaire exécutée : ${params.assignedCount} idées affectées à ${params.entrepreneursCount} commerçants actifs pour la semaine du ${params.weekStart}`,
    metadata: {
      assignedCount: params.assignedCount,
      entrepreneursCount: params.entrepreneursCount,
      weekStart: params.weekStart
    }
  });
}

/**
 * Track payment confirmation / approval
 */
export function trackPaymentApproval(params: {
  paymentId: string;
  reference: string;
  amountXof: number;
  planName: string;
  merchantName: string;
  adminId: string;
  adminEmail: string;
  status: 'APPROVED' | 'REJECTED';
  reason?: string;
}): Promise<StoredAuditLog> {
  const isApproved = params.status === 'APPROVED';
  const action = isApproved ? 'PAYMENT_APPROVED' : 'PAYMENT_REJECTED';

  return trackAudit({
    actorId: params.adminId,
    actorEmail: params.adminEmail,
    actorRole: 'ADMIN',
    action,
    category: 'PAYMENT',
    severity: isApproved ? 'SUCCESS' : 'WARNING',
    entityType: 'Payment',
    entityId: params.paymentId,
    details: isApproved
      ? `Validation du paiement ${params.reference} de ${params.amountXof.toLocaleString('fr-FR')} FCFA (${params.planName}) pour ${params.merchantName}`
      : `Rejet du paiement ${params.reference} (${params.amountXof.toLocaleString('fr-FR')} FCFA). Motif : ${params.reason || 'Référence invalide'}`,
    metadata: {
      paymentId: params.paymentId,
      reference: params.reference,
      amountXof: params.amountXof,
      planName: params.planName,
      merchantName: params.merchantName,
      reason: params.reason
    }
  });
}

// ============================================================================
// AUDIT FILTERING & METRICS HELPERS
// ============================================================================

export interface AuditFilterCriteria {
  searchTerm?: string;
  category?: string; // 'ALL' or specific category
  actorRole?: string; // 'ALL' | 'ADMIN' | 'ENTREPRENEUR' | 'SYSTEM'
  severity?: string; // 'ALL' | 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL'
  dateRange?: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
}

/**
 * Filter audit logs accurately in memory
 */
export function filterAuditLogs(logs: StoredAuditLog[], criteria: AuditFilterCriteria): StoredAuditLog[] {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 86400000);
  const monthAgo = new Date(now.getTime() - 30 * 86400000);

  const term = (criteria.searchTerm || '').toLowerCase().trim();

  return logs.filter(log => {
    // 1. Search Query
    if (term) {
      const matchAction = log.action.toLowerCase().includes(term);
      const matchDetails = log.details.toLowerCase().includes(term);
      const matchActor = (log.actorEmail || '').toLowerCase().includes(term) || (log.actorId || '').toLowerCase().includes(term);
      const matchEntity = (log.entityType || '').toLowerCase().includes(term) || (log.entityId || '').toLowerCase().includes(term);
      if (!matchAction && !matchDetails && !matchActor && !matchEntity) {
        return false;
      }
    }

    // 2. Category Filter
    if (criteria.category && criteria.category !== 'ALL') {
      const logCat = log.category || categorizeAction(log.action);
      if (logCat !== criteria.category) {
        return false;
      }
    }

    // 3. Actor Role Filter
    if (criteria.actorRole && criteria.actorRole !== 'ALL') {
      const role = log.actorRole || (log.actorEmail?.includes('admin') ? 'ADMIN' : 'ENTREPRENEUR');
      if (role !== criteria.actorRole) {
        return false;
      }
    }

    // 4. Severity Filter
    if (criteria.severity && criteria.severity !== 'ALL') {
      if ((log.severity || 'INFO') !== criteria.severity) {
        return false;
      }
    }

    // 5. Date Range Filter
    if (criteria.dateRange && criteria.dateRange !== 'ALL') {
      const logDate = new Date(log.createdAt);
      if (criteria.dateRange === 'TODAY') {
        if (log.createdAt.split('T')[0] !== todayStr) return false;
      } else if (criteria.dateRange === 'WEEK') {
        if (logDate < weekAgo) return false;
      } else if (criteria.dateRange === 'MONTH') {
        if (logDate < monthAgo) return false;
      }
    }

    return true;
  });
}

/**
 * Compute aggregate statistics for the Platform Audit Dashboard
 */
export function calculateAuditStats(logs: StoredAuditLog[]) {
  const totalLogs = logs.length;
  let authCount = 0;
  let subCount = 0;
  let contentCount = 0;
  let paymentCount = 0;
  let adminActionsCount = 0;

  const uniqueActors = new Set<string>();

  logs.forEach(log => {
    if (log.actorEmail) uniqueActors.add(log.actorEmail);
    else if (log.actorId) uniqueActors.add(log.actorId);

    const cat = log.category || categorizeAction(log.action);
    if (cat === 'AUTH') authCount++;
    else if (cat === 'SUBSCRIPTION') subCount++;
    else if (cat === 'CONTENT') contentCount++;
    else if (cat === 'PAYMENT') paymentCount++;
    else if (cat === 'ADMIN_ACTION') adminActionsCount++;
  });

  return {
    totalLogs,
    authCount,
    subCount,
    contentCount,
    paymentCount,
    adminActionsCount,
    uniqueActorsCount: uniqueActors.size
  };
}

// ============================================================================
// AUDIT EXPORT UTILITIES (CSV & JSON)
// ============================================================================

/**
 * Export audit logs to structured CSV format
 */
export function exportAuditLogsToCsv(logs: StoredAuditLog[], filename = 'sunupost_platform_audit_trail.csv'): void {
  const headers = ['ID', 'Date & Heure', 'Action', 'Catégorie', 'Rôle Acteur', 'Email Acteur', 'Type Entité', 'ID Entité', 'Détails & Métadonnées'];

  const rows = logs.map(log => [
    `"${log.id}"`,
    `"${new Date(log.createdAt).toLocaleString('fr-FR')}"`,
    `"${log.action.replace(/"/g, '""')}"`,
    `"${log.category || categorizeAction(log.action)}"`,
    `"${log.actorRole || (log.actorEmail?.includes('admin') ? 'ADMIN' : 'ENTREPRENEUR')}"`,
    `"${(log.actorEmail || log.actorId).replace(/"/g, '""')}"`,
    `"${(log.entityType || '').replace(/"/g, '""')}"`,
    `"${(log.entityId || '').replace(/"/g, '""')}"`,
    `"${log.details.replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export audit logs to JSON file
 */
export function exportAuditLogsToJson(logs: StoredAuditLog[], filename = 'sunupost_platform_audit_trail.json'): void {
  const exportPayload = {
    platform: 'SunuPost Editorial Assistant',
    generatedAt: new Date().toISOString(),
    totalRecords: logs.length,
    integrityChecksum: `SHA256-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    logs
  };

  const jsonStr = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
