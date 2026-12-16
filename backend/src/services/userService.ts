import { db } from '../config/firebase.js';
import { isAdminEmail } from '../config/constants.js';

export interface FirebaseUser {
  email: string;
  display_name: string;
  id: string;
  created_at: string;
  is_admin?: boolean;
  is_curation_allowed?: boolean;
  observatory_id?: string | null;
  organization_id?: string | null;
  last_login?: string;
  /** ISO timestamp at which the user acknowledged the data protection information. */
  privacy_acknowledged_at?: string;
  /** Version of the data protection information the user acknowledged. */
  privacy_policy_version?: string;
  /** ISO timestamp at which the user accepted the terms of use. */
  terms_accepted_at?: string;
  /** Version of the terms of use the user accepted. */
  terms_version?: string;
}

export interface SyncUserRequest {
  id: string;
  email: string;
  display_name: string;
}

export const getFirebaseUser = async (
  userId: string
): Promise<FirebaseUser | null> => {
  try {
    const userDoc = await db.collection('Users').doc(userId).get();

    if (userDoc.exists) {
      return { id: userDoc.id, ...userDoc.data() } as FirebaseUser;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user from Firebase:', error);
    throw error;
  }
};

export const listFirebaseUsers = async (
  limitCount = 50
): Promise<FirebaseUser[]> => {
  try {
    const snapshot = await db
      .collection('Users')
      .orderBy('created_at', 'desc')
      .limit(limitCount)
      .get();

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as FirebaseUser
    );
  } catch (error) {
    console.error('Error listing users from Firebase:', error);
    throw error;
  }
};

/**
 * Sync ORKG/Keycloak user to Firebase Users collection
 * This should only be called from backend with proper authentication
 */
export const syncUserToFirebase = async (
  orkgUser: SyncUserRequest
): Promise<FirebaseUser> => {
  try {
    const userId = orkgUser.id;
    const userRef = db.collection('Users').doc(userId);

    const existingUserDoc = await userRef.get();

    const isAdmin = isAdminEmail(orkgUser.email);

    if (existingUserDoc.exists) {
      // Update existing user (update last_login, preserve other fields)
      // IMPORTANT: Preserve is_admin from DB - it may have been set by an admin via the dashboard.
      // Only fall back to email-based check for users created before this field was set.
      const userData = existingUserDoc.data() as FirebaseUser;
      const updatedUser: FirebaseUser = {
        ...userData,
        email: orkgUser.email,
        display_name: orkgUser.display_name,
        last_login: new Date().toISOString(),
        is_admin: userData.is_admin ?? isAdmin,
      };

      await userRef.set(updatedUser, { merge: true });
      return updatedUser;
    } else {
      // Create new user
      const newUser: FirebaseUser = {
        id: userId,
        email: orkgUser.email,
        display_name: orkgUser.display_name,
        created_at: new Date().toISOString(),
        last_login: new Date().toISOString(),
        is_admin: isAdmin,
        is_curation_allowed: false,
        observatory_id: null,
        organization_id: null,
      };

      await userRef.set(newUser);
      return newUser;
    }
  } catch (error) {
    console.error('Error syncing user to Firebase:', error);
    throw error;
  }
};

export const updateUserAdminRole = async (
  userId: string,
  isAdmin: boolean
): Promise<FirebaseUser> => {
  try {
    const userRef = db.collection('Users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    await userRef.set({ is_admin: isAdmin }, { merge: true });
    const updated = await userRef.get();
    return { id: updated.id, ...updated.data() } as FirebaseUser;
  } catch (error) {
    console.error('Error updating user admin role:', error);
    throw error;
  }
};

export const deleteFirebaseUser = async (userId: string): Promise<void> => {
  try {
    const userRef = db.collection('Users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    await userRef.delete();
  } catch (error) {
    console.error('Error deleting Firebase user:', error);
    throw error;
  }
};

export const checkUserIsAdmin = async (userId: string): Promise<boolean> => {
  try {
    const user = await getFirebaseUser(userId);
    return user?.is_admin === true;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

/**
 * Record that a user acknowledged the data protection information on
 * registration. TIB requires this to be documented per user with a timestamp.
 * If termsVersion is given, acceptance of the terms of use is recorded too.
 */
export const recordPrivacyAcknowledgement = async (
  userId: string,
  version: string,
  termsVersion?: string
): Promise<FirebaseUser> => {
  const userRef = db.collection('Users').doc(userId);
  const userDoc = await userRef.get();

  if (!userDoc.exists) {
    throw new Error('User not found');
  }

  const now = new Date().toISOString();
  await userRef.set(
    {
      privacy_acknowledged_at: now,
      privacy_policy_version: version,
      ...(termsVersion && {
        terms_accepted_at: now,
        terms_version: termsVersion,
      }),
    },
    { merge: true }
  );
  const updated = await userRef.get();
  return { id: updated.id, ...updated.data() } as FirebaseUser;
};
