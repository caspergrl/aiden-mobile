import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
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
const env = import.meta.env;
const devOverride = env.DEV && env.VITE_FIREBASE_PROJECT_ID ? {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
} : null;
const firebaseConfig = devOverride || prodConfig;

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// browserLocalPersistence keeps the user signed in across refreshes
setPersistence(auth, browserLocalPersistence).catch(console.error);
export const db = getFirestore(app);
export const storage = getStorage(app);
