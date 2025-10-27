import React, { useState } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

export function SimpleAuthTest() {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('testpass123');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testSignIn = async () => {
    setIsLoading(true);
    setResult('Testing sign in...');
    
    try {
      console.log('🧪 Testing sign in with:', email);
      await signInWithEmailAndPassword(auth, email, password);
      setResult('✅ Sign in successful!');
    } catch (error: any) {
      console.error('❌ Sign in failed:', error);
      setResult(`❌ Sign in failed: ${error.code} - ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testSignUp = async () => {
    setIsLoading(true);
    setResult('Testing sign up...');
    
    try {
      const testEmail = `test-${Date.now()}@example.com`;
      console.log('🧪 Testing sign up with:', testEmail);
      await createUserWithEmailAndPassword(auth, testEmail, password);
      setResult('✅ Sign up successful!');
    } catch (error: any) {
      console.error('❌ Sign up failed:', error);
      setResult(`❌ Sign up failed: ${error.code} - ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testConnection = async () => {
    setIsLoading(true);
    setResult('Testing Firebase connection...');
    
    try {
      // Test if Firebase is initialized
      const config = auth.app.options;
      setResult(`✅ Firebase connected! Project: ${config.projectId}`);
    } catch (error: any) {
      setResult(`❌ Firebase connection failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed top-4 left-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <h3 className="font-bold text-sm mb-3">🧪 Simple Auth Test</h3>
      
      <div className="space-y-2 text-xs">
        <div>
          <label className="block text-xs font-medium mb-1">Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-1 border rounded text-xs"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium mb-1">Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-1 border rounded text-xs"
          />
        </div>
        
        <div className="flex space-x-1">
          <button
            onClick={testConnection}
            disabled={isLoading}
            className="px-2 py-1 bg-green-500 text-white text-xs rounded disabled:opacity-50"
          >
            Test Connection
          </button>
          
          <button
            onClick={testSignUp}
            disabled={isLoading}
            className="px-2 py-1 bg-blue-500 text-white text-xs rounded disabled:opacity-50"
          >
            Test Sign Up
          </button>
          
          <button
            onClick={testSignIn}
            disabled={isLoading}
            className="px-2 py-1 bg-purple-500 text-white text-xs rounded disabled:opacity-50"
          >
            Test Sign In
          </button>
        </div>
        
        {result && (
          <div className={`p-2 rounded text-xs ${
            result.includes('✅') ? 'bg-green-100 dark:bg-green-900' :
            result.includes('❌') ? 'bg-red-100 dark:bg-red-900' :
            'bg-blue-100 dark:bg-blue-900'
          }`}>
            {result}
          </div>
        )}
      </div>
    </div>
  );
}


