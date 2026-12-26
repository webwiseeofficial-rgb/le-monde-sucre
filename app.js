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

// FAQ en conversation (sans JavaScript, la liste classique reste affichée)
const faq = $('.faq');
if (faq) {
  const items = [...faq.querySelectorAll('details')].map(d => ({ q: d.querySelector('summary').textContent, a: d.querySelector('p').textContent, link: d.querySelector('a') }));
  faq.querySelector('.faq-in').insertAdjacentHTML('beforeend', `<div class="asks">${items.map((x, i) => `<button type="button" aria-pressed="false" data-q="${i}">${x.q}</button>`).join('')}</div><div class="chat"><div class="chat-top"><img src="logo.jpg" alt=""><div><b>Le Monde Sucré</b><span>0669 20 92 10</span></div></div><div class="chat-log" role="log" aria-live="polite" tabindex="0"></div><a class="chat-send" href="https://wa.me/213669209210">Nous écrire sur WhatsApp</a></div>`);
  faq.classList.add('is-chat');
  const log = faq.querySelector('.chat-log');
  const buttons = [...faq.querySelectorAll('[data-q]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, pending;
  const say = (who, text) => {
    const m = document.createElement('div');
    m.className = 'msg ' + who;
    m.textContent = text;
    log.append(m);
    log.scrollTop = log.scrollHeight;
    return m;
  };
  const reply = x => {
    const m = say('shop', x.a);
    m.append(x.link.cloneNode(true));
    log.scrollTop = log.scrollHeight;
  };
  const flush = () => {
    if (!pending) return;
    clearTimeout(timer);
    log.querySelector('.typing').remove();
    reply(pending);
    pending = null;
  };
  const ask = i => {
    flush();
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    say('me', items[i].q);
    pending = items[i];
    say('shop typing', '').innerHTML = '<i></i><i></i><i></i>';
    log.scrollTop = log.scrollHeight;
    timer = setTimeout(flush, calm ? 0 : 750);
  };
  buttons.forEach((b, i) => b.onclick = () => ask(i));
  say('shop', 'Bonjour ! Que voulez-vous savoir ?');
  say('me', items[0].q);
  reply(items[0]);
  buttons[0].setAttribute('aria-pressed', 'true');
}
