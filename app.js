const $ = s => document.querySelector(s);
const price = p => p.prix ? p.prix + ' DA' : 'Prix sur demande';
let cart = {};
try { cart = JSON.parse(localStorage.getItem('cart')) || {}; } catch {}

function render() {
  const items = PRODUCTS.filter(p => cart[p.id]);
  $('#count').textContent = items.reduce((n, p) => n + cart[p.id], 0);
  $('#lines').innerHTML = items.map(p => `<li><span>${cart[p.id]} × ${p.nom}</span><button data-del="${p.id}">Retirer</button></li>`).join('') || '<li>Votre panier est vide.</li>';
  $('#send').hidden = !items.length;
  $('#send').href = 'https://wa.me/213669209210?text=' + encodeURIComponent('Bonjour, je souhaite commander :\n' + items.map(p => `- ${cart[p.id]} x ${p.nom}`).join('\n'));
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {}
}
const card = p => `<article class="card"><a href="produit.html?id=${p.id}"><img src="${p.image}" alt="${p.nom}"></a><div><h3><a href="produit.html?id=${p.id}">${p.nom}</a></h3><small>${price(p)}</small><button class="btn" data-add="${p.id}">Ajouter</button></div></article>`;

const current = PRODUCTS.find(p => p.id === new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
const box = $('#product');
if (box) {
  document.title = current.nom + ' | Le Monde Sucré';
  box.innerHTML = `<img src="${current.image}" alt="${current.nom}"><div><h1>${current.nom}</h1><p>${current.cat} · ${price(current)}</p><ul class="checks"><li>Commande envoyée par WhatsApp</li><li>Disponibilité confirmée avant toute commande</li></ul><div class="options">${[1, 3, 6].map(q => `<label><input type="radio" name="q" value="${q}"${q === 1 ? ' checked' : ''}> ${q === 1 ? '1 unité' : 'Lot de ' + q}</label>`).join('')}</div><button class="btn" id="addq">Ajouter au panier</button></div>`;
}
document.querySelectorAll('.grid').forEach(g => {
  g.innerHTML = PRODUCTS.filter(p => !box || p !== current).slice(0, +g.dataset.limit || undefined).map(card).join('');
});
const bar = $('#filters');
if (bar) {
  const show = () => {
    const c = decodeURIComponent(location.hash.slice(1)) || 'Tout';
    bar.innerHTML = ['Tout', 'Bonbons', 'Chocolats', 'Biscuits', 'Chips', 'Boissons', 'Fruits secs', 'Café'].map(x => `<a class="btn${x === c ? '' : ' ghost'}" href="#${x}">${x}</a>`).join('');
    $('.grid').innerHTML = PRODUCTS.filter(p => c === 'Tout' || p.cat === c).map(card).join('') || '<p>Bientôt disponible.</p>';
  };
  addEventListener('hashchange', show); show();
}
function add(id, n) { cart[id] = (cart[id] || 0) + n; render(); $('#cart').showModal(); }
document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.add) add(t.dataset.add, 1);
  if (t.id === 'addq') add(current.id, +$('[name=q]:checked').value);
  if (t.dataset.del) { delete cart[t.dataset.del]; render(); }
});
$('#open').onclick = () => $('#cart').showModal();
render();
const mk = $('#mkbox');
if (mk) {
  const chosen = () => [...document.querySelectorAll('.picks :checked')];
  document.querySelector('.picks').onchange = () => {
    const n = chosen().length;
    mk.disabled = !n;
    mk.textContent = n ? `Ajouter le coffret au panier (${n})` : 'Choisissez vos produits';
  };
  mk.onclick = () => chosen().forEach(i => { cart[i.value] = (cart[i.value] || 0) + 1; render(); if (!$('#cart').open) $('#cart').showModal(); });
}

$('#burger').onclick = () => $('#burger').setAttribute('aria-expanded', $('header nav').classList.toggle('show'));
