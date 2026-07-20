import { initializeApp } from 'firebase/app';
import { addDoc, collection, getFirestore, onSnapshot, orderBy, query } from 'firebase/firestore';

export const FIREBASE_PROJECT_ID = 'manasanagara-ac46f';

const STORAGE_KEY = 'manasanagara-residents';
const FEEDBACK_STORAGE_KEY = 'manasanagara-feedback';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCO7DekNI51NPYvz_Pgng7zDaInL2rDXNc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'manasanagara-ac46f.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'manasanagara-ac46f',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'manasanagara-ac46f.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '565110208467',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:565110208467:web:4bbc15b62067bfc5d9a126',
};

let app;
let db;
let connectionState = 'checking';

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  connectionState = 'connected';
} catch (error) {
  console.error('Firebase initialization failed:', error);
  connectionState = 'error';
}

export function getFirebaseConnectionState() {
  return connectionState;
}

function readCachedResidents() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    return storedValue ? JSON.parse(storedValue) : [];
  } catch (error) {
    console.error('Unable to read cached residents:', error);
    return [];
  }
}

function writeCachedResidents(residents) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(residents));
  } catch (error) {
    console.error('Unable to save cached residents:', error);
  }
}

function readCachedFeedback() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    return storedValue ? JSON.parse(storedValue) : [];
  } catch (error) {
    console.error('Unable to read cached feedback:', error);
    return [];
  }
}

function writeCachedFeedback(feedbackEntries) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackEntries));
  } catch (error) {
    console.error('Unable to save cached feedback:', error);
  }
}

export function subscribeToResidents(callback) {
  const cachedResidents = readCachedResidents();
  callback(cachedResidents);

  if (!db) {
    return () => {};
  }

  try {
    const residentsQuery = query(collection(db, 'residents'), orderBy('createdAt', 'desc'));

    return onSnapshot(
      residentsQuery,
      (snapshot) => {
        const residents = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        writeCachedResidents(residents);
        callback(residents);
      },
      (error) => {
        console.error('Firestore subscription error:', error);
        connectionState = 'error';
        callback(readCachedResidents());
      },
    );
  } catch (error) {
    console.error('Firestore setup error:', error);
    connectionState = 'error';
    return () => {};
  }
}

export async function saveResident(resident) {
  const fallbackResident = {
    ...resident,
    id: `local-${Date.now()}`,
    createdAt: resident.createdAt || new Date().toISOString(),
  };

  if (!db) {
    const nextResidents = [...readCachedResidents(), fallbackResident];
    writeCachedResidents(nextResidents);
    return { ...fallbackResident, storedInFirebase: false, note: 'Firebase is not available.' };
  }

  try {
    const docRef = await addDoc(collection(db, 'residents'), resident);
    const savedResident = { ...resident, id: docRef.id };
    const nextResidents = [savedResident, ...readCachedResidents()];
    writeCachedResidents(nextResidents);
    return { ...savedResident, storedInFirebase: true };
  } catch (error) {
    console.error('Unable to save resident to Firestore:', error);
    connectionState = 'error';
    const nextResidents = [fallbackResident, ...readCachedResidents()];
    writeCachedResidents(nextResidents);
    return { ...fallbackResident, storedInFirebase: false, error };
  }
}

export function subscribeToFeedback(callback) {
  const cachedFeedback = readCachedFeedback();
  callback(cachedFeedback);

  if (!db) {
    return () => {};
  }

  try {
    const feedbackQuery = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));

    return onSnapshot(
      feedbackQuery,
      (snapshot) => {
        const feedbackEntries = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        writeCachedFeedback(feedbackEntries);
        callback(feedbackEntries);
      },
      (error) => {
        console.error('Firestore feedback subscription error:', error);
        connectionState = 'error';
        callback(readCachedFeedback());
      },
    );
  } catch (error) {
    console.error('Firestore feedback setup error:', error);
    connectionState = 'error';
    return () => {};
  }
}

export async function saveFeedback(feedback) {
  const fallbackFeedback = {
    ...feedback,
    id: `local-feedback-${Date.now()}`,
    createdAt: feedback.createdAt || new Date().toISOString(),
  };

  if (!db) {
    const nextFeedback = [fallbackFeedback, ...readCachedFeedback()];
    writeCachedFeedback(nextFeedback);
    return { ...fallbackFeedback, storedInFirebase: false, note: 'Firebase is not available.' };
  }

  try {
    const docRef = await addDoc(collection(db, 'feedback'), feedback);
    const savedFeedback = { ...feedback, id: docRef.id };
    const nextFeedback = [savedFeedback, ...readCachedFeedback()];
    writeCachedFeedback(nextFeedback);
    return { ...savedFeedback, storedInFirebase: true };
  } catch (error) {
    console.error('Unable to save feedback to Firestore:', error);
    connectionState = 'error';
    const nextFeedback = [fallbackFeedback, ...readCachedFeedback()];
    writeCachedFeedback(nextFeedback);
    return { ...fallbackFeedback, storedInFirebase: false, error };
  }
}
