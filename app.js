const $ = s => document.querySelector(s);
let WA = 'https://wa.me/213669209210';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const price = p => p.prix ? p.prix + ' DA' : 'Prix sur demande';
const clamp = n => Math.min(99, Math.max(1, Math.round(n) || 1));
const link = p => 'produit?id=' + encodeURIComponent(p.id);
const waLink = text => WA + '?text=' + encodeURIComponent(text);
const TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';

let PRODUCTS = [];
let CATS = ['Bonbons', 'Chocolats', 'Biscuits', 'Chips', 'Boissons', 'Fruits secs', 'Café'];
let cart = {};
try { cart = JSON.parse(localStorage.getItem('cart')) || {}; } catch {}

const stepper = (n, attr = '') => `<div class="qty" ${attr}><button type="button" data-step="-1" aria-label="Retirer un">−</button><output aria-live="polite">${n}</output><button type="button" data-step="1" aria-label="Ajouter un">+</button></div>`;

const stock = p => p.stock === false ? '<p class="stock out">Rupture de stock</p>' : '<p class="stock">En stock</p>';
const off = p => p.stock === false ? ' disabled' : '';
const gouts = p => p.variantes || [];
const card = p => `<article class="card"><a class="shot" href="${link(p)}"><img src="${esc(p.image)}" alt="${esc(p.nom)}">${p.nouveau ? '<span class="tag">Nouveau</span>' : ''}</a><div class="info"><p class="meta">${esc(p.cat)}</p><h3><a href="${link(p)}">${esc(p.nom)}</a></h3><div class="row-info"><p class="cost">${price(p)}</p>${stock(p)}</div><div class="buy">${gouts(p).length ? `<a class="btn" href="${link(p)}">Choisir un goût</a>` : `${stepper(1)}<button type="button" class="btn" data-add="${esc(p.id)}"${off(p)} aria-label="Ajouter au panier : ${esc(p.nom)}">Ajouter<span class="long">&nbsp;au panier</span></button>`}</div></div></article>`;
const more = `<a class="card more" href="${WA}"><img src="images/cut-bonbons.png" alt=""><h3>Une autre envie ?</h3><p>Dites-nous ce que vous cherchez.</p><span>Écrire sur WhatsApp</span></a>`;

function renderCart() {
  // clé du panier : "id" ou "id|goût"
  const items = Object.keys(cart).filter(k => cart[k] > 0).map(k => {
    const [id, ...rest] = k.split('|'), g = rest.join('|');
    const p = PRODUCTS.find(x => x.id === id);
    const v = p && gouts(p).find(x => x.nom === g);
    if (!p || (gouts(p).length ? !v : g)) return null;
    return { id: k, lien: link(p), prix: p.prix, nom: g ? `${p.nom} (${g})` : p.nom, image: v ? v.image : p.image };
  }).filter(Boolean);
  const count = items.reduce((n, p) => n + cart[p.id], 0);
  $('#count').textContent = count;
  $('#cart-count').textContent = count ? `${count} article${count > 1 ? 's' : ''}` : '';
  $('#lines').innerHTML = items.map(p => `<li><a class="thumb" href="${p.lien}"><img src="${esc(p.image)}" alt=""></a><div><b>${esc(p.nom)}</b><small>${price(p)}</small>${stepper(cart[p.id], `data-line="${esc(p.id)}"`)}</div><button type="button" class="del" data-del="${esc(p.id)}" aria-label="Supprimer ${esc(p.nom)}">${TRASH}</button></li>`).join('')
    || '<li class="empty"><img src="images/cut-bonbons.png" alt=""><p>Votre panier est vide.</p><a class="btn" href="boutique">Voir les produits</a></li>';
  const total = items.reduce((n, p) => n + (p.prix || 0) * cart[p.id], 0);
  const unpriced = items.some(p => !p.prix);
  $('#cart-foot').hidden = !items.length;
  $('#total').textContent = !total ? 'Confirmé sur WhatsApp' : total + ' DA' + (unpriced ? ' + articles sur demande' : '');
  $('#send').href = waLink('Bonjour, je souhaite commander :\n' + items.map(p => `- ${cart[p.id]} x ${p.nom}${p.prix ? ` (${p.prix * cart[p.id]} DA)` : ''}`).join('\n'));
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {}
}

