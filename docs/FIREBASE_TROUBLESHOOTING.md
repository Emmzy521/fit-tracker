# 🔧 Firebase Authentication Troubleshooting Guide

## Common Issues and Solutions

### 1. **Buttons Not Working - Check Console Errors**

**Step 1: Open Browser Developer Tools**
- Press `F12` or right-click → "Inspect"
- Go to the "Console" tab
- Look for any red error messages

**Step 2: Check Firebase Initialization**
- Look for: `🔥 Firebase initialized:` message
- If missing, Firebase config is incorrect

**Step 3: Check Network Tab**
- Go to "Network" tab in DevTools
- Try clicking sign-in button
- Look for failed requests to Firebase

### 2. **Firebase Configuration Issues**

**Check Firebase Console:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `emmanuel-s-app`
3. Go to Project Settings → General
4. Verify your config matches the code

**Common Config Issues:**
- Wrong API key
- Incorrect project ID
- Missing auth domain

### 3. **Authentication Methods Not Enabled**

**Enable in Firebase Console:**
1. Go to Authentication → Sign-in method
2. Enable these providers:
   - ✅ Email/Password
   - ✅ Google (configure OAuth consent screen)
   - ✅ Facebook (add App ID and Secret)

### 4. **Firestore Security Rules**

**Check Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /test/{document} {
      allow read, write: if true; // For testing only
    }
  }
}
```

### 5. **Browser Console Debugging**

**Look for these messages:**
- ✅ `🔥 Firebase initialized:` - Firebase is working
- ✅ `🔐 Attempting email sign-in:` - Form submission working
- ❌ `❌ Email sign-in failed:` - Authentication error
- ❌ `❌ Firebase connection test failed:` - Firebase config issue

### 6. **Common Error Messages**

**"Firebase: Error (auth/configuration-not-found)"**
- Solution: Check Firebase config in `firebase.ts`

**"Firebase: Error (auth/invalid-api-key)"**
- Solution: Verify API key in Firebase Console

**"Firebase: Error (auth/operation-not-allowed)"**
- Solution: Enable Email/Password in Firebase Console

**"Firebase: Error (auth/user-not-found)"**
- Solution: User doesn't exist, try registering first

**"Firebase: Error (auth/wrong-password)"**
- Solution: Check password, try password reset

### 7. **Testing Steps**

**Test Registration:**
1. Go to `/register`
2. Fill out form with valid email/password
3. Click "Create Account"
4. Check console for success/error messages

**Test Login:**
1. Go to `/login`
2. Use registered email/password
3. Click "Sign In"
4. Should redirect to dashboard

**Test Social Login:**
1. Click Google/Facebook button
2. Complete OAuth flow
3. Should redirect to dashboard

### 8. **Environment Variables**

**Create `.env.local` file:**
```bash
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 9. **Quick Fixes**

**Restart Development Server:**
```bash
npm run dev
```

**Clear Browser Cache:**
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

**Check Firebase Project Status:**
- Ensure project is not suspended
- Check billing if using paid features

### 10. **Debug Information**

**The app now includes:**
- 🔥 Firebase debugger (bottom-right corner in development)
- 📝 Console logging for all auth operations
- 🧪 Automatic Firebase connection test

**Look for the debug panel in development mode showing:**
- Auth status (✅/❌)
- Firestore status (✅/❌)
- Any error messages

## 🆘 Still Having Issues?

**Check these files:**
1. `apps/web/src/lib/firebase.ts` - Firebase configuration
2. `apps/web/src/hooks/useAuth.ts` - Authentication logic
3. `apps/web/src/features/Auth/Login.tsx` - Login form
4. `apps/web/src/features/Auth/Register.tsx` - Registration form

**Common fixes:**
- Restart dev server
- Clear browser cache
- Check Firebase Console settings
- Verify network connection
- Check browser console for errors


