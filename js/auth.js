import {
  auth,
  db,
  normalizeEmail,
  isValidEmail,
  normalizeUsername,
  isValidUsername,
  evaluatePasswordStrength,
  getSessionUser,
  rotateSessionVersion
} from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  updateProfile,
  signOut
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { doc, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

let currentMode = 'login';
let isSubmitting = false;
let resetOobCode = null;

const AUTH_ERROR_MESSAGES = {
  'auth/invalid-credential': 'Email or password incorrect.',
  'auth/user-disabled': 'This account is disabled.',
  'auth/too-many-requests': 'Too many tries. Wait a few seconds and try again.',
  'auth/network-request-failed': 'Network error. Check your Internet connection and try again.',
  'auth/invalid-email': 'The email format is not valid.',
  'auth/email-already-in-use': 'That email is already registered.'
};

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginEmailInput = document.getElementById('login-email');
const loginPasswordInput = document.getElementById('login-password');
const registerPasswordInput = document.getElementById('register-password');

function getAuthErrorMessage(err, fallback = 'Authentication failed.') {
  const code = err?.code || '';
  return AUTH_ERROR_MESSAGES[code] || err?.message || fallback;
}

function toggleVisibility(id, btn) {
  const el = document.getElementById(id);
  const show = el.type === 'password';
  el.type = show ? 'text' : 'password';
  btn.textContent = show ? 'Hide' : 'Show';
}

function showAlert(msg, type = 'error') {
  const box = document.getElementById('alert-box');
  box.textContent = msg;
  box.className = `alert alert-${type}`;
  box.style.display = 'block';
}

function hideAlert() {
  const box = document.getElementById('alert-box');
  box.style.display = 'none';
  box.textContent = '';
}

function updateStrengthUI() {
  if (currentMode !== 'register') return;
  const { score, label, color } = evaluatePasswordStrength(registerPasswordInput.value);
  document.querySelectorAll('#register-strength .strength-bar').forEach((b, i) => {
    b.style.background = i < score ? color : 'var(--border)';
  });
  document.getElementById('strength-label').textContent = `Strength: ${label}`;
}

registerPasswordInput.addEventListener('input', updateStrengthUI);

function switchMode(mode) {
  currentMode = mode;
  hideAlert();
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-register').classList.toggle('active', mode === 'register');
  document.getElementById('tab-reset').classList.toggle('active', mode === 'reset');

  const isReset = mode === 'reset';
  const isReg = mode === 'register';

  loginForm.style.display = !isReset && !isReg ? 'block' : 'none';
  registerForm.style.display = !isReset && isReg ? 'block' : 'none';
  document.getElementById('reset-panel').style.display = isReset ? 'block' : 'none';

  if (isReset) {
    document.getElementById('update-password-box').style.display = resetOobCode ? 'block' : 'none';
    return;
  }
  updateStrengthUI();
}

window.toggleVisibility = toggleVisibility;
window.switchMode = switchMode;

(async () => {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const oobCode = params.get('oobCode');

  if (oobCode && mode === 'reset') {
    try {
      await verifyPasswordResetCode(auth, oobCode);
      resetOobCode = oobCode;
      switchMode('reset');
      return;
    } catch {
      switchMode('reset');
      showAlert('Invalid or expired recovery link.');
      return;
    }
  }

  const user = await getSessionUser();
  if (user && user.emailVerified && mode !== 'reset') {
    window.location.href = 'projects';
    return;
  }
  if (mode === 'reset') switchMode('reset');
  else if (mode === 'register') switchMode('register');
  else switchMode('login');
})();

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmitting) return;
  hideAlert();

  const rawEmail = loginEmailInput.value;
  if (rawEmail.trim().startsWith('@')) {
    return showAlert('Sign in with your email address only. Usernames cannot be used to sign in.');
  }

  const email = normalizeEmail(rawEmail);
  const password = loginPasswordInput.value;
  const btn = document.getElementById('login-submit-btn');

  if (!isValidEmail(email)) return showAlert('Enter a valid email address.');
  if (password.length < 8) return showAlert('Password must be at least 8 characters.');

  isSubmitting = true;
  btn.disabled = true;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user).catch(() => {});
      await signOut(auth);
      throw new Error('Please verify your email address first. We sent a verification link. Check your Spam inbox in case that the email does not arrive.');
    }
    await rotateSessionVersion(cred.user.uid, cred.user.email);
    window.location.href = 'projects';
  } catch (err) {
    showAlert(getAuthErrorMessage(err));
  } finally {
    isSubmitting = false;
    btn.disabled = false;
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmitting) return;
  hideAlert();

  const rawEmail = document.getElementById('register-email').value;
  const email = normalizeEmail(rawEmail);
  const password = registerPasswordInput.value;
  const confirmPass = document.getElementById('confirm-password').value;
  const rawName = document.getElementById('translator-name').value.trim();
  const username = normalizeUsername(document.getElementById('translator-username').value);
  const btn = document.getElementById('register-submit-btn');

  if (!isValidEmail(email)) return showAlert('Enter a valid email address.');
  if (password.length < 8) return showAlert('Password must be at least 8 characters.');
  if (rawName.length < 2) return showAlert('Display name must be at least 2 characters.');
  if (!isValidUsername(username)) return showAlert('Username must be 3-24 characters (a-z, 0-9, _).');
  if (password !== confirmPass) return showAlert('Passwords do not match.');

  isSubmitting = true;
  btn.disabled = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;
    const sessionVersion = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      await runTransaction(db, async (tx) => {
        const unameRef = doc(db, 'usernames', username);
        const unameSnap = await tx.get(unameRef);
        if (unameSnap.exists()) {
          throw new Error('This username is already taken.');
        }
        tx.set(unameRef, { uid, createdAt: serverTimestamp() });
        tx.set(doc(db, 'profiles', uid), {
          email,
          displayName: rawName,
          username,
          usernameLower: username,
          role: 'translator',
          sessionVersion,
          createdAt: serverTimestamp()
        });
      });
    } catch (txErr) {
      await signOut(auth).catch(() => {});
      throw txErr;
    }

    await updateProfile(cred.user, { displayName: rawName }).catch(() => {});
    await sendEmailVerification(cred.user);
    await signOut(auth);
    showAlert('Account created. Check your inbox to verify your email before signing in. Check your Spam inbox in case that the email does not arrive.', 'success');
  } catch (err) {
    showAlert(getAuthErrorMessage(err));
  } finally {
    isSubmitting = false;
    btn.disabled = false;
  }
});

