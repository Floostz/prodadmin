// src/lib/firebase.ts
// ─────────────────────────────────────────────────────────
// Replace these values with your own Firebase project config.
// Go to: Firebase Console → Project Settings → Your Apps → Web
// ─────────────────────────────────────────────────────────
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyAooueJAIpA9TZzMc3OaNj6iCgiUMeI25E",
  authDomain: "nouvus-96908.firebaseapp.com",
  projectId: "nouvus-96908",
  storageBucket: "nouvus-96908.firebasestorage.app",
  messagingSenderId: "586418755669",
  appId: "1:586418755669:web:05bdc93cb3a5750aa95cdc",
  measurementId: "G-0DNMBW0DBR"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
