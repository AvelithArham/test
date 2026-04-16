/* ===== PhotoGrid — app.js ===== */
'use strict';

// ── Storage ──────────────────────────────────────────────
const STORAGE_KEY = 'photogrid_posts';

function loadPosts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

// ── Seed data (shown on first load) ──────────────────────
const SEED_POSTS = [
  {
    id: 'seed1', user: 'Mia Chen', category: 'nature',
    caption: 'Golden hour never gets old 🌅',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    src: 'https://picsum.photos/seed/nature1/600/800',
    likes: 42, likedBy: []
  },
  {
    id: 'seed2', user: 'Ravi Patel', category: 'urban',
    caption: 'The city never sleeps.',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    src: 'https://picsum.photos/seed/urban2/600/700',
    likes: 28, likedBy: []
  },
  {
    id: 'seed3', user: 'Ellie Moore', category: 'cars',
    caption: 'Candid moments are the best moments.',
    date: new Date(Date.now() - 86400000 * 4).toISOString(),
    src: 'https://picsum.photos/seed/portrait3/600/900',
    likes: 67, likedBy: []
  },
  {
    id: 'seed4', user: 'João Lima', category: 'travel',
    caption: 'Lost in Lisbon. Found myself.',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    src: 'https://picsum.photos/seed/travel4/600/600',
    likes: 55, likedBy: []
  },
  {
    id: 'seed5', user: 'Sara Kim', category: 'nature',
    caption: 'Morning mist on the mountain.',
    date: new Date(Date.now() - 86400000 * 6).toISOString(),
    src: 'https://picsum.photos/seed/nature5/600/750',
    likes: 33, likedBy: []
  },
  {
    id: 'seed6', user: 'Alex Torres', category: 'urban',
    caption: 'Geometry in concrete.',
    date: new Date(Date.now() - 86400000 * 7).toISOString(),
    src: 'https://picsum.photos/seed/urban6/600/850',
    likes: 19, likedBy: []
  }
];

function initPosts() {
  if (loadPosts().length === 0) {
    savePosts(SEED_POSTS);
  }
}

