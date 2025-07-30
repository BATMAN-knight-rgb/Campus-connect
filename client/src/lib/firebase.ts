import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User } from "firebase/auth";
import { getDatabase, ref, set, get, push, onValue, query, orderByChild, equalTo, remove, update } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-key",
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID || "campuscollab-62853"}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "campuscollab-62853",
  databaseURL: "https://campuscollab-62853-default-rtdb.firebaseio.com/",
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID || "campuscollab-62853"}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "demo-app-id",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);

// Auth functions
export const signIn = (email: string, password: string) => 
  signInWithEmailAndPassword(auth, email, password);

export const signUp = (email: string, password: string) => 
  createUserWithEmailAndPassword(auth, email, password);

export const logOut = () => signOut(auth);

export const onAuthChange = (callback: (user: User | null) => void) => 
  onAuthStateChanged(auth, callback);

// Database functions
export const dbRef = (path: string) => ref(database, path);
export const dbSet = (path: string, data: any) => set(ref(database, path), data);
export const dbGet = (path: string) => get(ref(database, path));
export const dbPush = (path: string, data: any) => push(ref(database, path), data);
export const dbUpdate = (path: string, data: any) => update(ref(database, path), data);
export const dbRemove = (path: string) => remove(ref(database, path));
export const dbListen = (path: string, callback: (data: any) => void) => {
  const unsubscribe = onValue(ref(database, path), (snapshot) => {
    callback(snapshot.val());
  });
  return unsubscribe;
};

// Query functions
export const dbQuery = (path: string, orderBy: string, equalTo: any) => 
  query(ref(database, path), orderByChild(orderBy), equalTo(equalTo));
