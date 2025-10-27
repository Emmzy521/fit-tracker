import { initializeApp, getApps, cert, ServiceAccount } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { FirestoreService } from '@fitness-tracker/database';

// Firebase Admin configuration
interface FirebaseConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
  storageBucket?: string;
}

// Initialize Firebase Admin SDK
export function initializeFirebaseAdmin(config: FirebaseConfig) {
  // Check if Firebase is already initialized
  if (getApps().length === 0) {
    const serviceAccount: ServiceAccount = {
      projectId: config.projectId,
      clientEmail: config.clientEmail,
      privateKey: config.privateKey.replace(/\\n/g, '\n'),
    };

    initializeApp({
      credential: cert(serviceAccount),
      projectId: config.projectId,
      storageBucket: config.storageBucket,
    });
  }

  return {
    db: getFirestore(),
    auth: getAuth(),
  };
}

// Create FirestoreService instance
export function createFirestoreService(config: FirebaseConfig) {
  const { db } = initializeFirebaseAdmin(config);
  return new FirestoreService(db);
}

// Environment-based configuration
export function getFirebaseConfig(): FirebaseConfig {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Missing required Firebase configuration. Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables.'
    );
  }

  return {
    projectId,
    clientEmail,
    privateKey,
    storageBucket,
  };
}

// Singleton instance for the application
let firestoreService: FirestoreService | null = null;

export function getFirestoreService(): FirestoreService {
  if (!firestoreService) {
    const config = getFirebaseConfig();
    firestoreService = createFirestoreService(config);
  }
  return firestoreService;
}
