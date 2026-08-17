const API = 'http://dwellify-backend.onrender.com';

async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Authorization': `Bearer ${token}` };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API}${endpoint}`, { headers, ...options });
  if (res.status === 401) {
    localStorage.clear();
    window.location.href = '../login/login.html';
  }
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed: ${res.status} - ${err}`);
  }
  return await res.json();
}

async function loadGreeting() {
  try {
    const user = await fetchAPI('/api/auth/me');
    document.getElementById('greeting').textContent = `Welcome, ${user.name}!`;
  } catch (e) { }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const section = btn.dataset.section;
    if (section === 'logout') return logout();
    loadSection(section);
  });
});

async function loadSection(section) {
  const content = document.getElementById('content-area');
  content.innerHTML = '<p class="loading">Loading...</p>';

  try {
    switch (section) {
      case 'list': await loadListHousing(); break;
      case 'ratings': await loadRatings(); break;
      case 'payments': await loadPayments(); break;
      case 'profile': await loadProfile(); break;
    }
  } catch (e) {
    content.innerHTML = `<p class="error">Failed: ${e.message}</p>`;
  }
}

// LIST HOUSING + COMMENTS
let editingId = null;

async function loadListHousing() {
  const [apartments, user] = await Promise.all([
    fetchAPI('/api/apartments'),
    fetchAPI('/api/auth/me')
  ]);
  const myListings = apartments.filter(a => a.listedBy._id === user._id);

  const content = document.getElementById('content-area');
  content.innerHTML = `
    <h2>List Housing</h2>
    <form id="listing-form" class="listing-form">
      <input type="text" id="title" placeholder="Title" required />
      <input type="number" id="price" placeholder="Price (₦)" required />
      <input type="text" id="location" placeholder="Location" required />
      <textarea id="description" placeholder="Description"></textarea>
      <input type="file" id="images" multiple accept="image/*" />
      <button type="submit" class="bubble-button orange" id="submit-btn">Add Listing</button>
    </form>
    <div id="my-listings" class="listings-grid"></div>
  `;

  renderMyListings(myListings);

  document.getElementById('listing-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', document.getElementById('title').value);
    formData.append('price', document.getElementById('price').value);
    formData.append('location', document.getElementById('location').value);
    formData.append('description', document.getElementById('description').value);
    const files = document.getElementById('images').files;
    for (let i = 0; i < files.length; i++) formData.append('images', files[i]);

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/apartments/${editingId}` : '/api/apartments';

    try {
      await fetchAPI(url, { method, body: formData });
      editingId = null;
      document.getElementById('submit-btn').textContent = 'Add Listing';
      document.getElementById('listing-form').reset();
      loadListHousing();
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
  };
}

async function renderMyListings(apartments) {
  const currentAgent = await fetchAPI('/api/auth/me');

  const grid = document.getElementById('my-listings');
  grid.innerHTML = '<p class="loading">Loading comments...</p>';

  const listingsWithComments = await Promise.all(
    apartments.map(async (apt) => {
      try {
        const comments = await fetchAPI(`/api/comments/apartment/${apt._id}`);
        return { ...apt, comments };
      } catch (e) {
        return { ...apt, comments: [] };
      }
    })
  );

  grid.innerHTML = '';
  listingsWithComments.forEach(apt => {
    const card = document.createElement('div');
    card.className = 'listing-card full';
    card.innerHTML = `
      <img src="${API}${apt.images?.[0] || '/uploads/placeholder.jpg'}" />
      <h3>${apt.title}</h3>
      <p>${formatPrice(apt.price)} • ${apt.location}</p>
      <p>${apt.description || 'No description'}</p>
      <p>Status: <span class="${apt.sold ? 'sold' : 'available'}">${apt.sold ? 'Sold' : 'Available'}</span></p>

      <div class="comments-section">
        <h4>Comments (${apt.comments.length})</h4>
        <div class="comment-list">
          ${apt.comments.length === 0 ? '<p>No comments yet.</p>' : ''}
          ${apt.comments.map(c => renderCommentTree(c, currentAgent._id)).join('')}
        </div>
      </div>

      <div class="actions">
        <button class="bubble-button dark" onclick="editListing('${apt._id}')">Edit</button>
        <button class="bubble-button dark" onclick="deleteListing('${apt._id}')">Delete</button>
        ${!apt.sold ? `<button class="bubble-button orange" onclick="markSold('${apt._id}')">Mark Sold</button>` : ''}
      </div>
    `;
    grid.appendChild(card);
  });
}

// FIXED: renderCommentTree now works for replies too
function renderCommentTree(c, currentAgentId) {
  const authorName = c.student?.name || c.agent?.name || 'User';
  const authorId = c.student?._id || c.agent?._id;
  const isOwnComment = authorId === currentAgentId;

  return `
    <div class="comment ${c.parent ? 'reply' : ''}">
      <strong>${authorName}</strong>: ${c.text}
      <small>${new Date(c.createdAt).toLocaleString()}</small>
      ${!isOwnComment ? `<button class="reply-btn" onclick="showAgentReply('${c._id}', '${c.apartment}')">Reply</button>` : ''}
      <div class="replies">
        ${c.replies?.map(r => renderCommentTree(r, currentAgentId)).join('') || ''}
      </div>
    </div>
  `;
}

