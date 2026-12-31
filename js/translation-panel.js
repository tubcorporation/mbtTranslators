import { db, requireAuth, getMyRole, getMyIdentityLabel } from './firebase-config.js';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

let currentUser = null;
let currentRole = 'translator';
let accountDisplayName = 'Translator';
let projectData = null;
let targetLang = 'es';
let flatStrings = [];
let selectedKey = null;
let suggestions = [];
let votes = [];
let approvedMap = {};
let armedToken = null;
let lastStart = 0;
let lastEnd = 0;

const ta = document.getElementById('suggestion-textarea');
['click', 'keyup', 'select', 'focus', 'input'].forEach((ev) =>
  ta.addEventListener(ev, () => {
    lastStart = ta.selectionStart ?? ta.value.length;
    lastEnd = ta.selectionEnd ?? ta.value.length;
  })
);

function clearSuggestionTextarea() {
  ta.value = '';
  lastStart = 0;
  lastEnd = 0;
  ta.focus();
}

function renderTokenNotice() {
  const box = document.getElementById('token-warning-box');
  if (!armedToken) {
    box.style.display = 'none';
    return;
  }
  box.style.display = 'flex';
  box.className = 'token-notice';
  box.innerHTML = `<span><strong>${armedToken}</strong>: do not translate. Click again to insert.</span><button type="button" class="btn btn-primary btn-sm" onclick="insertArmedToken()">Insert ${armedToken}</button>`;
}

function insertArmedToken() {
  if (!armedToken) return;
  const v = ta.value;
  const s = Math.min(lastStart, v.length);
  const e = Math.min(lastEnd, v.length);
  ta.value = v.slice(0, s) + armedToken + v.slice(e);
  const pos = s + armedToken.length;
  lastStart = pos;
  lastEnd = pos;
  armedToken = null;
  renderTokenNotice();
  renderCenter();
  ta.focus();
  ta.setSelectionRange(pos, pos);
}

function handleTokenClick(t) {
  if (armedToken === t) insertArmedToken();
  else {
    armedToken = t;
    renderTokenNotice();
    renderCenter();
  }
}

const esc = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hiInteractive = (s) =>
  esc(s).replace(
    /(%%[a-zA-Z0-9_]+%%)/g,
    (m) => `<button type="button" class="token-btn ${armedToken === m ? 'armed' : ''}" onclick="handleTokenClick('${m}')">${m}</button>`
  );
const hiStatic = (s) => esc(s).replace(/(%%[a-zA-Z0-9_]+%%)/g, '<span class="token-badge">$1</span>');

function getStatus(k) {
  return approvedMap[k] ? 'approved' : suggestions.some((s) => s.string_key === k) ? 'suggested' : 'empty';
}

function renderLeftList() {
  document.getElementById('string-list').innerHTML = flatStrings
    .map(
      (item) => `
        <button class="string-item status-${getStatus(item.key)} ${item.key === selectedKey ? 'active' : ''}" onclick="selectString('${item.key}')">
          <div class="mono" style="font-size:0.72rem;color:var(--text-muted);">${item.section} · ${item.key}</div>
          <div style="font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${hiStatic(item.source)}</div>
        </button>
      `
    )
    .join('');
}

