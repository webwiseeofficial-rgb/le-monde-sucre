const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let timer;
const say = t => {
  const d = $('#dlg');
  (d.open ? d : document.body).append($('#msg')); // sinon le message est caché derrière la fenêtre
  $('#msg').textContent = t; clearTimeout(timer); timer = setTimeout(() => $('#msg').textContent = '', 15000);
};
const ok = ({ data, error }) => { if (error) { say('Erreur : ' + error.message); throw error; } return data; };
let db, products = [], editing = null;

async function loadStats() {
  const s = ok(await db.rpc('stats', { jours: +$('#days').value }));
  $('#totals').innerHTML = [['visite', 'Pages vues'], ['produit', 'Fiches produit'], ['panier', 'Ajouts au panier'], ['whatsapp', 'Clics WhatsApp']]
    .map(([k, l]) => `<div>${l}<b>${s.totaux[k] || 0}</b></div>`).join('');
  const max = Math.max(1, ...s.jours.map(d => d.n));
  $('#bars').innerHTML = s.jours.map(d => `<i style="height:${d.n / max * 100}%" title="${d.jour} : ${d.n}"></i>`).join('') || 'Aucune visite pour le moment.';
  $('#top').innerHTML = '<tr><th>Produit</th><th>Vues</th><th>Paniers</th></tr>' + s.top.map(p => `<tr><td>${esc(p.nom)}</td><td>${p.vues}</td><td>${p.paniers}</td></tr>`).join('');
}
async function loadList() {
  products = ok(await db.from('products').select('*').order('created_at').order('id'));
  $('#list').innerHTML = '<tr><th></th><th>Nom</th><th>Prix</th><th>Accueil</th><th></th></tr>' + products.map(p =>
    `<tr data-id="${esc(p.id)}"><td><img src="${esc(p.image)}" alt=""></td><td>${esc(p.nom)}<br><small>${esc(p.cat)}${p.variantes?.length ? `, ${p.variantes.length} goût(s)` : ''}${p.stock ? '' : ', rupture'}</small></td><td>${p.prix || 'Sur demande'}</td><td><input type="checkbox" data-home aria-label="Accueil" ${p.accueil ? 'checked' : ''}></td><td><button data-edit>Modifier</button> <button data-del>Supprimer</button></td></tr>`).join('');
}
async function loadCats() {
  const list = ok(await db.from('categories').select('*').order('id'));
  $('#f-prod').elements.cat.innerHTML = list.map(c => `<option>${esc(c.nom)}</option>`).join('');
  $('#cat-list').innerHTML = '<tr><th>Photo</th><th>Nom</th><th>Accueil</th><th></th></tr>' + list.map(c => `<tr><td><img src="${esc(c.image || 'logo.jpg')}" alt=""></td><td>${esc(c.nom)}<br><label><small>Changer la photo</small><input type="file" accept="image/*" data-photo="${c.id}"></label></td><td><input type="checkbox" data-home="${c.id}" aria-label="Accueil" ${c.accueil ? 'checked' : ''}></td><td><button data-id="${c.id}" data-nom="${esc(c.nom)}">Supprimer</button></td></tr>`).join('');
}
async function loadContact() {
  const c = ok(await db.from('contacts').select('*').eq('id', 1).single());
  for (const el of $('#f-contact').elements) if (el.name) el.value = c[el.name] || '';
}
function goutRow(v = {}) {
  $('#gouts').insertAdjacentHTML('beforeend', `<div class="gout"><img src="${esc(v.image || 'logo.jpg')}" alt="" data-old="${esc(v.image || '')}"><input type="text" value="${esc(v.nom || '')}" placeholder="Nom du goût" aria-label="Nom du goût" required><button type="button" aria-label="Retirer ce goût">✕</button><input type="file" accept="image/*" aria-label="Photo du goût" ${v.image ? '' : 'required'}></div>`);
}
async function upload(file) {
  const path = crypto.randomUUID() + '.' + file.name.split('.').pop().toLowerCase();
  ok(await db.storage.from('produits').upload(path, file));
  return db.storage.from('produits').getPublicUrl(path).data.publicUrl;
}
function openProduct(p) {
  editing = p;
  const f = $('#f-prod'); f.reset();
  $('#gouts').innerHTML = '';
  (p?.variantes || []).forEach(goutRow);
  if (p) for (const el of f.elements) {
    if (el.type === 'checkbox') el.checked = p[el.name];
    else if (el.name && el.type !== 'file') el.value = p[el.name] ?? '';
  }
  $('#dlg').showModal();
}
async function show(session) {
  $('#login').hidden = !!session; $('#app').hidden = !session;
  if (!session) return;
  if (!ok(await db.rpc('is_admin'))) { await db.auth.signOut(); say(`${session.user.email} n’est pas encore administrateur (LISEZMOI, étape 4).`); return show(null); }
  tab('stats'); loadList(); loadCats(); loadContact();
}
function tab(id) {
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll('[data-tab]').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === id));
  if (id === 'stats') loadStats();
}

