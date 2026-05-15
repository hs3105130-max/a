// ===== MY FOODIE - Main App JS =====
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavbar();
  initAuth();
  if (document.getElementById('featuredRecipes')) loadFeatured();
  if (document.getElementById('communityRecipes')) loadCommunity();
  if (document.getElementById('uploadForm')) initUpload();
});

// ===== PARTICLES =====
function initParticles() {
  const c = document.getElementById('particles');
  if (!c) return;
  const emojis = ['🍕','🍔','🌮','🍰','🍩','🥐','🍪','🧁','🍣','🥤','🍳','🫕','🥗'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.cssText = `left:${Math.random()*100}%;font-size:${14+Math.random()*18}px;animation-duration:${8+Math.random()*14}s;animation-delay:${Math.random()*8}s;opacity:${0.15+Math.random()*0.2};`;
    c.appendChild(p);
  }
}

// ===== NAVBAR =====
function initNavbar() {
  const nav = document.getElementById('navbar');
  const ham = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');
  const auth = document.getElementById('navAuth');
  if (ham) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      links && links.classList.toggle('mobile-open');
      auth && auth.classList.toggle('mobile-open');
    });
  }
  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
  });
  updateNavAuth();
}

function updateNavAuth() {
  const auth = document.getElementById('navAuth');
  if (!auth) return;
  const user = getUser();
  if (user) {
    auth.innerHTML = `<span style="font-size:0.9rem;font-weight:600;color:var(--primary);">👤 ${user.name}</span>
      <button class="btn-outline" onclick="logout()" style="padding:8px 16px;font-size:0.82rem;">Logout</button>`;
  }
}

// ===== AUTH =====
function initAuth() {}

function getUser() {
  const u = localStorage.getItem('foodie_user');
  return u ? JSON.parse(u) : null;
}

function logout() {
  localStorage.removeItem('foodie_user');
  window.location.href = 'index.html';
}

function togglePass(id, btn) {
  const inp = document.getElementById(id);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.textContent = inp.type === 'password' ? '👁️' : '🙈';
}

function showAlert(msg, type) {
  const el = document.getElementById('authAlert') || document.getElementById('uploadAlert');
  if (!el) return;
  el.className = 'auth-alert ' + type;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;
  const confirm = document.getElementById('regConfirm').value;
  if (pass !== confirm) { showAlert('Passwords do not match!', 'error'); return; }
  const users = JSON.parse(localStorage.getItem('foodie_users') || '[]');
  if (users.find(u => u.email === email)) { showAlert('Email already registered!', 'error'); return; }
  users.push({ name, email, pass });
  localStorage.setItem('foodie_users', JSON.stringify(users));
  showAlert('Registration successful! Redirecting to login...', 'success');
  setTimeout(() => window.location.href = 'login.html', 1500);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;
  const users = JSON.parse(localStorage.getItem('foodie_users') || '[]');
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) { showAlert('Invalid email or password!', 'error'); return; }
  localStorage.setItem('foodie_user', JSON.stringify(user));
  showAlert('Login successful! Redirecting...', 'success');
  setTimeout(() => window.location.href = 'index.html', 1000);
}

// ===== RECIPES =====
function createRecipeCard(r, isCommunity) {
  const card = document.createElement('div');
  card.className = 'recipe-card';
  card.style.animation = 'fadeInUp 0.5s ease forwards';
  card.onclick = () => openRecipeModal(r, isCommunity);
  const imgHtml = r.image
    ? `<img src="${r.image}" alt="${r.name}">`
    : r.emoji || '🍽️';
  card.innerHTML = `
    <div class="recipe-card-img">${imgHtml}</div>
    <div class="recipe-card-body">
      <span class="recipe-card-tag">${r.category}</span>
      <h3>${r.name}</h3>
      <p>${r.desc ? r.desc.substring(0, 80) + '...' : ''}</p>
      <div class="recipe-card-meta">
        <span>⏱️ ${r.time || 'N/A'}</span>
        <span>👥 ${r.servings || 'N/A'}</span>
      </div>
      ${r.author ? `<div class="recipe-author-tag">👨‍🍳 By ${r.author}</div>` : ''}
    </div>`;
  return card;
}

