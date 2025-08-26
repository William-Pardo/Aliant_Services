
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/functions';
import type { User } from '../types';

// TODO: Replace with your app's actual Firebase configuration
// IMPORTANT: In a production app, use environment variables to store this configuration.
// For example: `process.env.REACT_APP_API_KEY`
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
// Check if Firebase has already been initialized to avoid errors on hot-reloads.
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}


// Get Firebase services
export const auth = firebase.auth();
export const functions = firebase.functions();

// You can add other services like Firestore here if needed
// import 'firebase/compat/firestore';
// export const firestore = firebase.firestore();