// ── Helpers ───────────────────────────────────────────────
function getInitials(name) {
  return (name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function colorFromName(name) {
  const colors = ['#c45c3e','#4e7fb5','#6b9e6b','#9b6b9b','#c8963e','#5b8ea6'];
  let h = 0;
  for (let i = 0; i < (name || '').length; i++) h += name.charCodeAt(i);
  return colors[h % colors.length];
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Render card ───────────────────────────────────────────
function createCard(post) {
  const card = document.createElement('div');
  card.className = 'photo-card';
  card.dataset.id = post.id;
  card.dataset.category = post.category || 'all';

  const initials = getInitials(post.user);
  const color = colorFromName(post.user);
  const liked = (post.likedBy || []).includes(getSessionId());

  card.innerHTML = `
    <img src="${post.src}" alt="${post.caption || ''}" loading="lazy" />
    <div class="card-body">
      <div class="card-meta">
        <div class="avatar" style="background:${color}">${initials}</div>
        <span class="card-user">${escapeHtml(post.user || 'Anonymous')}</span>
        <span class="card-date">${formatDate(post.date)}</span>
      </div>
      ${post.caption ? `<p class="card-caption">${escapeHtml(post.caption)}</p>` : ''}
      <div class="card-footer">
        <span class="card-tag">${post.category === 'all' ? 'General' : post.category}</span>
        <button class="card-likes ${liked ? 'liked' : ''}" data-id="${post.id}">
          ♥ <span>${post.likes || 0}</span>
        </button>
      </div>
    </div>
  `;

  // Like button
  card.querySelector('.card-likes').addEventListener('click', e => {
    e.stopPropagation();
    toggleLike(post.id, card);
  });

  // Open lightbox
  card.querySelector('img').addEventListener('click', () => openLightbox(post.id));
  card.querySelector('.card-caption')?.addEventListener('click', () => openLightbox(post.id));

  return card;
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Session ID (for likes, not auth) ─────────────────────
function getSessionId() {
  let sid = sessionStorage.getItem('pg_session');
  if (!sid) { sid = uid(); sessionStorage.setItem('pg_session', sid); }
  return sid;
}

// ── Like toggle ───────────────────────────────────────────
function toggleLike(postId, card) {
  const posts = loadPosts();
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  const sid = getSessionId();
  post.likedBy = post.likedBy || [];
  const idx = post.likedBy.indexOf(sid);

  if (idx === -1) {
    post.likedBy.push(sid);
    post.likes = (post.likes || 0) + 1;
  } else {
    post.likedBy.splice(idx, 1);
    post.likes = Math.max(0, (post.likes || 1) - 1);
  }
  savePosts(posts);

  // Update card UI
  const btn = card ? card.querySelector('.card-likes') : null;
  if (btn) {
    btn.querySelector('span').textContent = post.likes;
    btn.classList.toggle('liked', idx === -1);
  }
  // Update lightbox if open
  if (document.getElementById('lightbox').classList.contains('open') &&
      document.getElementById('lightboxImg').dataset.id === postId) {
    document.getElementById('likeCount').textContent = post.likes;
    document.getElementById('lightboxLike').classList.toggle('liked', idx === -1);
  }
}

// ── Render grid ───────────────────────────────────────────
let currentFilter = 'all';

function renderGrid(filter) {
  filter = filter || currentFilter;
  currentFilter = filter;

  const grid = document.getElementById('photoGrid');
  const empty = document.getElementById('emptyState');
  if (!grid) return;

  const posts = loadPosts();
  const filtered = filter === 'all' ? posts : posts.filter(p => p.category === filter);

  grid.innerHTML = '';

  if (filtered.length === 0) {
    if (empty) empty.style.display = 'block';
  } else {
    if (empty) empty.style.display = 'none';
    // Show newest first
    [...filtered].reverse().forEach(post => {
      grid.appendChild(createCard(post));
    });
  }
}

// ── Filter buttons ────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderGrid(btn.dataset.filter);
  });
});

// ── Upload modal ──────────────────────────────────────────
let selectedFiles = [];

function openModal() {
  document.getElementById('uploadModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('uploadModal').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('openUploadModal')?.addEventListener('click', openModal);
document.getElementById('openUploadModalHero')?.addEventListener('click', openModal);
document.getElementById('closeModal')?.addEventListener('click', closeModal);
document.getElementById('uploadModal')?.addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

// Browse
document.getElementById('browseBtn')?.addEventListener('click', () => {
  document.getElementById('fileInput').click();
});
document.getElementById('dropZone')?.addEventListener('click', e => {
  if (e.target.closest('.btn-browse')) return;
  document.getElementById('fileInput').click();
});

// File input
document.getElementById('fileInput')?.addEventListener('change', e => {
  handleFiles(Array.from(e.target.files));
});

// Drag & drop
const dropZone = document.getElementById('dropZone');
if (dropZone) {
  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    handleFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')));
  });
}

function handleFiles(files) {
  files.forEach(file => {
    if (file.size > 10 * 1024 * 1024) { showToast('File too large (max 10MB)'); return; }
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => {
      selectedFiles.push({ file, src: ev.target.result });
      renderPreviews();
    };
    reader.readAsDataURL(file);
  });
}

function renderPreviews() {
  const container = document.getElementById('previewContainer');
  if (!container) return;
  container.innerHTML = '';
  selectedFiles.forEach((item, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'preview-thumb';
    thumb.innerHTML = `<img src="${item.src}" alt=""/><button class="remove-thumb" data-i="${i}">&times;</button>`;
    thumb.querySelector('.remove-thumb').addEventListener('click', () => {
      selectedFiles.splice(i, 1);
      renderPreviews();
    });
    container.appendChild(thumb);
  });
}

// Post
document.getElementById('postBtn')?.addEventListener('click', submitPost);

