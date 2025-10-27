// Test Firebase connection
import { auth, db } from './firebase';
import { signInAnonymously, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export async function testFirebaseConnection() {
  try {
    console.log('🧪 Testing Firebase connection...');
    
    // Test Auth - try anonymous sign-in first
    console.log('🔐 Testing Firebase Auth...');
    try {
      const authResult = await signInAnonymously(auth);
      console.log('✅ Firebase Auth working:', authResult.user.uid);
    } catch (authError: any) {
      console.error('❌ Firebase Auth failed:', authError.message);
      
      // Check if it's a configuration issue
      if (authError.code === 'auth/configuration-not-found') {
        console.error('❌ Firebase configuration not found. Check your config.');
        return false;
      }
      
      if (authError.code === 'auth/operation-not-allowed') {
        console.error('❌ Anonymous sign-in not enabled. This is normal.');
      }
    }
    
    // Test Firestore
    console.log('💾 Testing Firestore...');
    try {
      const testDoc = doc(db, 'test', 'connection');
      await setDoc(testDoc, { 
        timestamp: new Date().toISOString(),
        test: true 
      });
      
      const docSnap = await getDoc(testDoc);
      if (docSnap.exists()) {
        console.log('✅ Firestore working:', docSnap.data());
      }
    } catch (firestoreError: any) {
      console.error('❌ Firestore failed:', firestoreError.message);
      return false;
    }
    
    console.log('🎉 Firebase connection test completed!');
    return true;
  } catch (error: any) {
    console.error('❌ Firebase connection test failed:', error);
    return false;
  }
}

// Test with a real email/password (for debugging)
export async function testEmailAuth() {
  try {
    console.log('🧪 Testing email authentication...');
    
    // Try to sign in with a test account
    const testEmail = 'test@example.com';
    const testPassword = 'testpass123';
    
    try {
      await signInWithEmailAndPassword(auth, testEmail, testPassword);
      console.log('✅ Test email auth successful');
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        console.log('ℹ️ Test user not found (this is expected)');
      } else if (error.code === 'auth/wrong-password') {
        console.log('ℹ️ Test user exists but wrong password');
      } else {
        console.error('❌ Email auth test failed:', error.message);
      }
    }
  } catch (error: any) {
    console.error('❌ Email auth test error:', error);
  }
}

// Auto-run test in development
if (import.meta.env.DEV) {
  testFirebaseConnection().then(() => {
    testEmailAuth();
  });
}
