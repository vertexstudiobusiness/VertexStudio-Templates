const templates = [
  {"code": "VS-HT-002", "name": "The Haven", "category": "Hotels", "tags": ["hotel", "boutique", "quiet-luxury", "editorial", "calm"], "slug": "the-haven", "date": "2026-03-26"},
  {"code": "VS-CF-002", "name": "Maison Sucré", "category": "Cafés", "tags": ["bakery", "patisserie", "pastries", "dessert", "elegant", "cafe"], "slug": "maison-sucre", "date": "2025-04-12"},
  {"code": "VS-RS-001", "name": "The Grand Table", "category": "Restaurants", "tags": ["fine-dining", "luxury", "tasting", "reservations", "wine", "evening"], "slug": "the-grand-table", "date": "2025-11-18"},
  {"code": "VS-CL-001", "name": "ÉLAN Studio", "category": "Clothing", "tags": ["fashion", "boutique", "lookbook", "minimal", "editorial", "store"], "slug": "elan-studio", "date": "2025-07-06"},
  {"code": "VS-CF-001", "name": "Brew & Co", "category": "Cafés", "tags": ["cafe", "coffee", "espresso", "menu", "warm", "editorial", "boutique"], "slug": "brew-co", "date": "2025-03-04"},
  {"code": "VS-HT-001", "name": "Aurelia Resorts", "category": "Hotels", "tags": ["hotel", "resort", "spa", "ocean", "booking", "serif"], "slug": "aurelia-resorts", "date": "2026-03-18"},
  {"code": "VS-RS-002", "name": "Café Maison", "category": "Restaurants", "tags": ["bistro", "parisian", "wine", "daily-menu", "terrace", "classic"], "slug": "cafe-maison", "date": "2025-12-09"},
  {"code": "VS-CL-002", "name": "LUNA Collective", "category": "Clothing", "tags": ["streetwear", "drops", "dark", "night", "collections", "youth"], "slug": "luna-collective", "date": "2025-08-14"},
  {"code": "VS-HT-004", "name": "Rajmahal Heritage", "category": "Hotels", "tags": ["hotel", "heritage", "palace", "luxury", "suites", "concierge", "booking"], "slug": "rajmahal-heritage", "date": "2026-02-21"},
  {"code": "VS-CF-004", "name": "Sunday Social", "category": "Cafés", "tags": ["brunch", "cafe", "bright", "events", "community", "seasonal"], "slug": "sunday-social", "date": "2025-06-28"},
  {"code": "VS-CL-004", "name": "OFFGRID", "category": "Clothing", "tags": ["outdoor", "utility", "catalog", "rugged", "denim", "trail"], "slug": "offgrid", "date": "2025-10-30"},
  {"code": "VS-RS-003", "name": "Spice Heritage", "category": "Restaurants", "tags": ["indian", "spices", "heritage", "slow-cooked", "banquet", "family"], "slug": "spice-heritage", "date": "2026-01-15"},
  {"code": "VS-HT-003", "name": "Grand Meridian", "category": "Hotels", "tags": ["hotel", "ballroom", "skyline", "luxury", "meetings", "events"], "slug": "grand-meridian", "date": "2026-04-02"},
  {"code": "VS-CF-003", "name": "The Daily Grind", "category": "Cafés", "tags": ["coffee", "espresso", "urban", "dark", "specials", "fast"], "slug": "the-daily-grind", "date": "2025-05-20"},
  {"code": "VS-CL-003", "name": "FORM & FIT", "category": "Clothing", "tags": ["activewear", "athleisure", "performance", "retail", "energy", "gear"], "slug": "form-fit", "date": "2025-09-22"},
  {"code": "VS-RS-004", "name": "Urban Bites", "category": "Restaurants", "tags": ["restaurant", "street-food", "bold", "single-page", "static", "fast"], "slug": "urban-bites", "date": "2026-03-10"},
];

