import { getSessionUser, getMyIdentityLabel } from './firebase-config.js';

(async () => {
  const user = await getSessionUser();
  if (user && user.emailVerified) {
    const label = await getMyIdentityLabel(user);
    document.getElementById('nav-actions').innerHTML = `
      <span class="btn btn-outline btn-sm">Logged in as: ${label}</span>
      <a href="projects" class="btn btn-primary btn-sm">Projects</a>
      <a href="profile" class="btn btn-outline btn-sm">My Profile</a>
      <button onclick="logoutUser()" class="btn btn-danger btn-sm">Sign Out</button>
    `;
    document.getElementById('hero-cta').innerHTML = `
      <a href="projects" class="btn btn-primary">Browse Projects</a>
    `;
  }
})();