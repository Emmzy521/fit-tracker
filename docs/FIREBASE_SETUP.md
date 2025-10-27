# Firebase Setup Instructions

## Quick Setup Guide

To fix the white screen issue and get authentication working, you need to configure Firebase properly:

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter a project name (e.g., "fitness-tracker")
4. Follow the setup wizard

### 2. Enable Authentication

1. In your Firebase project, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" authentication
5. Click "Save"

### 3. Enable Firestore Database

1. In your Firebase project, go to "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location for your database
5. Click "Done"

### 4. Get Your Configuration

1. In your Firebase project, click the gear icon ⚙️ next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon `</>` to add a web app
5. Enter an app nickname (e.g., "fitness-tracker-web")
6. Click "Register app"
7. Copy the configuration object

### 5. Update Environment Variables

Replace the placeholder values in `apps/web/env.local` with your actual Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_actual_sender_id
VITE_FIREBASE_APP_ID=your_actual_app_id
```

### 6. Test the Application

1. Run `npm run dev` or `pnpm dev`
2. The app should now show the authentication page instead of a white screen
3. You can create an account and sign in

## Troubleshooting

### White Screen Issue
- Make sure all Firebase environment variables are set correctly
- Check the browser console for any error messages
- Ensure Firebase project has Authentication and Firestore enabled

### Authentication Not Working
- Verify Email/Password authentication is enabled in Firebase Console
- Check that Firestore rules allow read/write access (for development)

### Environment Variables Not Loading
- Make sure the `.env.local` file is in the correct location (`apps/web/`)
- Restart the development server after changing environment variables
- Check that variable names start with `VITE_`

## Security Notes

- Never commit real Firebase configuration to version control
- Use different Firebase projects for development and production
- Set up proper Firestore security rules before deploying to production
