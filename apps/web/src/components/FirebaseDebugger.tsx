import React, { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export function FirebaseDebugger() {
  const [authState, setAuthState] = useState<any>(null);
  const [firestoreState, setFirestoreState] = useState<any>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    // Test Auth
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthState({
        initialized: true,
        currentUser: user ? {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          emailVerified: user.emailVerified
        } : null
      });
    }, (error) => {
      setErrors(prev => [...prev, `Auth Error: ${error.message}`]);
    });

    // Test Firestore
    const testFirestore = async () => {
      try {
        const testDoc = doc(db, 'test', 'debug');
        const docSnap = await getDoc(testDoc);
        setFirestoreState({
          connected: true,
          testDoc: docSnap.exists() ? docSnap.data() : 'No test document found'
        });
      } catch (error: any) {
        setFirestoreState({
          connected: false,
          error: error.message
        });
        setErrors(prev => [...prev, `Firestore Error: ${error.message}`]);
      }
    };

    testFirestore();

    return () => unsubscribe();
  }, []);

  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <h3 className="font-bold text-sm mb-2">🔥 Firebase Debug</h3>
      
      <div className="space-y-2 text-xs">
        <div>
          <strong>Auth:</strong> {authState?.initialized ? '✅' : '❌'}
          {authState?.currentUser && (
            <div className="ml-2 text-gray-600 dark:text-gray-400">
              User: {authState.currentUser.email}
            </div>
          )}
        </div>
        
        <div>
          <strong>Firestore:</strong> {firestoreState?.connected ? '✅' : '❌'}
          {firestoreState?.error && (
            <div className="ml-2 text-red-600">
              Error: {firestoreState.error}
            </div>
          )}
        </div>
        
        {errors.length > 0 && (
          <div>
            <strong>Errors:</strong>
            {errors.map((error, i) => (
              <div key={i} className="ml-2 text-red-600">
                {error}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


