import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCxfO3YD_c7ljUHWJmxu0k2pxQTq-R_Dkk',
  authDomain: 'mbttranslators.firebaseapp.com',
  projectId: 'mbttranslators',
  storageBucket: 'mbttranslators.firebasestorage.app',
  messagingSenderId: '838063759921',
  appId: '1:838063759921:web:ddce5361b0d4038ddaeb10'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const SESSION_VER_KEY = 'mbt_session_version';

export function normalizeEmail(raw) {
  return (raw || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function normalizeUsername(raw) {
  return (raw || '').trim().toLowerCase().replace(/^@+/, '');
}

export function isValidUsername(username) {
  return /^[a-z0-9_]{3,24}$/.test(username);
}

export function formatUserLabel(displayName, username, fallback = 'User') {
  const cleanName = (displayName || '').trim() || fallback;
  const cleanUser = normalizeUsername(username);
  return cleanUser ? `${cleanName} (@${cleanUser})` : cleanName;
}

export function evaluatePasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };
  const score = Object.values(checks).filter(Boolean).length;
  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];
  return { score, label: labels[score], color: colors[score], checks };
}

export function getSessionUser() {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      resolve(user || null);
    });
  });
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'profiles', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function rotateSessionVersion(uid, email = '') {
  const nextVersion = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(
    doc(db, 'profiles', uid),
    {
      email: normalizeEmail(email),
      sessionVersion: nextVersion,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  sessionStorage.setItem(SESSION_VER_KEY, nextVersion);
  return nextVersion;
}

export async function getMyRole(user) {
  const activeUser = user || (await getSessionUser());
  if (!activeUser) return null;
  const prof = await getUserProfile(activeUser.uid);
  return prof?.role || 'translator';
}

export async function getMyIdentityLabel(user) {
  const activeUser = user || (await getSessionUser());
  if (!activeUser) return '';
  const prof = await getUserProfile(activeUser.uid);
  return formatUserLabel(
    prof?.displayName || activeUser.displayName,
    prof?.username,
    activeUser.email
  );
}

export async function requireAuth() {
  const user = await getSessionUser();
  if (!user) {
    window.location.href = 'auth';
    return null;
  }
  const prof = await getUserProfile(user.uid);
  const localVer = sessionStorage.getItem(SESSION_VER_KEY);
  if (prof?.sessionVersion && localVer && prof.sessionVersion !== localVer) {
    sessionStorage.removeItem(SESSION_VER_KEY);
    await signOut(auth);
    window.location.href = 'auth';
    return null;
  }
  return user;
}

export async function logoutUser() {
  sessionStorage.removeItem(SESSION_VER_KEY);
  await signOut(auth);
  window.location.href = './';
}

window.logoutUser = logoutUser;