import { requireAuth, getMyRole, getMyIdentityLabel } from './firebase-config.js';

(async () => {
  const user = await requireAuth();
  if (!user) return;
  const role = await getMyRole(user);
  const label = await getMyIdentityLabel(user);
  document.getElementById('user-pill').textContent = `Logged in as: ${label} (${role})`;
  const data = await (await fetch('data/strings.json')).json();
  renderProjects(data.projects || []);
})();

function renderProjects(projects) {
  const container = document.getElementById('projects-container');
  container.innerHTML = '';

  if (!projects.length) {
    container.innerHTML = '<p style="color:var(--text-muted);">No translations or strings available</p>';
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
      <img src="${project.image}" alt="${project.title}" style="width:100%;height:175px;object-fit:cover;border-radius:12px;margin-bottom:1rem;background:var(--surface-2);" />
      <div class="project-meta">
        <span class="brand-pill">${project.year}</span>
        <span class="btn btn-outline btn-sm">${project.version}</span>
        <span class="btn btn-outline btn-sm">${totalStrings} strings</span>
      </div>
      <h2 style="font-size:1.2rem;margin-bottom:0.4rem;">${project.title}</h2>
      <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:1.1rem;flex:1;">${project.description}</p>
      ${availabilityBlock}
    `;
    container.appendChild(card);
  });
}

function openProject(projectId) {
  const select = document.getElementById(`lang-${projectId}`);
  if (!select || !select.value) return;
  window.location.href = `translate?project=${encodeURIComponent(projectId)}&target=${encodeURIComponent(select.value)}`;
}

window.openProject = openProject;