if (!SB_URL) say('Remplissez d’abord config.js (voir LISEZMOI.txt).');
else {
  db = supabase.createClient(SB_URL, SB_KEY);
  db.auth.getSession().then(r => show(r.data.session));
  $('#f-login').onsubmit = async e => {
    e.preventDefault();
    show(ok(await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)))).session);
  };
  $('#logout').onclick = async () => { await db.auth.signOut(); show(null); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));
  $('#days').onchange = loadStats;
  $('#add').onclick = () => openProduct(null);
  $('#add-gout').onclick = () => goutRow();
  $('#gouts').onclick = e => e.target.closest('button')?.parentElement.remove();
  $('#gouts').onchange = e => { if (e.target.files?.[0]) e.target.parentElement.querySelector('img').src = URL.createObjectURL(e.target.files[0]); };
  $('#cancel').onclick = () => $('#dlg').close();
  $('#list').onclick = async e => {
    const id = e.target.closest('tr')?.dataset.id, p = products.find(x => x.id === id);
    if (!p) return;
    if ('edit' in e.target.dataset) openProduct(p);
    if ('home' in e.target.dataset) { ok(await db.from('products').update({ accueil: e.target.checked }).eq('id', id)); say('Enregistré'); loadList(); }
    if ('del' in e.target.dataset && e.target.dataset.sure) { ok(await db.from('products').delete().eq('id', id)); say('Supprimé'); loadList(); }
    else if ('del' in e.target.dataset) { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer ?'; }
  };
  const saveProduct = async e => {
    e.preventDefault();
    const f = e.target.elements, file = f.file.files[0];
    const row = { nom: f.nom.value.trim(), cat: f.cat.value, prix: +f.prix.value || 0, description: f.description.value.trim(), accueil: f.accueil.checked, stock: f.stock.checked, nouveau: f.nouveau.checked };
    const rows = [...document.querySelectorAll('.gout')];
    const noms = rows.map(r => r.querySelector('[type=text]').value.trim().replaceAll('|', '/'));
    if (new Set(noms).size < noms.length || noms.includes('')) return say('Chaque goût doit avoir un nom différent.');
    if (!file && !editing) return say('Ajoutez une photo.');
    row.variantes = [];
    for (const [i, r] of rows.entries()) {
      const f2 = r.querySelector('[type=file]').files[0];
      row.variantes.push({ nom: noms[i], image: f2 ? await upload(f2) : r.querySelector('img').dataset.old });
    }
    if (file) {
      row.image = await upload(file);
    } else if (!editing) return say('Ajoutez une photo.');
    ok(await (editing ? db.from('products').update(row).eq('id', editing.id) : db.from('products').insert(row)));
    $('#dlg').close(); say('Enregistré'); loadList();
  };
  $('#f-prod').onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('.main');
    b.disabled = true; say('Enregistrement…');
    try { await saveProduct(e); }
    catch (err) { say('Erreur : ' + err.message); }
    finally { b.disabled = false; }
  };
  $('#f-cat').onsubmit = async e => {
    e.preventDefault();
    const nom = e.target.elements.nom.value.trim();
    if (!nom || nom === 'Tout') return say('Choisissez un autre nom.');
    const image = await upload(e.target.elements.file.files[0]);
    ok(await db.from('categories').insert({ nom, image, accueil: e.target.elements.accueil.checked })); e.target.reset(); say('Catégorie ajoutée'); loadCats();
  };
  $('#cat-list').onclick = async e => {
    const { id, nom } = e.target.dataset;
    if (!id) return;
    if (products.some(p => p.cat === nom)) return say('Des produits utilisent cette catégorie : changez-les d’abord.');
    ok(await db.from('categories').delete().eq('id', id)); say('Catégorie supprimée'); loadCats();
  };
  $('#cat-list').onchange = async e => {
    const t = e.target, { photo, home } = t.dataset;
    if (photo && !t.files[0]) return;
    const change = photo ? { image: await upload(t.files[0]) } : { accueil: t.checked };
    ok(await db.from('categories').update(change).eq('id', photo || home)); say('Enregistré'); loadCats();
  };
  $('#f-contact').onsubmit = async e => {
    e.preventDefault();
    ok(await db.from('contacts').update(Object.fromEntries(new FormData(e.target))).eq('id', 1)); say('Contact enregistré');
  };
}
