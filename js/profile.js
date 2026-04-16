/* ===== profile.js ===== */
'use strict';

const PROFILE_KEY = 'photogrid_profile';

function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; }
  catch { return {}; }
}
function saveProfile(p) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

function renderProfile() {
  const p = loadProfile();
  if (p.name) {
    document.getElementById('profileName').textContent = p.name;
    document.getElementById('editName').value = p.name;
    // Sync nav
    const userInput = document.getElementById('userName');
    if (userInput && !userInput.value) userInput.value = p.name;
  }
  if (p.bio) {
    document.getElementById('profileBio').textContent = p.bio;
    document.getElementById('editBio').value = p.bio;
  }
  const av = document.getElementById('profileAvatar');
  const name = p.name || 'You';
  av.textContent = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  av.style.background = colorFromName(name);
}

function renderMyPosts() {
  const p = loadProfile();
  const name = p.name || '';
  const posts = loadPosts();
  const mine = name
    ? posts.filter(post => post.user.toLowerCase() === name.toLowerCase())
    : [];

  const grid = document.getElementById('myGrid');
  const empty = document.getElementById('myEmptyState');

  grid.innerHTML = '';
  if (mine.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    let totalLikes = 0;
    [...mine].reverse().forEach(post => {
      totalLikes += post.likes || 0;
      const card = createCard(post);
      grid.appendChild(card);
    });
    document.getElementById('statPosts').textContent = mine.length;
    document.getElementById('statLikes').textContent = totalLikes;
  }
}

// Edit profile modal
document.getElementById('editProfileBtn')?.addEventListener('click', () => {
  document.getElementById('editModal').classList.add('open');
  document.body.style.overflow = 'hidden';
});
document.getElementById('closeEditModal')?.addEventListener('click', () => {
  document.getElementById('editModal').classList.remove('open');
  document.body.style.overflow = '';
});
document.getElementById('editModal')?.addEventListener('click', e => {
  if (e.target === e.currentTarget) {
    document.getElementById('editModal').classList.remove('open');
    document.body.style.overflow = '';
  }
});
document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
  const name = document.getElementById('editName').value.trim();
  const bio  = document.getElementById('editBio').value.trim();
  if (!name) { showToast('Please enter a name.'); return; }
  saveProfile({ name, bio });
  document.getElementById('editModal').classList.remove('open');
  document.body.style.overflow = '';
  renderProfile();
  renderMyPosts();
  showToast('Profile updated!');
});

// Init profile page
renderProfile();
renderMyPosts();
