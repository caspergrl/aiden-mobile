import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey:            'AIzaSyC5eqRAZ5DXKjssZnYEPWHaKoThksQuEMY',
  authDomain:        'aiden-12acb.firebaseapp.com',
  projectId:         'aiden-12acb',
  storageBucket:     'aiden-12acb.firebasestorage.app',
  messagingSenderId: '90168103816',
  appId:             '1:90168103816:web:8d15ea56231852b413203d',
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// initializeAuth throws if called twice (hot reload). Fall back to getAuth.
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  auth = getAuth(app);
}
export { auth };

export const db = getFirestore(app);
export const functions = getFunctions(app);

// Resolves once a signed-in user exists (anonymous until real auth is built).
export const waitForAuth = new Promise(resolve => {
  const unsub = onAuthStateChanged(auth, user => {
    if (user) {
      unsub();
      resolve(user);
    } else {
      signInAnonymously(auth).catch(() => {});
    }
  });
});
