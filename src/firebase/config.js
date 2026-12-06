import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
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

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