function submitPost() {
  const userName = document.getElementById('userName')?.value.trim() || 'Anonymous';
  const caption  = document.getElementById('caption')?.value.trim() || '';
  const category = document.getElementById('category')?.value || 'all';

  if (selectedFiles.length === 0) { showToast('Please select at least one photo!'); return; }

  const btn = document.getElementById('postBtn');
  btn.disabled = true;
  btn.textContent = 'Posting…';

  const posts = loadPosts();

  selectedFiles.forEach(item => {
    posts.push({
      id: uid(),
      user: userName,
      caption,
      category,
      date: new Date().toISOString(),
      src: item.src,
      likes: 0,
      likedBy: []
    });
  });

  savePosts(posts);

  // Reset
  selectedFiles = [];
  document.getElementById('previewContainer').innerHTML = '';
  document.getElementById('caption').value = '';
  document.getElementById('fileInput').value = '';

  btn.disabled = false;
  btn.textContent = 'Post Photo';

  closeModal();
  renderGrid();
  showToast('✓ Your photo was posted!');
}

// ── Lightbox ──────────────────────────────────────────────
let lightboxIndex = 0;
let lightboxPosts = [];

function openLightbox(postId) {
  const posts = loadPosts();
  const filter = currentFilter;
  lightboxPosts = filter === 'all' ? [...posts].reverse() : [...posts.filter(p => p.category === filter)].reverse();
  lightboxIndex = lightboxPosts.findIndex(p => p.id === postId);
  if (lightboxIndex === -1) return;
  renderLightbox();
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function renderLightbox() {
  const post = lightboxPosts[lightboxIndex];
  if (!post) return;

  const img = document.getElementById('lightboxImg');
  img.src = post.src;
  img.dataset.id = post.id;

  const color = colorFromName(post.user);
  const av = document.getElementById('lightboxAvatar');
  av.textContent = getInitials(post.user);
  av.style.background = color;

  document.getElementById('lightboxUser').textContent = post.user || 'Anonymous';
  document.getElementById('lightboxDate').textContent = formatDate(post.date);
  document.getElementById('lightboxCaption').textContent = post.caption || '';
  document.getElementById('lightboxTag').textContent = post.category === 'all' ? 'General' : post.category;

  const sid = getSessionId();
  const liked = (post.likedBy || []).includes(sid);
  document.getElementById('likeCount').textContent = post.likes || 0;
  document.getElementById('lightboxLike').className = 'like-btn' + (liked ? ' liked' : '');

  // nav visibility
  document.getElementById('lightboxPrev').style.display = lightboxIndex > 0 ? '' : 'none';
  document.getElementById('lightboxNext').style.display = lightboxIndex < lightboxPosts.length - 1 ? '' : 'none';
}

document.getElementById('lightboxClose')?.addEventListener('click', () => {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
});
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target === e.currentTarget) {
    document.getElementById('lightbox').classList.remove('open');
    document.body.style.overflow = '';
  }
});
document.getElementById('lightboxPrev')?.addEventListener('click', () => {
  if (lightboxIndex > 0) { lightboxIndex--; renderLightbox(); }
});
document.getElementById('lightboxNext')?.addEventListener('click', () => {
  if (lightboxIndex < lightboxPosts.length - 1) { lightboxIndex++; renderLightbox(); }
});
document.getElementById('lightboxLike')?.addEventListener('click', () => {
  const postId = document.getElementById('lightboxImg').dataset.id;
  const card = document.querySelector(`.photo-card[data-id="${postId}"]`);
  toggleLike(postId, card);
});

// Keyboard nav
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') lb.classList.remove('open'), document.body.style.overflow = '';
  if (e.key === 'ArrowLeft' && lightboxIndex > 0) { lightboxIndex--; renderLightbox(); }
  if (e.key === 'ArrowRight' && lightboxIndex < lightboxPosts.length - 1) { lightboxIndex++; renderLightbox(); }
});

// ── Hamburger ─────────────────────────────────────────────
document.getElementById('hamburger')?.addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});

// ── Init ──────────────────────────────────────────────────
initPosts();
renderGrid('all');
