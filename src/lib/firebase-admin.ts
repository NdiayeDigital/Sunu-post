import { initializeApp as initClientApp, getApps as getClientApps, getApp as getClientApp } from 'firebase/app';
import { getFirestore as getClientFirestore, doc, setDoc, getDoc, getDocs, collection as firestoreCollection } from 'firebase/firestore';
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

let projectId = 'plexiform-density-4lcf1';
let firestoreDatabaseId = 'ai-studio-sunupost-e88313de-6041-4483-9737-cf4a67c7a089';
let clientFirebaseConfig: any = {
  projectId,
  firestoreDatabaseId
};

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    clientFirebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (clientFirebaseConfig.projectId) projectId = clientFirebaseConfig.projectId;
    if (clientFirebaseConfig.firestoreDatabaseId) firestoreDatabaseId = clientFirebaseConfig.firestoreDatabaseId;
  }
} catch {
  // Graceful fallback
}

// Client Firebase instance configured for named database
const clientApp = !getClientApps().length
  ? initClientApp(clientFirebaseConfig)
  : getClientApp();

export const clientDb = getClientFirestore(clientApp, firestoreDatabaseId);

// Retain Firebase Admin instances for token verification if initialized
const adminApp = !getAdminApps().length
  ? initAdminApp({ projectId: projectId || undefined })
  : getAdminApp();

export const adminAuth = getAdminAuth(adminApp);
export const adminDb = getAdminFirestore(adminApp, firestoreDatabaseId);

/**
 * Resilient document synchronization via official Firestore WebChannel
 */
export async function syncDocToFirestore(collectionName: string, docId: string, data: any): Promise<boolean> {
  if (!docId || !data) return false;
  try {
    const cleanData = { ...data };
    Object.keys(cleanData).forEach(key => {
      if (cleanData[key] === undefined) delete cleanData[key];
    });
    cleanData.updatedAt = cleanData.updatedAt || new Date().toISOString();

    const docRef = doc(clientDb, collectionName, docId);
    await setDoc(docRef, cleanData, { merge: true });
    return true;
  } catch (err: any) {
    console.warn(`[Firestore Sync ${collectionName} Error]:`, err?.message || err);
    return false;
  }
}

/**
 * Persist user record into Firestore collection 'users'
 */
export async function syncUserToFirestore(user: any): Promise<void> {
  if (!user || !user.id) return;
  await syncDocToFirestore('users', user.id, user);
}

/**
 * Persist profile record into Firestore collection 'profiles'
 */
export async function syncProfileToFirestore(profile: any): Promise<void> {
  if (!profile || !profile.id) return;
  await syncDocToFirestore('profiles', profile.id, profile);
}

/**
 * Persist subscription record into Firestore collection 'subscriptions'
 */
export async function syncSubscriptionToFirestore(sub: any): Promise<void> {
  if (!sub || !sub.id) return;
  await syncDocToFirestore('subscriptions', sub.id, sub);
}

/**
 * Persist payment record into Firestore collection 'payments'
 */
export async function syncPaymentToFirestore(payment: any): Promise<void> {
  if (!payment || !payment.id) return;
  await syncDocToFirestore('payments', payment.id, payment);
}

/**
 * Persist content idea record into Firestore collection 'contentIdeas'
 */
export async function syncContentIdeaToFirestore(idea: any): Promise<void> {
  if (!idea || !idea.id) return;
  await syncDocToFirestore('contentIdeas', idea.id, idea);
}

/**
 * Persist content assignment record into Firestore collection 'contentAssignments'
 */
