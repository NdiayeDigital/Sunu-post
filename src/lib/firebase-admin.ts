import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

let projectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'plexiform-density-4lcf1';
let firestoreDatabaseId = 'ai-studio-sunupost-e88313de-6041-4483-9737-cf4a67c7a089';
let apiKey = '';

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (raw?.projectId) projectId = raw.projectId;
    if (raw?.firestoreDatabaseId) firestoreDatabaseId = raw.firestoreDatabaseId;
    if (raw?.apiKey) apiKey = raw.apiKey;
  }
} catch {
  // Graceful fallback
}

// Retain Firebase Admin instances for token verification if initialized
const adminApp = !getApps().length
  ? initializeApp({
      projectId: projectId || undefined,
    })
  : getApp();

export const adminAuth = getAuth(adminApp);
export const adminDb = getFirestore(adminApp, firestoreDatabaseId);

/**
 * Converts a JavaScript object into Firestore REST API Value structures
 */
function toFirestoreFields(obj: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined || val === null) continue;
    if (typeof val === 'string') {
      fields[key] = { stringValue: val };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    } else if (typeof val === 'number') {
      fields[key] = Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
    } else if (Array.isArray(val)) {
      fields[key] = {
        arrayValue: {
          values: val.map(item => (typeof item === 'string' ? { stringValue: item } : { stringValue: String(item) }))
        }
      };
    } else if (typeof val === 'object') {
      fields[key] = { mapValue: { fields: toFirestoreFields(val) } };
    }
  }
  return fields;
}

/**
 * Resilient document synchronization via official Firestore REST API
 */
async function syncDocToFirestore(collection: string, docId: string, data: any): Promise<boolean> {
  if (!docId || !data) return false;
  try {
    const cleanData = { ...data };
    // Remove undefined values
    Object.keys(cleanData).forEach(key => {
      if (cleanData[key] === undefined) delete cleanData[key];
    });
    cleanData.updatedAt = new Date().toISOString();

    if (apiKey) {
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/${collection}/${encodeURIComponent(docId)}?key=${apiKey}`;
      const fields = toFirestoreFields(cleanData);
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields })
      });
      if (res.ok) {
        return true;
      }
    }

    // Fallback attempt via adminDb
    try {
      await adminDb.collection(collection).doc(docId).set(cleanData, { merge: true });
      return true;
    } catch {
      return false;
    }
  } catch (err: any) {
    console.warn(`[Firestore Sync ${collection} Error]:`, err?.message || err);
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