function loadFeatured() {
  const grid = document.getElementById('featuredRecipes');
  if (!grid) return;
  const featured = recipes.slice(0, 6);
  featured.forEach(r => grid.appendChild(createRecipeCard(r)));
}

function loadCommunity() {
  const grid = document.getElementById('communityRecipes');
  if (!grid) return;
  const community = JSON.parse(localStorage.getItem('foodie_community') || '[]');
  if (community.length === 0) return;
  grid.innerHTML = '';
  community.forEach(r => grid.appendChild(createRecipeCard(r, true)));
}

// Recipes page
let currentFilter = 'all';
function loadAllRecipes() {
  const grid = document.getElementById('allRecipesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const community = JSON.parse(localStorage.getItem('foodie_community') || '[]');
  let all = currentFilter === 'community' ? [] : [...recipes];
  let comm = currentFilter === 'community' ? community : (currentFilter === 'all' ? community : community.filter(r => r.category === currentFilter));
  if (currentFilter !== 'all' && currentFilter !== 'community') {
    all = all.filter(r => r.category === currentFilter);
  }
  const search = (document.getElementById('searchInput')?.value || '').toLowerCase();
  if (search) {
    all = all.filter(r => r.name.toLowerCase().includes(search) || r.desc.toLowerCase().includes(search) || r.category.toLowerCase().includes(search));
    comm = comm.filter(r => r.name.toLowerCase().includes(search) || (r.desc && r.desc.toLowerCase().includes(search)));
  }
  const total = all.length + comm.length;
  const countEl = document.getElementById('recipesCount');
  if (countEl) countEl.textContent = `Showing ${total} recipe${total !== 1 ? 's' : ''}`;
  all.forEach(r => grid.appendChild(createRecipeCard(r)));
  comm.forEach(r => grid.appendChild(createRecipeCard(r, true)));
  if (total === 0) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>No recipes found. Try a different search or ask our AI Chef!</p></div>`;
  }
}

function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  loadAllRecipes();
}
function filterRecipes() { loadAllRecipes(); }

// ===== RECIPE MODAL =====
function openRecipeModal(r, isCommunity) {
  const modal = document.getElementById('recipeModal');
  const content = document.getElementById('modalContent');
  if (!modal || !content) return;
  const imgHtml = r.image
    ? `<div class="modal-img"><img src="${r.image}" alt="${r.name}"></div>`
    : `<div class="modal-img">${r.emoji || '🍽️'}</div>`;
  const ingHtml = (r.ingredients || []).map(i => `<div class="modal-ingredient">${i}</div>`).join('');
  const stepsHtml = (r.steps || []).map((s, i) => `<div class="modal-step"><div class="step-num">${i + 1}</div><div class="step-text">${s}</div></div>`).join('');
  content.innerHTML = `
    ${imgHtml}
    <div class="modal-body">
      <span class="modal-tag">${r.category}</span>
      <h2 class="modal-title">${r.name}</h2>
      <div class="modal-meta">
        <span>⏱️ ${r.time || 'N/A'}</span>
        <span>👥 ${r.servings || 'N/A'} servings</span>
      </div>
      <p class="modal-desc">${r.desc || ''}</p>
      ${ingHtml ? `<h3 class="modal-section-title">🥘 Ingredients</h3><div class="modal-ingredients">${ingHtml}</div>` : ''}
      ${stepsHtml ? `<h3 class="modal-section-title">📝 Instructions</h3><div class="modal-steps">${stepsHtml}</div>` : ''}
      ${r.author ? `<div class="modal-author">👨‍🍳 Recipe by ${r.author}</div>` : ''}
    </div>`;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeRecipeModal() {
  const modal = document.getElementById('recipeModal');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}
function closeModal(e) { if (e.target === e.currentTarget) closeRecipeModal(); }

// ===== UPLOAD =====
function initUpload() {
  const user = getUser();
  const form = document.getElementById('uploadForm');
  const prompt = document.getElementById('loginPrompt');
  if (!user) {
    if (form) form.classList.add('hidden');
    if (prompt) prompt.classList.remove('hidden');
  } else {
    const tag = document.getElementById('authorTagText');
    if (tag) tag.textContent = `This recipe will be tagged as: "${user.name}"`;
  }
}

function previewImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (ev) {
    const prev = document.getElementById('imagePreview');
    const ph = document.getElementById('imagePlaceholder');
    if (prev) { prev.src = ev.target.result; prev.style.display = 'block'; }
    if (ph) ph.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function handleUpload(e) {
  e.preventDefault();
  const user = getUser();
  if (!user) { showAlert('Please login first!', 'error'); return; }
  const name = document.getElementById('recipeName').value.trim();
  const cat = document.getElementById('recipeCategory').value;
  const desc = document.getElementById('recipeDesc').value.trim();
  const ing = document.getElementById('ingredients').value.trim().split('\n').filter(l => l.trim());
  const inst = document.getElementById('instructions').value.trim().split('\n').filter(l => l.trim());
  const time = document.getElementById('prepTime')?.value.trim() || '';
  const servings = document.getElementById('servings')?.value.trim() || '';
  const emoji = document.getElementById('recipeEmoji')?.value.trim() || '🍽️';
  const prev = document.getElementById('imagePreview');
  const image = (prev && prev.style.display !== 'none') ? prev.src : '';
  const recipe = { id: Date.now(), name, category: cat, desc, ingredients: ing, steps: inst, time, servings, emoji, image, author: user.name };
  const community = JSON.parse(localStorage.getItem('foodie_community') || '[]');
  community.unshift(recipe);
  localStorage.setItem('foodie_community', JSON.stringify(community));
  showAlert('Recipe shared successfully! 🎉', 'success');
  setTimeout(() => window.location.href = 'recipes.html?cat=community', 1500);
}

// ===== AI CHAT =====
const GROQ_KEY = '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';

function openChat() {
  const chat = document.getElementById('aiChat');
  if (chat) chat.classList.add('open');
}
function closeChat() {
  const chat = document.getElementById('aiChat');
  if (chat) chat.classList.remove('open');
}

function addMessage(text, role) {
  const msgs = document.getElementById('chatMessages');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'ai-message ' + role;
  div.innerHTML = role === 'bot'
    ? `<span class="msg-avatar">🤖</span><div class="msg-bubble">${formatMsg(text)}</div>`
    : `<span class="msg-avatar">😊</span><div class="msg-bubble">${text}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function formatMsg(text) {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
    .replace(/#{1,3}\s(.*)/g, '<strong>$1</strong><br>');
}

function showTyping() {
  const msgs = document.getElementById('chatMessages');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'ai-message bot';
  div.id = 'typingIndicator';
  div.innerHTML = `<span class="msg-avatar">🤖</span><div class="typing-indicator"><span></span><span></span><span></span></div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}
function removeTyping() {
  const t = document.getElementById('typingIndicator');
  if (t) t.remove();
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  addMessage(msg, 'user');
  showTyping();

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a helpful AI Food Chef assistant for the "My Foodie" app. You help users with recipes, cooking tips, ingredient substitutes, nutritional info, and any food-related questions. Be friendly, use food emojis, and provide clear step-by-step recipes when asked. Keep answers concise but helpful. If asked about non-food topics, politely redirect to food topics.' },
          { role: 'user', content: msg }
        ],
        max_tokens: 1024,
        temperature: 0.7
      })
    });
    const data = await res.json();
    removeTyping();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not process that. Please try again!';
    addMessage(reply, 'bot');
  } catch (err) {
    removeTyping();
    addMessage('Sorry, there was an error connecting to the AI. Please check your internet connection and try again! 🔌', 'bot');
  }
}

function subscribeNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  if (input) { alert('Thanks for subscribing! 🎉'); input.value = ''; }
}
