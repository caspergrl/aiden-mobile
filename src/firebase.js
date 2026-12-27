import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, indexedDBLocalPersistence, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const prodConfig = {
  apiKey: "AIzaSyC5eqRAZ5DXKjssZnYEPWHaKoThksQuEMY",
  authDomain: "aidencare.co",
  projectId: "aiden-12acb",
  storageBucket: "aiden-12acb.firebasestorage.app",
  messagingSenderId: "90168103816",
  appId: "1:90168103816:web:8d15ea56231852b413203d",
  // measurementId removed — Google Analytics not used and sends data to Google servers
};

// `vite` dev server only: a gitignored .env.development.local can point the app at
// the dev project so nothing typed while testing touches production. Production
// builds (`vite build`) always use prodConfig.
// Name each setting in full: using import.meta.env as a whole copies every value
// in .env, private ones included, into the app.
const devOverride = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_PROJECT_ID ? {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
} : null;
const firebaseConfig = devOverride || prodConfig;

const app = initializeApp(firebaseConfig);
// Inside the native app, getAuth() also loads the browser popup/redirect helper,
// which can't load from the app's own origin and leaves sign-in hanging. Native
// starts auth without it; both settings keep the user signed in across restarts.
export const auth = Capacitor.isNativePlatform()
  ? initializeAuth(app, { persistence: indexedDBLocalPersistence })
  : getAuth(app);
if (!Capacitor.isNativePlatform()) setPersistence(auth, browserLocalPersistence).catch(console.error);
// On iOS the web view can hold back the end of a response that stays open, so a
// read sometimes waited about 30 seconds ("Setting up your account…"). Long
// polling finishes each response, so its data always arrives.
export const db = Capacitor.getPlatform() === 'ios'
  ? initializeFirestore(app, { experimentalForceLongPolling: true })
  : getFirestore(app);
export const storage = getStorage(app);
