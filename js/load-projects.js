import { requireAuth, getMyRole, getMyIdentityLabel } from './firebase-config.js';

let allProjects = [];

(async () => {
  const user = await requireAuth();
  if (!user) return;
  const role = await getMyRole(user);
  const label = await getMyIdentityLabel(user);
  document.getElementById('user-pill').textContent = `Logged in as: ${label} (${role})`;

  showErrorBanner();

  const data = await (await fetch('data/strings.json')).json();
  allProjects = Array.isArray(data.projects) ? data.projects : [];

  setupSearch();
  renderProjects(allProjects);
})();

function showErrorBanner() {
  const params = new URLSearchParams(window.location.search);
  const queryError = params.get('error');
  const storedError = sessionStorage.getItem('projects_error_message');
  const message =
    storedError ||
    (queryError === 'unsupported_language'
      ? 'That language is not supported on this project.'
      : queryError);

  if (!message) return;
  sessionStorage.removeItem('projects_error_message');

  const main = document.querySelector('main.container');
  const pageHead = main?.querySelector('.page-head');
  if (!main || !pageHead) return;

  const alertEl = document.createElement('div');
  alertEl.className = 'alert alert-error';
  alertEl.style.display = 'block';
  alertEl.setAttribute('role', 'alert');
  alertEl.textContent = message;

  pageHead.insertAdjacentElement('afterend', alertEl);

  if (params.has('error')) {
    params.delete('error');
    const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', cleanUrl);
  }
}

function setupSearch() {
  const input = document.getElementById('project-search');
  const clearBtn = document.getElementById('clear-search-btn');
  if (!input) return;

  const applyFilter = () => {
    const query = input.value.trim().toLowerCase();
    if (clearBtn) {
      clearBtn.style.display = query ? 'inline-flex' : 'none';
    }

    if (!query) {
      renderProjects(allProjects);
      return;
    }

    const filtered = allProjects.filter((project) =>
      String(project.title || '').toLowerCase().includes(query)
    );
    renderProjects(filtered, query);
  };

  input.addEventListener('input', applyFilter);
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    applyFilter();
    input.focus();
  });
}

function renderProjects(projects, query = '') {
  const container = document.getElementById('projects-container');
  container.innerHTML = '';

  if (!projects.length) {
    const message = query
      ? `No projects found matching "${escapeHtml(query)}".`
      : 'No translations or strings available';
    container.innerHTML = `<p style="color:var(--text-muted);">${message}</p>`;
    return;
  }

  projects.forEach((project) => {
    const languages = Array.isArray(project.targetLanguages) ? project.targetLanguages : [];
    const sections = Array.isArray(project.sections) ? project.sections : [];
    const totalStrings = sections.reduce(
      (acc, s) => acc + (Array.isArray(s.strings) ? s.strings.length : 0),
      0
    );
    const hasAvailability = languages.length > 0 && totalStrings > 0;

    const langOptions = languages
      .map((l) => `<option value="${l.code}">${l.name} (${l.code})</option>`)
      .join('');

    const card = document.createElement('article');
    card.className = 'tub-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.minWidth = '0';

    const availabilityBlock = hasAvailability
      ? `
          <div class="form-group">
            <label for="lang-${project.id}">Target language</label>
            <select id="lang-${project.id}" class="form-control">${langOptions}</select>
          </div>
          <button class="btn btn-primary" style="width:100%;" onclick="openProject('${project.id}')">Open Editor</button>
        `
      : `
          <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:0.9rem;">No translations or strings available for this map.</p>
          <button class="btn btn-outline" style="width:100%;opacity:0.6;cursor:not-allowed;" disabled>Open Editor</button>
        `;

    card.innerHTML = `
      <img src="${project.image}" alt="${escapeHtml(project.title)}" style="width:100%;height:175px;object-fit:cover;border-radius:12px;margin-bottom:1rem;background:var(--surface-2);" />
      <div class="project-meta">
        <span class="brand-pill">${project.year}</span>
        <span class="btn btn-outline btn-sm">${project.version}</span>
        <span class="btn btn-outline btn-sm">${totalStrings} strings</span>
      </div>
      <h2 style="font-size:1.2rem;margin-bottom:0.4rem;">${escapeHtml(project.title)}</h2>
      <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:1.1rem;flex:1;">${escapeHtml(project.description || '')}</p>
      ${availabilityBlock}
    `;
    container.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openProject(projectId) {
  const select = document.getElementById(`lang-${projectId}`);
  if (!select || !select.value) return;
  window.location.href = `translate?project=${encodeURIComponent(projectId)}&target=${encodeURIComponent(select.value)}`;
}

window.openProject = openProject;