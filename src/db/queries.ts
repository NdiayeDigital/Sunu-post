import { db } from './index.ts';
import { users, businessProfiles, products, contentIdeas, subscriptions, payments } from './schema.ts';
import { eq, desc } from 'drizzle-orm';

// --- Users ---
export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || email.split('@')[0],
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database getOrCreateUser failed:', error);
    throw new Error('Impossible de synchroniser l’utilisateur en base de données.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid));
    return rows[0] || null;
  } catch (error) {
    console.error('Database getUserByUid failed:', error);
    throw new Error('Erreur de lecture utilisateur.', { cause: error });
  }
}

// --- Business Profiles ---
export async function getBusinessProfile(userId: string) {
  try {
    const rows = await db.select().from(businessProfiles).where(eq(businessProfiles.userId, userId));
    return rows[0] || null;
  } catch (error) {
    console.error('Database getBusinessProfile failed:', error);
    throw new Error('Erreur de récupération du profil commerçant.', { cause: error });
  }
}

export async function upsertBusinessProfile(data: {
  userId: string;
  businessName: string;
  sectorId: string;
  phone?: string;
  wavePhone?: string;
  location?: string;
  targetAudience?: string;
  sellingStyle?: string;
  bio?: string;
}) {
  try {
    const existing = await getBusinessProfile(data.userId);
    if (existing) {
      const updated = await db
        .update(businessProfiles)
        .set({
          businessName: data.businessName,
          sectorId: data.sectorId,
          phone: data.phone,
          wavePhone: data.wavePhone,
          location: data.location,
          targetAudience: data.targetAudience,
          sellingStyle: data.sellingStyle,
          bio: data.bio,
          updatedAt: new Date(),
        })
        .where(eq(businessProfiles.userId, data.userId))
        .returning();
      return updated[0];
    } else {
      const inserted = await db
        .insert(businessProfiles)
        .values({
          userId: data.userId,
          businessName: data.businessName,
          sectorId: data.sectorId,
          phone: data.phone,
          wavePhone: data.wavePhone,
          location: data.location,
          targetAudience: data.targetAudience,
          sellingStyle: data.sellingStyle,
          bio: data.bio,
        })
        .returning();
      return inserted[0];
    }
  } catch (error) {
    console.error('Database upsertBusinessProfile failed:', error);
    throw new Error('Erreur d’enregistrement du profil commerçant.', { cause: error });
  }
}

// --- Products ---
export async function getProductsByUser(userId: string) {
  try {
    return await db.select().from(products).where(eq(products.userId, userId)).orderBy(desc(products.createdAt));
  } catch (error) {
    console.error('Database getProductsByUser failed:', error);
    throw new Error('Erreur de récupération des produits.', { cause: error });
  }
}

export async function insertProduct(data: {
  id: string;
  userId: string;
  name: string;
  description?: string;
  priceXof: number;
  promoPriceXof?: number;
  category?: string;
  stock?: number;
  imageUrl?: string;
  wolofSnippet?: string;
  statusWhatsApp?: string;
}) {
  try {
    const result = await db.insert(products).values(data).returning();
    return result[0];
  } catch (error) {
    console.error('Database insertProduct failed:', error);
    throw new Error('Erreur lors de l’ajout du produit en base.', { cause: error });
  }
}

export async function deleteProductById(id: string, userId: string) {
  try {
    await db.delete(products).where(eq(products.id, id));
    return true;
  } catch (error) {
    console.error('Database deleteProductById failed:', error);
    throw new Error('Erreur lors de la suppression du produit.', { cause: error });
  }
}

// --- Subscriptions ---
export async function getActiveSubscription(userId: string) {
  try {
    const rows = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.createdAt));
    return rows[0] || null;
  } catch (error) {
    console.error('Database getActiveSubscription failed:', error);
    throw new Error('Erreur lors de la consultation de l’abonnement.', { cause: error });
  }
}

export async function insertSubscription(data: {
  id: string;
  userId: string;
  planId: string;
  status: string;
  validUntil?: Date;
  amountXof: number;
}) {
  try {
    const result = await db.insert(subscriptions).values(data).returning();
    return result[0];
  } catch (error) {
    console.error('Database insertSubscription failed:', error);
    throw new Error('Erreur lors de la création de l’abonnement.', { cause: error });
  }
}

// --- Payments ---
export async function insertPaymentRecord(data: {
  id: string;
  userId: string;
  reference: string;
  amountXof: number;
  provider: string;
  status: string;
}) {
  try {
    const result = await db.insert(payments).values(data).returning();
    return result[0];
  } catch (error) {
    console.error('Database insertPaymentRecord failed:', error);
    throw new Error('Erreur lors de l’enregistrement du paiement.', { cause: error });
  }
}
