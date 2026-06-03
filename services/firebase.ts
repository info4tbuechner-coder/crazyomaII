import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: firebaseAppletConfig.apiKey && firebaseAppletConfig.apiKey !== 'remixed-api-key' ? firebaseAppletConfig.apiKey : import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: firebaseAppletConfig.authDomain && firebaseAppletConfig.authDomain !== 'remixed-auth-domain' ? firebaseAppletConfig.authDomain : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: firebaseAppletConfig.projectId && firebaseAppletConfig.projectId !== 'remixed-project-id' ? firebaseAppletConfig.projectId : import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: firebaseAppletConfig.storageBucket && firebaseAppletConfig.storageBucket !== 'remixed-storage-bucket' ? firebaseAppletConfig.storageBucket : import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: firebaseAppletConfig.messagingSenderId && firebaseAppletConfig.messagingSenderId !== 'remixed-messaging-sender-id' ? firebaseAppletConfig.messagingSenderId : import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: firebaseAppletConfig.appId && firebaseAppletConfig.appId !== 'remixed-app-id' ? firebaseAppletConfig.appId : import.meta.env.VITE_FIREBASE_APP_ID
};

export const isConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'remixed-api-key';

const app = isConfigured 
  ? (getApps().length === 0 ? initializeApp(firebaseConfig) : getApp())
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