export async function syncContentAssignmentToFirestore(assignment: any): Promise<void> {
  if (!assignment || !assignment.id) return;
  const cleanAssign: any = {
    id: String(assignment.id),
    userId: String(assignment.userId || 'usr_unknown'),
    contentIdeaId: String(assignment.contentIdeaId || assignment.ideaId || ''),
    weekStart: String(assignment.weekStart || new Date().toISOString().split('T')[0]),
    deliveryStatus: String(assignment.deliveryStatus || 'PENDING'),
    createdAt: assignment.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  if (assignment.sentAt) cleanAssign.sentAt = String(assignment.sentAt);
  if (assignment.openedAt) cleanAssign.openedAt = String(assignment.openedAt);
  if (assignment.copiedAt) cleanAssign.copiedAt = String(assignment.copiedAt);
  if (assignment.downloadedAt) cleanAssign.downloadedAt = String(assignment.downloadedAt);
  if (assignment.usedAt) cleanAssign.usedAt = String(assignment.usedAt);
  if (typeof assignment.dayOfWeek === 'number') cleanAssign.dayOfWeek = assignment.dayOfWeek;
  if (assignment.feedback && typeof assignment.feedback === 'object') {
    cleanAssign.feedback = {
      result: String(assignment.feedback.result || 'ORDER'),
      rating: Number(assignment.feedback.rating || 5),
      comment: String(assignment.feedback.comment || ''),
      submittedAt: assignment.feedback.submittedAt || new Date().toISOString()
    };
  }
  await syncDocToFirestore('contentAssignments', cleanAssign.id, cleanAssign);
}

/**
 * Persist notification record into Firestore collection 'notifications'
 */
export async function syncNotificationToFirestore(notification: any): Promise<void> {
  if (!notification || !notification.id) return;
  const cleanNotif: any = {
    id: String(notification.id),
    userId: String(notification.userId || 'usr_admin_01'),
    title: String(notification.title || 'Notification SunuPost'),
    message: String(notification.message || ''),
    channel: String(notification.channel || 'WHATSAPP'),
    type: String(notification.type || 'REMINDER'),
    status: String(notification.status || 'SENT'),
    createdAt: notification.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  if (notification.sentAt) cleanNotif.sentAt = String(notification.sentAt);
  await syncDocToFirestore('notifications', cleanNotif.id, cleanNotif);
}

/**
 * Diagnostics and Health Check for Firestore
 */
export async function checkFirestoreStatus(): Promise<{
  connected: boolean;
  databaseId: string;
  projectId: string;
  latencyMs: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    const testDoc = doc(clientDb, 'test', 'connection');
    await setDoc(testDoc, { status: 'healthy', checkedAt: new Date().toISOString() });
    await getDoc(testDoc);
    return {
      connected: true,
      databaseId: firestoreDatabaseId,
      projectId,
      latencyMs: Date.now() - start
    };
  } catch (err: any) {
    return {
      connected: false,
      databaseId: firestoreDatabaseId,
      projectId,
      latencyMs: Date.now() - start,
      error: err?.message || String(err)
    };
  }
}

/**
 * Complete synchronized bulk push of all local platform collections to Firestore
 */
export async function syncAllDatabasesToFirestore(dataset: {
  users?: any[];
  profiles?: any[];
  subscriptions?: any[];
  payments?: any[];
  contentIdeas?: any[];
  assignments?: any[];
  notifications?: any[];
}): Promise<{
  success: boolean;
  synced: {
    users: number;
    profiles: number;
    subscriptions: number;
    payments: number;
    contentIdeas: number;
    assignments: number;
    notifications: number;
  };
  errors: string[];
}> {
  const synced = {
    users: 0,
    profiles: 0,
    subscriptions: 0,
    payments: 0,
    contentIdeas: 0,
    assignments: 0,
    notifications: 0
  };
  const errors: string[] = [];

  // Users
  for (const u of dataset.users || []) {
    try {
      const ok = await syncDocToFirestore('users', u.id, u);
      if (ok) synced.users++;
    } catch (e: any) {
      errors.push(`user ${u.id}: ${e.message}`);
    }
  }

  // Profiles
  for (const p of dataset.profiles || []) {
    try {
      const ok = await syncDocToFirestore('profiles', p.id, p);
      if (ok) synced.profiles++;
    } catch (e: any) {
      errors.push(`profile ${p.id}: ${e.message}`);
    }
  }

  // Subscriptions
  for (const s of dataset.subscriptions || []) {
    try {
      const ok = await syncDocToFirestore('subscriptions', s.id, s);
      if (ok) synced.subscriptions++;
    } catch (e: any) {
      errors.push(`subscription ${s.id}: ${e.message}`);
    }
  }

  // Payments
  for (const py of dataset.payments || []) {
    try {
      const ok = await syncDocToFirestore('payments', py.id, py);
      if (ok) synced.payments++;
    } catch (e: any) {
      errors.push(`payment ${py.id}: ${e.message}`);
    }
  }

  // Content Ideas
  for (const idea of dataset.contentIdeas || []) {
    try {
      const ok = await syncDocToFirestore('contentIdeas', idea.id, idea);
      if (ok) synced.contentIdeas++;
    } catch (e: any) {
      errors.push(`contentIdea ${idea.id}: ${e.message}`);
    }
  }

  // Assignments
  for (const a of dataset.assignments || []) {
    try {
      const ok = await syncDocToFirestore('contentAssignments', a.id, a);
      if (ok) synced.assignments++;
    } catch (e: any) {
      errors.push(`assignment ${a.id}: ${e.message}`);
    }
  }

  // Notifications
  for (const n of dataset.notifications || []) {
    try {
      const ok = await syncDocToFirestore('notifications', n.id, n);
      if (ok) synced.notifications++;
    } catch (e: any) {
      errors.push(`notification ${n.id}: ${e.message}`);
    }
  }

  return {
    success: errors.length === 0,
    synced,
    errors
  };
}
