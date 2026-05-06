// src/lib/authStore.ts
import { createSignal } from "solid-js";
import {
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";

const [user, setUser] = createSignal<User | null>(null);
const [authLoading, setAuthLoading] = createSignal(true);

onAuthStateChanged(auth, (u) => {
  setUser(u);
  setAuthLoading(false);
});

export { user, authLoading };

export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOut() {
  return fbSignOut(auth);
}
