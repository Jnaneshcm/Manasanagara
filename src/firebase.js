import { initializeApp } from 'firebase/app';
import { addDoc, collection, getFirestore, onSnapshot, orderBy, query } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'manasanagara-demo.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'manasanagara-demo',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'manasanagara-demo.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:demo',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export function subscribeToResidents(callback) {
  const residentsQuery = query(collection(db, 'residents'), orderBy('createdAt', 'desc'));

  return onSnapshot(residentsQuery, (snapshot) => {
    const residents = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(residents);
  });
}

export async function saveResident(resident) {
  const docRef = await addDoc(collection(db, 'residents'), resident);
  return { ...resident, id: docRef.id };
}
