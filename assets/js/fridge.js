// ===== MY FRIDGE - Ingredient-based recipe finder =====
let fridgeIngredients = [];

function addIngredient() {
  const input = document.getElementById('ingredientInput');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  const clean = val.replace(/[^a-zA-Z0-9\s]/g, '').toLowerCase();
  if (fridgeIngredients.includes(clean)) {
    input.value = '';
    return;
  }
  fridgeIngredients.push(clean);
  input.value = '';
  renderTags();
}

function quickAdd(btn) {
  const text = btn.textContent.replace(/[^\w\s]/g, '').trim().toLowerCase();
  if (fridgeIngredients.includes(text)) return;
  fridgeIngredients.push(text);
  btn.classList.add('added');
  btn.disabled = true;
  renderTags();
}

function removeIngredient(name) {
  fridgeIngredients = fridgeIngredients.filter(i => i !== name);
  // re-enable quick chip
  document.querySelectorAll('.quick-chip').forEach(c => {
    const t = c.textContent.replace(/[^\w\s]/g, '').trim().toLowerCase();
    if (t === name) { c.classList.remove('added'); c.disabled = false; }
  });
  renderTags();
}

function clearAll() {
  fridgeIngredients = [];
  document.querySelectorAll('.quick-chip').forEach(c => { c.classList.remove('added'); c.disabled = false; });
  renderTags();
}

function renderTags() {
  const area = document.getElementById('selectedArea');
  const tags = document.getElementById('ingredientTags');
  const action = document.getElementById('fridgeAction');
  const count = document.getElementById('ingCount');
  if (!tags) return;

  if (fridgeIngredients.length === 0) {
    area.style.display = 'none';
    action.style.display = 'none';
    return;
  }

  area.style.display = 'block';
  action.style.display = 'block';
  count.textContent = `(${fridgeIngredients.length})`;

  tags.innerHTML = fridgeIngredients.map(ing =>
    `<span class="ing-tag" style="animation:bounceIn 0.3s ease;">
      ${ing} <button onclick="removeIngredient('${ing}')">✕</button>
    </span>`
  ).join('');
}

async function findRecipes() {
  if (fridgeIngredients.length === 0) return;
  const btn = document.getElementById('findBtn');
  const results = document.getElementById('fridgeResults');
  const loading = document.getElementById('resultsLoading');
  const content = document.getElementById('resultsContent');

  // Show results area
  results.style.display = 'block';
  loading.style.display = 'flex';
  content.innerHTML = '';
  btn.disabled = true;
  btn.innerHTML = '⏳ Finding recipes...';

  // Scroll to results
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const ingredientList = fridgeIngredients.join(', ');
  const prompt = `I have these ingredients in my fridge: ${ingredientList}

Please suggest 4-5 different dishes I can make using these ingredients. For EACH dish, provide:
1. Dish name with a food emoji
2. Brief description (1 line)
3. Which of my ingredients it uses
4. Any extra ingredients needed (that I might have in my kitchen like salt, oil, basic spices)
5. Complete step-by-step recipe instructions

Format each recipe clearly with headers. Be creative and include a mix of simple and elaborate dishes. Include Pakistani/Desi recipes if the ingredients fit.`;

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an expert chef AI for the "My Foodie" app. When given a list of ingredients, you suggest creative, delicious recipes that can be made primarily with those ingredients. Format your response with clear recipe sections using markdown. Use food emojis. Be detailed in your step-by-step instructions. Include cooking times and serving sizes. Make recipes practical and delicious.'
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 3000,
        temperature: 0.8
      })
    });

    const data = await res.json();
    loading.style.display = 'none';
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-sparkle">✨</span> Find Recipes from My Ingredients';

    const reply = data.choices?.[0]?.message?.content || 'Sorry, could not generate recipes. Please try again!';
    content.innerHTML = `
      <div class="results-ingredients-used">
        <span class="results-badge">🧊 Your ingredients:</span>
        ${fridgeIngredients.map(i => `<span class="results-ing">${i}</span>`).join('')}
      </div>
      <div class="ai-recipe-output">${formatFridgeResponse(reply)}</div>
      <div class="results-footer">
        <p>💡 Want more options? Add more ingredients or ask our AI Chef for variations!</p>
        <button class="btn-primary" onclick="openChat()">🤖 Ask AI Chef</button>
      </div>`;

  } catch (err) {
    loading.style.display = 'none';
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-sparkle">✨</span> Find Recipes from My Ingredients';
    content.innerHTML = `
      <div class="fridge-error">
        <div class="error-icon">😕</div>
        <h3>Oops! Something went wrong</h3>
        <p>Could not connect to AI. Please check your internet connection and try again.</p>
        <button class="btn-primary" onclick="findRecipes()">Try Again</button>
      </div>`;
  }
}

function formatFridgeResponse(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/### (.*)/g, '<h3 class="fr-h3">$1</h3>')
    .replace(/## (.*)/g, '<h2 class="fr-h2">$1</h2>')
    .replace(/# (.*)/g, '<h1 class="fr-h1">$1</h1>')
    .replace(/^\- (.*)/gm, '<li>$1</li>')
    .replace(/^\d+\.\s(.*)/gm, '<li class="numbered">$1</li>')
    .replace(/(<li.*<\/li>\n?)+/g, '<ul class="fr-list">$&</ul>')
    .replace(/\n{2,}/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

function resetFridge() {
  const results = document.getElementById('fridgeResults');
  if (results) results.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
