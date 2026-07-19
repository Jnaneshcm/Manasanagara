import { initializeApp } from 'firebase/app';
import { addDoc, collection, getFirestore, onSnapshot, orderBy, query } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCO7DekNI51NPYvz_Pgng7zDaInL2rDXNc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'manasanagara-ac46f.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'manasanagara-ac46f',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'manasanagara-ac46f.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '565110208467',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:565110208467:web:4bbc15b62067bfc5d9a126',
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