function renderCenter() {
  const item = flatStrings.find((s) => s.key === selectedKey);
  if (!item) return;
  document.getElementById('center-meta').textContent = `${item.section} / ${item.key} · ${targetLang.toUpperCase()}`;
  document.getElementById('center-source').innerHTML = hiInteractive(item.source);

  const app = approvedMap[item.key];
  document.getElementById('approved-box').innerHTML = app
    ? `
        <div class="approved-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <strong style="color:var(--lime-ink);">✓ Approved (Single Active)</strong>
            ${currentRole === 'admin' ? `<button class="btn btn-danger btn-sm" onclick="withdrawApproved('${item.key}')">Withdraw</button>` : ''}
          </div>
          <div class="mono" style="font-size:0.9rem;margin-bottom:0.35rem;">${hiStatic(app.approved_text)}</div>
          <div style="font-size:0.8rem;color:var(--text-muted);">Approved by <strong>${esc(app.approved_by_name)}</strong></div>
        </div>
      `
    : '';

  const list = suggestions.filter((s) => s.string_key === item.key);
  const el = document.getElementById('suggestions-list');
  if (!list.length) {
    el.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">No suggestions yet for ${targetLang.toUpperCase()}.</p>`;
    return;
  }
  const canApprove = currentRole === 'moderator' || currentRole === 'admin';
  el.innerHTML = list
    .map((sug) => {
      const sv = votes.filter((v) => v.suggestion_id === sug.id);
      const score = sv.reduce((a, b) => a + b.vote, 0);
      const myVote = sv.find((v) => v.voter_id === currentUser.uid)?.vote || 0;
      return `
        <div class="suggestion-card">
          <div class="mono" style="font-size:0.9rem;margin-bottom:0.55rem;">${hiStatic(sug.suggested_text)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;font-size:0.82rem;color:var(--text-muted);">
            <span>By <strong>${esc(sug.author_alias)}</strong></span>
            <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
              <button class="btn btn-sm ${myVote === 1 ? 'btn-active-vote' : 'btn-outline'}" onclick="toggleVote('${sug.id}',1)">▲ +1</button>
              <strong class="mono" style="min-width:22px;text-align:center;">${score}</strong>
              <button class="btn btn-sm ${myVote === -1 ? 'btn-active-downvote' : 'btn-outline'}" onclick="toggleVote('${sug.id}',-1)">▼ -1</button>
              ${sug.author_id === currentUser.uid ? `<button class="btn btn-danger btn-sm" onclick="deleteOwnSuggestion('${sug.id}')">Delete</button>` : ''}
              ${canApprove ? `<button class="btn btn-primary btn-sm" onclick="setApprovedSuggestion('${sug.id}')">Approve</button><button class="btn btn-danger btn-sm" onclick="rejectSuggestion('${sug.id}')">Reject</button>` : ''}
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

async function selectString(k) {
  selectedKey = k;
  armedToken = null;
  clearSuggestionTextarea();
  renderTokenNotice();
  renderLeftList();
  renderCenter();
}

async function toggleVote(id, v) {
  const voteId = `${id}_${currentUser.uid}`;
  const ex = votes.find((x) => x.id === voteId);
  if (ex && ex.vote === v) {
    await deleteDoc(doc(db, 'suggestion_votes', voteId));
  } else {
    await setDoc(doc(db, 'suggestion_votes', voteId), {
      suggestion_id: id,
      voter_id: currentUser.uid,
      vote: v,
      created_at: serverTimestamp()
    });
  }
  await refreshDbState();
}

async function deleteOwnSuggestion(id) {
  if (!confirm('Delete your suggestion?')) return;
  await deleteDoc(doc(db, 'translation_suggestions', id));
  await refreshDbState();
}

async function setApprovedSuggestion(id) {
  const sug = suggestions.find((s) => s.id === id);
  const item = flatStrings.find((s) => s.key === sug?.string_key);
  if (!sug || !item) return;
  const docId = `${projectData.id}_${targetLang}_${item.key}`;
  await setDoc(doc(db, 'approved_strings', docId), {
    project_id: projectData.id,
    lang_code: targetLang,
    section_name: item.section,
    string_key: item.key,
    source_text: item.source,
    approved_text: sug.suggested_text,
    suggestion_id: sug.id,
    approved_by: currentUser.uid,
    approved_by_name: accountDisplayName,
    approved_at: new Date().toISOString()
  });
  await refreshDbState();
}

async function withdrawApproved(k) {
  if (currentRole !== 'admin' || !confirm('Withdraw approved string?')) return;
  const docId = `${projectData.id}_${targetLang}_${k}`;
  await deleteDoc(doc(db, 'approved_strings', docId));
  await refreshDbState();
}

async function rejectSuggestion(id) {
  await deleteDoc(doc(db, 'translation_suggestions', id));
  await refreshDbState();
}

document.getElementById('suggestion-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const item = flatStrings.find((s) => s.key === selectedKey);
  const text = ta.value.trim();
  if (!item || !text) return;
  try {
    await addDoc(collection(db, 'translation_suggestions'), {
      project_id: projectData.id,
      lang_code: targetLang,
      section_name: item.section,
      string_key: item.key,
      source_text: item.source,
      suggested_text: text,
      author_id: currentUser.uid,
      author_alias: accountDisplayName,
      created_at: new Date().toISOString()
    });
    clearSuggestionTextarea();
    await refreshDbState();
  } catch (err) {
    alert('Error: ' + err.message);
  }
});

async function refreshDbState() {
  const [sSnap, vSnap, aSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, 'translation_suggestions'),
        where('project_id', '==', projectData.id),
        where('lang_code', '==', targetLang),
        orderBy('created_at', 'desc')
      )
    ),
    getDocs(collection(db, 'suggestion_votes')),
    getDocs(
      query(
        collection(db, 'approved_strings'),
        where('project_id', '==', projectData.id),
        where('lang_code', '==', targetLang)
      )
    )
  ]);

  suggestions = sSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  votes = vSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  approvedMap = {};
  aSnap.docs.forEach((d) => {
    const row = d.data();
    approvedMap[row.string_key] = row;
  });
  renderLeftList();
  renderCenter();
}

window.clearSuggestionTextarea = clearSuggestionTextarea;
window.insertArmedToken = insertArmedToken;
window.handleTokenClick = handleTokenClick;
window.selectString = selectString;
window.toggleVote = toggleVote;
window.deleteOwnSuggestion = deleteOwnSuggestion;
window.setApprovedSuggestion = setApprovedSuggestion;
window.withdrawApproved = withdrawApproved;
window.rejectSuggestion = rejectSuggestion;

(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;
  currentRole = await getMyRole(currentUser);
  accountDisplayName = await getMyIdentityLabel(currentUser);

  document.getElementById('role-pill').textContent = `Logged in as: ${accountDisplayName} (${currentRole})`;
  document.getElementById('imported-account-name').textContent = accountDisplayName;

  const params = new URLSearchParams(window.location.search);
  const projectParam = (params.get('project') || '').trim();
  const targetParam = (params.get('target') || '').trim().toLowerCase();

  const json = await (await fetch('data/strings.json')).json();
  const projects = Array.isArray(json.projects) ? json.projects : [];
  projectData = projects.find((p) => p.id === projectParam);

  if (!projectData) {
    window.location.replace('projects');
    return;
  }

  const supportedLanguages = Array.isArray(projectData.targetLanguages)
    ? projectData.targetLanguages
    : [];
  const matchedLang = supportedLanguages.find(
    (l) => String(l.code || '').toLowerCase() === targetParam
  );

  if (!targetParam || !matchedLang) {
    const msg = 'That language is not supported on this project.';
    sessionStorage.setItem('projects_error_message', msg);
    window.location.replace(`projects?error=${encodeURIComponent(msg)}`);
    return;
  }

  targetLang = matchedLang.code;
  document.getElementById('project-title').textContent = projectData.title;
  document.getElementById('project-subtitle').textContent = `Target language: ${targetLang.toUpperCase()}`;

  flatStrings = projectData.sections.flatMap((sec) =>
    sec.strings.map((str) => ({ section: sec.name, key: str.key, source: str.source }))
  );
  selectedKey = flatStrings[0]?.key || null;
  await refreshDbState();
  if (selectedKey) await selectString(selectedKey);
})();