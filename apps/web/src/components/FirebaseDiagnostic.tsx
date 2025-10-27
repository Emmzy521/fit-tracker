import React, { useState } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

export function FirebaseDiagnostic() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runDiagnostics = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    addResult('🧪 Starting Firebase diagnostics...');
    
    // Test 1: Check Firebase config
    addResult('📋 Checking Firebase configuration...');
    try {
      const config = auth.app.options;
      addResult(`✅ Project ID: ${config.projectId}`);
      addResult(`✅ Auth Domain: ${config.authDomain}`);
    } catch (error: any) {
      addResult(`❌ Config error: ${error.message}`);
    }
    
    // Test 2: Try email/password auth
    addResult('🔐 Testing email/password authentication...');
    try {
      const testEmail = 'test@example.com';
      const testPassword = 'testpass123';
      
      await signInWithEmailAndPassword(auth, testEmail, testPassword);
      addResult('✅ Email/password auth is working');
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        addResult('ℹ️ Email/password auth enabled (user not found is expected)');
      } else if (error.code === 'auth/operation-not-allowed') {
        addResult('❌ Email/password auth is NOT enabled in Firebase Console');
        addResult('🔧 Go to Firebase Console → Authentication → Sign-in method → Enable Email/Password');
      } else if (error.code === 'auth/invalid-email') {
        addResult('❌ Invalid email format');
      } else if (error.code === 'auth/weak-password') {
        addResult('❌ Password too weak');
      } else {
        addResult(`❌ Auth error: ${error.code} - ${error.message}`);
      }
    }
    
    // Test 3: Try creating a user
    addResult('📝 Testing user creation...');
    try {
      const testEmail = `test-${Date.now()}@example.com`;
      const testPassword = 'testpass123';
      
      await createUserWithEmailAndPassword(auth, testEmail, testPassword);
      addResult('✅ User creation is working');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        addResult('ℹ️ User creation enabled (email already in use is expected)');
      } else if (error.code === 'auth/operation-not-allowed') {
        addResult('❌ User creation is NOT enabled in Firebase Console');
      } else {
        addResult(`❌ User creation error: ${error.code} - ${error.message}`);
      }
    }
    
    addResult('🏁 Diagnostics complete!');
    setIsRunning(false);
  };

  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed top-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 shadow-lg max-w-md z-50">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-sm">🔧 Firebase Diagnostic</h3>
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="px-2 py-1 bg-blue-500 text-white text-xs rounded disabled:opacity-50"
        >
          {isRunning ? 'Running...' : 'Run Tests'}
        </button>
      </div>
      
      <div className="max-h-64 overflow-y-auto text-xs space-y-1">
        {testResults.map((result, i) => (
          <div key={i} className={`p-1 rounded ${
            result.includes('✅') ? 'bg-green-100 dark:bg-green-900' :
            result.includes('❌') ? 'bg-red-100 dark:bg-red-900' :
            result.includes('ℹ️') ? 'bg-blue-100 dark:bg-blue-900' :
            'bg-gray-100 dark:bg-gray-700'
          }`}>
            {result}
          </div>
        ))}
      </div>
    </div>
  );
}


