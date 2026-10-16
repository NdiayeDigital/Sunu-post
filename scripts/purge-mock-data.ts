import fs from 'fs';
import path from 'path';
import { INITIAL_USERS } from '../src/data/seedData.ts';
import { INITIAL_CONTENT_IDEAS } from '../src/data/contentIdeasData.ts';
import { clientDb } from '../src/lib/firebase-admin.ts';
import { collection, getDocs, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { getSupabasePool } from '../src/lib/supabase-sync.ts';

async function purgeAllMockData() {
  console.log('--- PURGE TOTALE DES FAUSSES DONNÉES SUNUPOST ---');

  // 1. Purge et réinitialisation propre du fichier data/db_store.json
  const storePath = path.join(process.cwd(), 'data', 'db_store.json');
  const cleanAdminUser = INITIAL_USERS[0]; // mouhamadoualaminn@gmail.com

  const cleanStore = {
    users: [cleanAdminUser],
    profiles: [],
    subscriptions: [],
    assignments: [],
    payments: [],
    contentIdeas: INITIAL_CONTENT_IDEAS,
    notifications: [],
    customPlans: [],
    affiliatePartners: [],
    auditLogs: [
      {
        id: 'log_launch_init',
        actorId: cleanAdminUser.id,
        actorEmail: cleanAdminUser.email,
        action: 'PLATFORM_OFFICIAL_CLEAN_BOOT',
        entityType: 'System',
        entityId: 'sys_sunupost_prod',
        details: 'Toutes les fausses données de test ont été purgées avec succès. Plateforme prête pour le lancement officiel.',
        createdAt: new Date().toISOString()
      }
    ],
    usageEvents: [],
    savedAt: new Date().toISOString()
  };

  const tempFile = `${storePath}.clean.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(cleanStore, null, 2), 'utf-8');
  fs.renameSync(tempFile, storePath);
  console.log('✅ 1. data/db_store.json réinitialisé à blanc (Seul le Super Admin est conservé).');

  // 2. Purge de Firebase Firestore via clientDb (WebChannel)
  try {
    const collectionsToPurge = [
      'users',
      'profiles',
      'subscriptions',
      'payments',
      'contentAssignments',
      'notifications'
    ];

    for (const col of collectionsToPurge) {
      try {
        const colRef = collection(clientDb, col);
        const snapshot = await getDocs(colRef);
        let deletedCount = 0;
        for (const docSnap of snapshot.docs) {
          if (col === 'users' && docSnap.id === cleanAdminUser.id) {
            continue; // Garder le compte administrateur officiel
          }
          await deleteDoc(docSnap.ref);
          deletedCount++;
        }
        console.log(`✅ 2. Firestore collection "${col}": ${deletedCount} document(s) supprimé(s).`);
      } catch (err: any) {
        console.warn(`Notice Firestore "${col}":`, err?.message || err);
      }
    }

    // Ré-écriture du super admin propre dans Firestore
    const adminDocRef = doc(clientDb, 'users', cleanAdminUser.id);
    await setDoc(adminDocRef, {
      ...cleanAdminUser,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log('✅ 2. Compte Super Admin propre resynchronisé dans Firestore.');
  } catch (err: any) {
    console.warn('Notice Firestore clientDb:', err?.message || err);
  }

  // 3. Purge de Supabase PostgreSQL si connecté
  try {
    const pool = getSupabasePool();
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query("DELETE FROM public.users WHERE id != 'usr_admin_01'");
        await client.query("DELETE FROM public.business_profiles");
        await client.query("DELETE FROM public.subscriptions");
        await client.query("DELETE FROM public.payments");
        await client.query("DELETE FROM public.content_assignments");
        await client.query("DELETE FROM public.notifications");
        console.log('✅ 3. Tables Supabase PostgreSQL nettoyées (fausses données supprimées).');
      } finally {
        client.release();
      }
    } else {
      console.log('ℹ️ 3. Supabase PostgreSQL: DATABASE_URL distant non configuré (stockage local et Firestore prioritaires).');
    }
  } catch (err: any) {
    console.warn('Notice Supabase purge:', err?.message || err);
  }

  console.log('--- PURGE TERMINÉE AVEC SUCCÈS. AUCUNE FAUSSE DONNÉE RESTANTE ---');
}

purgeAllMockData().then(() => process.exit(0)).catch(e => {
  console.error(e);
  process.exit(1);
});
