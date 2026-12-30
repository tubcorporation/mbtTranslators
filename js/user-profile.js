import {
  auth,
  db,
  normalizeUsername,
  isValidUsername,
  formatUserLabel,
  requireAuth,
  getMyRole,
  getUserProfile,
  rotateSessionVersion
} from './firebase-config.js';
import {
  updatePassword,
  updateProfile,
  signOut,
  deleteUser
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  doc,
  runTransaction,
  deleteDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

let currentUser = null;
let currentUsername = '';

function notify(msg, type = 'success') {
  const b = document.getElementById('alert-box');
  b.textContent = msg;
  b.className = `alert alert-${type}`;
  b.style.display = 'block';
}

(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;

  const role = await getMyRole(currentUser);
  const prof = await getUserProfile(currentUser.uid);

  const displayName = prof?.displayName || currentUser.displayName || currentUser.email;
  const username = normalizeUsername(prof?.username || '');
  currentUsername = username;
  const label = formatUserLabel(displayName, username, currentUser.email);

  document.getElementById('role-pill').textContent = `Logged in as: ${label} (${role})`;
  document.getElementById('user-email-label').textContent = currentUser.email;
  document.getElementById('display-name').value = displayName;
  document.getElementById('username-input').value = username;
})();

async function saveProfileData() {
  const name = document.getElementById('display-name').value.trim();
  const username = normalizeUsername(document.getElementById('username-input').value);
  if (name.length < 2) return notify('Display name must be at least 2 characters.', 'error');
  if (!isValidUsername(username)) return notify('Username must be 3-24 characters (a-z, 0-9, _).', 'error');

  try {
    await runTransaction(db, async (tx) => {
      const profileRef = doc(db, 'profiles', currentUser.uid);
      if (username !== currentUsername) {
        const nextUnameRef = doc(db, 'usernames', username);
        const nextUnameSnap = await tx.get(nextUnameRef);
        if (nextUnameSnap.exists() && nextUnameSnap.data().uid !== currentUser.uid) {
          throw new Error('This username is already taken.');
        }
        tx.set(nextUnameRef, { uid: currentUser.uid, createdAt: serverTimestamp() });
        if (currentUsername) {
          tx.delete(doc(db, 'usernames', currentUsername));
        }
      }
      tx.set(
        profileRef,
        {
          displayName: name,
          username,
          usernameLower: username,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    });

    currentUsername = username;
    await updateProfile(currentUser, { displayName: name }).catch(() => {});
    const role = await getMyRole(currentUser);
    document.getElementById('role-pill').textContent = `Logged in as: ${formatUserLabel(name, username, currentUser.email)} (${role})`;
    notify('Profile saved.');
  } catch (err) {
    notify(err.message || 'Could not save profile.', 'error');
  }
}

async function updatePasswordAction() {
  const p1 = document.getElementById('new-password').value;
  const p2 = document.getElementById('confirm-new-password').value;
  if (p1.length < 8) return notify('Password must be at least 8 characters.', 'error');
  if (p1 !== p2) return notify('Passwords do not match.', 'error');
  try {
    await updatePassword(currentUser, p1);
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-new-password').value = '';
    notify('Password updated.');
  } catch (err) {
    notify(err.message || 'Could not update password.', 'error');
  }
}

async function signOutOtherDevices() {
  if (!confirm('Sign out from all other devices and browsers?')) return;
  try {
    await rotateSessionVersion(currentUser.uid, currentUser.email);
    notify('Other sessions will be signed out on their next navigation.');
  } catch (err) {
    notify(err.message || 'Could not rotate sessions.', 'error');
  }
}

async function signOutAllDevices() {
  if (!confirm('Sign out from ALL devices, including this one?')) return;
  try {
    await rotateSessionVersion(currentUser.uid, currentUser.email);
    sessionStorage.removeItem('mbt_session_version');
    await signOut(auth);
    window.location.href = './';
  } catch (err) {
    notify(err.message || 'Could not sign out.', 'error');
  }
}

async function deleteAccount() {
  if (!confirm('Delete your account permanently?')) return;
  try {
    if (currentUsername) {
      await deleteDoc(doc(db, 'usernames', currentUsername)).catch(() => {});
    }
    await deleteDoc(doc(db, 'profiles', currentUser.uid)).catch(() => {});
    await deleteUser(currentUser);
    sessionStorage.removeItem('mbt_session_version');
    window.location.href = './';
  } catch (err) {
    notify(err.message || 'Sign in again recently before deleting your account.', 'error');
  }
}

window.saveProfileData = saveProfileData;
window.updatePassword = updatePasswordAction;
window.signOutOtherDevices = signOutOtherDevices;
window.signOutAllDevices = signOutAllDevices;
window.deleteAccount = deleteAccount;