const root = new URL('../', document.currentScript.src);
const $ = selector => document.querySelector(selector);
const paths = {
  heart:'M20.8 5.7a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  arrow:'M5 19 19 5M6 5h13v13',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  sort:'M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4',
  down:'M6 9l6 6 6-6', close:'M5 5l14 14M5 19 19 5',
  cup:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2',
  dining:'M3 2v6q0 4 4 4t4-4V2M7 2v20M20 22V2q-5 3-5 12h5',
  bed:'M2 5v15m20 0v-8q0-3-3-3h-8v7M2 16h20M9 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  shirt:'M8 3q4 6 8 0l6 3-2 6-3-1v10H7V11l-3 1-2-6z'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const categories = {'All templates':'grid', 'Cafés':'cup', Restaurants:'dining', Hotels:'bed', Clothing:'shirt'};
const filters = $('#filters'), query = $('#query'), order = $('#order'), cards = $('#cards');
const storageKey = 'vertex.favorites';
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(storageKey))); } catch {}
let savedOnly = false, category = 'All templates';
const press = (button, on) => button.setAttribute('aria-pressed', on);
const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

for (const [name, symbol] of Object.entries(categories)) {
  const button = document.createElement('button');
  button.innerHTML = icon(symbol) + name;
  button.onclick = () => { category = name; render(); };
  filters.append(button);
}

function render() {
  press($('#saved'), savedOnly);
  press($('#browse'), !savedOnly);
  for (const button of filters.children) press(button, button.textContent === category);
  $('#total').textContent = favorites.size || '';
  $('#orderLabel').textContent = order.value;
  const words = normalize(query.value.trim()).split(/\s+/);
  const results = templates.filter(t => {
    if (savedOnly && !favorites.has(t.slug)) return false;
    if (category !== 'All templates' && category !== t.category) return false;
    const text = normalize([t.code,t.name,t.category,...t.tags].join(' '));
    return words.every(word => text.includes(word));
  });
  if (order.value === 'Newest') results.sort((a,b) => b.date.localeCompare(a.date));
  if (order.value === 'A–Z') results.sort((a,b) => a.name.localeCompare(b.name,'en'));

  $('#status').textContent = (savedOnly ? 'Saved · ' : '') + results.length + (results.length === 1 ? ' template' : ' templates');
  $('#status').classList.toggle('sr', !savedOnly && !query.value);
  $('#empty').hidden = results.length > 0;
  const noSaves = savedOnly && !favorites.size;
  $('#empty h2').textContent = noSaves ? 'No saved templates yet' : 'No matches found';
  $('#empty p').textContent = noSaves ? 'Tap a heart to keep a template here.' : 'Try another keyword or category.';
  cards.dispatchEvent(new CustomEvent("collectionchange", {detail:results}));
  cards.innerHTML = results.map((t,i) => `
    <article>
      <a href="${root}${t.slug}/" target="_blank" rel="noopener" aria-label="Preview ${t.name} in a new tab">
        <div class="frame" data-category="${t.category}">
          <img loading="${i < 3 ? 'eager' : 'lazy'}" src="${root}gallery/${t.slug}.webp" alt="" width="960" height="675">
          <span>Live preview ${icon('arrow')}</span>
        </div>
        <div class="caption"><h2>${t.name} ${icon('arrow')}</h2><small>${t.category}</small></div>
      </a>
      <button data-slug="${t.slug}" aria-pressed="${favorites.has(t.slug)}" aria-label="Save ${t.name}">${icon('heart')}</button>
    </article>`).join('');
}

cards.onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const slug = button.dataset.slug;
  if (favorites.has(slug)) favorites.delete(slug);
  else favorites.add(slug);
  try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); } catch {}
  if (savedOnly) {
    render();
    (cards.querySelector('button') || $('#empty button')).focus({preventScroll:true});
  } else {
    press(button, favorites.has(slug));
    $('#total').textContent = favorites.size || '';
  }
};
function showCollection(saved, selected = 'All templates') {
  savedOnly = saved;
  category = selected;
  query.value = '';
  $("#templates").focus({preventScroll:true});
  $("#templates").scrollIntoView();
  render();
}
$('#saved').onclick = () => showCollection(!savedOnly);
$('#browse').onclick = $('#empty button').onclick = () => showCollection(false);
query.oninput = order.onchange = render;
query.onkeydown = event => {
  if (event.key === "Enter") {
    $("#templates").focus({preventScroll:true});
    $("#templates").scrollIntoView();
  }
};
document.querySelectorAll('.views button').forEach(button => {
  button.onclick = () => {
    cards.classList.toggle('list', button.dataset.icon === 'list');
    for (const item of button.parentElement.children) press(item, item === button);
  };
});
const dialog = $('dialog');
$('#about').onclick = () => dialog.showModal();
$('dialog button').onclick = () => dialog.close();
document.addEventListener('keydown', e => {
  if (e.key === '/' && !dialog.open && document.activeElement !== query && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    query.focus();
  }
});
render();