async function sendRecoveryEmail() {
  if (isSubmitting) return;
  hideAlert();
  const email = normalizeEmail(document.getElementById('reset-email').value);
  if (!isValidEmail(email)) return showAlert('Enter a valid email address.');

  const btn = document.getElementById('send-reset-btn');
  isSubmitting = true;
  btn.disabled = true;
  try {
    const continueUrl = new URL('auth?mode=reset', window.location.href).toString();
    await sendPasswordResetEmail(auth, email, { url: continueUrl });
    showAlert('If the account exists, a recovery link has been sent. Check your Spam inbox in case that the email does not arrive.', 'success');
  } catch (err) {
    showAlert(getAuthErrorMessage(err, 'Could not send recovery link.'));
  } finally {
    isSubmitting = false;
    btn.disabled = false;
  }
}

async function completePasswordReset() {
  if (isSubmitting) return;
  hideAlert();
  if (!resetOobCode) return showAlert('Missing recovery code. Open the link from your email. Check your Spam inbox in case that the email does not arrive.');

  const p1 = document.getElementById('new-password').value;
  const p2 = document.getElementById('new-password-confirm').value;
  if (p1.length < 8) return showAlert('New password must be at least 8 characters.');
  if (p1 !== p2) return showAlert('Passwords do not match.');

  const btn = document.getElementById('save-new-pass-btn');
  isSubmitting = true;
  btn.disabled = true;
  try {
    await confirmPasswordReset(auth, resetOobCode, p1);
    resetOobCode = null;
    showAlert('Password updated. You can now sign in.', 'success');
    setTimeout(() => switchMode('login'), 1000);
  } catch (err) {
    showAlert(getAuthErrorMessage(err, 'Could not update password.'));
  } finally {
    isSubmitting = false;
    btn.disabled = false;
  }
}

window.sendRecoveryEmail = sendRecoveryEmail;
window.completePasswordReset = completePasswordReset;