// AGENT REPLY — 100% WORKING
function showAgentReply(parentId, apartmentId) {
  const btn = event.target;
  const parentComment = btn.closest('.comment');
  if (parentComment.querySelector('.reply-box')) return;

  const box = document.createElement('div');
  box.className = 'reply-box';
  box.innerHTML = `
    <textarea class="comment-input" placeholder="Your reply as agent..." rows="2"></textarea>
    <div style="margin-top: 8px;">
      <button class="bubble-button small orange" onclick="postAgentReply('${parentId}', '${apartmentId}', this)">Send Reply</button>
      <button class="bubble-button small dark" onclick="this.parentElement.parentElement.remove()">Cancel</button>
    </div>
  `;
  parentComment.appendChild(box);
  box.querySelector('textarea').focus();
}

async function postAgentReply(parentId, apartmentId, btn) {
  const box = btn.closest('.reply-box');
  const textarea = box.querySelector('.comment-input');
  const text = textarea.value.trim();
  if (!text) return alert('Reply cannot be empty');

  try {
    await fetchAPI('/api/comments', {
      method: 'POST',
      body: JSON.stringify({ apartmentId, text, parentId })
    });
    box.remove();
    loadListHousing(); // This refreshes everything
  } catch (e) {
    console.error('Reply failed:', e);
    alert('Failed to send reply. Try again.');
  }
}

async function editListing(id) {
  const apt = await fetchAPI(`/api/apartments/${id}`);
  document.getElementById('title').value = apt.title;
  document.getElementById('price').value = apt.price;
  document.getElementById('location').value = apt.location;
  document.getElementById('description').value = apt.description || '';
  editingId = id;
  document.getElementById('submit-btn').textContent = 'Update Listing';
  window.scrollTo(0, 0);
}

async function deleteListing(id) {
  if (!confirm('Delete this listing permanently?')) return;
  await fetchAPI(`/api/apartments/${id}`, { method: 'DELETE' });
  loadListHousing();
}

async function markSold(id) {
  if (!confirm('Mark as sold? This cannot be undone.')) return;
  await fetchAPI(`/api/apartments/${id}/sold`, { method: 'PATCH' });
  loadListHousing();
}

// RATINGS
async function loadRatings() {
  const ratings = await fetchAPI('/api/ratings/my');
  const avg = ratings.length ? (ratings.reduce((a,b) => a + b.stars, 0) / ratings.length).toFixed(1) : 0;
  const content = document.getElementById('content-area');
  content.innerHTML = `
    <h2>My Ratings</h2>
    <p><strong>Average Rating: ${avg} / 5</strong></p>
    <div class="ratings-list"></div>
  `;
  const list = content.querySelector('.ratings-list');
  list.innerHTML = ratings.map(r => `
    <div class="rating-item">
      <p><strong>${r.student.name}</strong>: ${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</p>
      <p>${r.comment || 'No comment'}</p>
      <small>${new Date(r.createdAt).toLocaleDateString()}</small>
    </div>
  `).join('') || '<p>No ratings yet. Keep up the good work!</p>';
}

// PAYMENTS
async function loadPayments() {
  const payments = await fetchAPI('/api/escrow');
  const content = document.getElementById('content-area');
  content.innerHTML = `
    <h2>Payment History</h2>
    <button onclick="loadPayments()" class="bubble-button small">Refresh</button>
    <div class="history-list"></div>
  `;
  const list = content.querySelector('.history-list');
  list.innerHTML = payments.map(p => `
    <div class="history-item">
      <p><strong>${p.apartmentTitle}</strong></p>
      <p>₦${Number(p.amount).toLocaleString()} • <strong style="color: ${p.status === 'confirmed' ? '#4CAF50' : '#FF9800'}">${p.status}</strong></p>
      ${p.status === 'pending' ? `<button class="bubble-button orange" onclick="confirmEscrow('${p._id}')">Confirm Payment</button>` : ''}
      <small>${new Date(p.createdAt).toLocaleDateString()}</small>
    </div>
  `).join('') || '<p>No payments yet.</p>';
}

async function confirmEscrow(id) {
  if (!confirm('Confirm this payment? Funds will be released.')) return;
  await fetchAPI(`/api/escrow/confirm/${id}`, { method: 'POST' });
  alert('Payment confirmed!');
  loadPayments();
}

// PROFILE
async function loadProfile() {
  const user = await fetchAPI('/api/auth/me');
  const content = document.getElementById('content-area');
  content.innerHTML = `
    <h2>Profile Settings</h2>
    <form id="profile-form">
      <label>Name</label><input type="text" value="${user.name}" id="name" />
      <label>Email</label><input type="email" value="${user.email}" id="email" />
      <label>Username</label><input type="text" value="${user.username || ''}" id="username" />
      <label>Phone</label><input type="text" value="${user.phone || ''}" id="phone" />
      <button type="submit" class="bubble-button orange">Update Profile</button>
    </form>
  `;

  document.getElementById('profile-form').onsubmit = async (e) => {
    e.preventDefault();
    const updates = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      username: document.getElementById('username').value,
      phone: document.getElementById('phone').value
    };
    await fetchAPI('/api/profile', { method: 'PUT', body: JSON.stringify(updates) });
    alert('Profile updated successfully!');
    loadGreeting();
  };
}

function formatPrice(p) { return `₦${Number(p).toLocaleString()}`; }

function logout() {
  localStorage.clear();
  window.location.href = '../login/login.html';
}

window.onload = () => {
  if (!localStorage.getItem('token')) window.location.href = '../login/login.html';
  loadGreeting();
  loadSection('list');
};