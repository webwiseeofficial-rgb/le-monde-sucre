const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tilt(el) {
  if (calm) return;
  el.onpointermove = e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg');
    el.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 16 + 'deg');
  };
  el.onpointerleave = () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
}
document.querySelectorAll('.tilt').forEach(tilt);
if (!calm) addEventListener('pointermove', e => document.querySelectorAll('.candy').forEach((c, i) => {
  c.style.setProperty('--mx', (e.clientX / innerWidth - .5) * (i + 1) * 12 + 'px');
  c.style.setProperty('--my', (e.clientY / innerHeight - .5) * (i + 1) * 12 + 'px');
}));

const grid = document.getElementById('grid');
if (grid) {
  const icons = { Bonbons: '🍬', Chocolats: '🍫', Biscuits: '🍪', Chips: '🥨', Boissons: '🥤', Coffrets: '🎁' };
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
  const bar = document.getElementById('filters');
  function show(cat) {
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
    let list = PRODUCTS.filter(p => cat === 'Tout' || p.categorie === cat);
    if (!list.length) list = (cat === 'Tout' ? Object.keys(icons) : [cat]).map(c => ({ nom: c, categorie: c }));
    grid.replaceChildren(...list.map(p => {
      const card = el('article', '', 'card tilt'), pic = el('div', p.image ? '' : icons[p.categorie], 'pic');
      if (p.image) pic.append(Object.assign(el('img'), { src: p.image, alt: p.nom }));
      const link = el('a', 'Demander sur WhatsApp', 'btn');
      link.href = 'https://wa.me/213669209210?text=' + encodeURIComponent('Bonjour, je suis intéressé(e) par : ' + p.nom);
      card.append(pic, el('h3', p.nom), el('p', p.prix ? p.prix + ' DA' : 'Produits bientôt en ligne'), link);
      tilt(card);
      return card;
    }));
  }
  ['Tout', ...Object.keys(icons)].forEach(c => { const b = el('button', c); b.onclick = () => show(c); bar.append(b); });
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); show(icons[h] ? h : 'Tout'); };
  addEventListener('hashchange', fromHash);
  fromHash();
}