function renderProduct(box) {
  const id = new URLSearchParams(location.search).get('id');
  const p = id ? PRODUCTS.find(x => x.id === id) : PRODUCTS[0];
  if (!p) {
    box.innerHTML = '<div class="missing"><h1>Produit introuvable</h1><a class="btn" href="boutique">Voir les produits</a></div>';
    return;
  }
  document.title = p.nom + ' | Le Monde Sucré';
  box.innerHTML = `<div class="crumbs"><a href="./">Accueil</a><span>/</span><a href="boutique">Produits</a><span>/</span><b>${esc(p.nom)}</b></div>
  <div class="photo"><div><img src="${esc(p.image)}" alt="${esc(p.nom)}"></div></div>
  <div class="detail">
    <a class="cat" href="boutique#${encodeURIComponent(p.cat)}">${esc(p.cat)}</a>
    <h1>${esc(p.nom)}</h1>
    <p class="price">${price(p)}</p>
    ${stock(p)}
    ${p.description ? `<p class="desc">${esc(p.description)}</p>` : ''}
    <div class="buy">${stepper(1)}<button type="button" class="btn" data-add="${esc(p.id)}"${off(p)}>Ajouter au panier</button></div>
    <a class="btn direct" id="direct" href="${waLink(`Bonjour, je souhaite commander :\n- 1 x ${p.nom}`)}" data-name="${esc(p.nom)}">Commander sur WhatsApp</a>
    <ul class="assure"><li><b>Commande par WhatsApp</b>Votre liste part en un message.</li><li><b>Disponibilité confirmée</b>Nous vérifions avant toute commande.</li><li><b>Prix et remise</b>Nous les validons ensemble.</li></ul>
  </div>`;
  if (gouts(p).length) {
    box.querySelector('.buy').insertAdjacentHTML('beforebegin', `<fieldset class="gouts"><legend>Choisissez votre goût</legend>${gouts(p).map((v, i) => `<label><input type="radio" name="gout" value="${i}"><img src="${esc(v.image)}" alt="">${esc(v.nom)}</label>`).join('')}</fieldset>`);
    const choose = i => {
      const v = gouts(p)[i], nom = `${p.nom} (${v.nom})`, n = box.querySelector('.buy output').textContent;
      box.querySelector('.photo img').src = v.image;
      box.querySelector('[data-add]').dataset.add = p.id + '|' + v.nom;
      $('#direct').dataset.name = nom;
      $('#direct').href = waLink(`Bonjour, je souhaite commander :\n- ${n} x ${nom}`);
    };
    box.querySelector('.gouts').onchange = e => choose(+e.target.value);
    box.querySelector('[name=gout]').checked = true;
    choose(0);
  }
  return p;
}

function start() {
  const box = $('#product');
  const current = box && renderProduct(box);

  document.querySelectorAll('.grid[data-limit]').forEach(g => {
    g.innerHTML = PRODUCTS.filter(p => p !== current && (g.dataset.limit !== '8' || p.accueil !== false)).slice(0, g.dataset.limit === '8' ? undefined : +g.dataset.limit).map(card).join('') + (g.dataset.limit === '8' ? more : '');
  });

  const bar = $('#filters');
  if (bar) {
    const show = () => {
      const c = decodeURIComponent(location.hash.slice(1)) || 'Tout';
      const cats = [...new Set(['Tout', ...CATS, ...PRODUCTS.map(p => p.cat)])];
      bar.innerHTML = cats.map(x => `<a href="#${encodeURIComponent(x)}"${x === c ? ' aria-current="true"' : ''}>${esc(x)}</a>`).join('');
      // sur téléphone, la catégorie choisie reste visible
      const on = bar.querySelector('[aria-current]');
      if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
      $('.grid').innerHTML = PRODUCTS.filter(p => c === 'Tout' || p.cat === c).map(card).join('') || '<p>Bientôt disponible.</p>';
    };
    addEventListener('hashchange', show);
    show();
  }
  renderCart();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-step],[data-add],[data-del]');
  if (!t) return;
  if (t.dataset.step) {
    const q = t.closest('.qty');
    const n = clamp(+q.querySelector('output').textContent + +t.dataset.step);
    const id = q.dataset.line;
    if (id) {
      cart[id] = n;
      renderCart();
      // le bouton a été redessiné : on lui rend le focus clavier
      document.querySelector(`[data-line="${CSS.escape(id)}"] [data-step="${t.dataset.step}"]`).focus();
    } else {
      q.querySelector('output').textContent = n;
      const d = $('#direct');
      if (d && q.closest('#product')) d.href = waLink(`Bonjour, je souhaite commander :\n- ${n} x ${d.dataset.name}`);
    }
  }
  if (t.dataset.add) {
    const out = t.parentElement.querySelector('output');
    cart[t.dataset.add] = Math.min(99, (cart[t.dataset.add] || 0) + +out.textContent);
    renderCart();
    $('#cart').showModal();
    track('panier', t.dataset.add.split('|')[0]);
  }
  if (t.dataset.del) { delete cart[t.dataset.del]; renderCart(); }
});

$('#open').onclick = () => $('#cart').showModal();
$('#cart').addEventListener('click', e => { if (e.target === $('#cart')) $('#cart').close(); });
$('#burger').onclick = () => $('#burger').setAttribute('aria-expanded', $('header nav').classList.toggle('show'));

document.addEventListener('click', e => { if (e.target.closest('a[href*="wa.me/"]')) track('whatsapp'); });

const contacts = SB_URL ? sbGet('contacts?id=eq.1').then(r => r[0]).catch(() => null) : null;
const cats = SB_URL ? sbGet('categories?select=nom,image,accueil&order=id').catch(() => null) : null;
Promise.all([loadProducts(), contacts, cats]).then(([list, c, k]) => {
  if (k) {
    CATS = k.map(x => x.nom);
    const home = $('.cats');
    if (home) home.innerHTML = k.filter(x => x.accueil).map(x => `<a href="boutique#${encodeURIComponent(x.nom)}"><i><img src="${esc(x.image || 'logo.jpg')}" alt=""></i><span>${esc(x.nom)}</span></a>`).join('');
  }
  PRODUCTS = list;
  if (c) WA = 'https://wa.me/' + c.whatsapp;
  start();
  if (c) applyContacts(c);
  track('visite');
  const box = $('#product');
  const id = new URLSearchParams(location.search).get('id');
  if (box && id) track('produit', id);
});
