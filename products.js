// Liste des produits. Chaque produit : id, nom, cat, prix (en DA, 0 = "Prix sur demande"), image, description,
// stock (false = "Rupture de stock"), nouveau (true = étiquette "Nouveau").
// Plus tard avec Supabase : créez une table "products" avec ces mêmes colonnes,
// puis remplacez uniquement le contenu de loadProducts(). Le reste du site ne change pas.
const LOCAL_PRODUCTS = [
 { id:"bueno", nouveau:true, nom:"Kinder Bueno", cat:"Chocolats", prix:0, stock:true, image:"images/q-bueno.jpg", description:"Gaufrette au chocolat au lait avec un cœur fondant à la noisette, deux barres par sachet." },
 { id:"prince", nouveau:true, nom:"Prince Mini Gâteau", cat:"Biscuits", prix:0, stock:true, image:"images/q-prince.jpg", description:"Mini gâteau fourré, enrobé de chocolat." },
 { id:"pringles", nom:"Pringles Original", cat:"Chips", prix:0, stock:true, image:"images/q-pringles.jpg", description:"Tuiles salées et croustillantes, saveur originale." },
 { id:"bonbons", nom:"Haribo Goldbears", cat:"Bonbons", prix:0, stock:true, image:"images/q-bonbons.jpg", description:"Les oursons gélifiés Haribo, en boîte à partager." },
 { id:"redbull", nom:"Red Bull", cat:"Boissons", prix:0, stock:true, image:"images/q-redbull.jpg", description:"Boisson énergisante en canette." },
 { id:"fini", nom:"Fini Mûres et Framboises", cat:"Bonbons", prix:0, stock:true, image:"images/q-fini.jpg", description:"Bonbons Fini à la mûre et à la framboise, en sachet refermable." },
 { id:"jus", nom:"Pressade Multifruits 1,5 L", cat:"Boissons", prix:0, stock:true, image:"images/q-jus.jpg", description:"Jus multifruits sans sucres ajoutés, en brique de 1,5 L." }
];

async function loadProducts() {
  if (!SB_URL) return LOCAL_PRODUCTS;
  try { return await sbGet('products?select=*&order=created_at,id'); }
  catch { return LOCAL_PRODUCTS; }
}

const sbHead = () => ({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' });
async function sbGet(path) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, { headers: sbHead() });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
// statistiques : anonymes, sans cookie
function track(type, product_id = null) {
  if (SB_URL) fetch(SB_URL + '/rest/v1/events', { method: 'POST', headers: sbHead(), body: JSON.stringify({ type, product_id }), keepalive: true }).catch(() => {});
}
// remplace les anciennes coordonnées par celles du dashboard, sur toute la page
function applyContacts(c) {
  const tel = c.telephone.replace(/\s/g, '').replace(/^0/, '+213');
  document.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href'), box = a.classList.contains('box') && a.querySelector('p');
    const set = (url, text) => { a.href = url; if (box) box.textContent = text; };
    if (h.startsWith('tel:')) set('tel:' + tel, c.telephone);
    else if (h.startsWith('mailto:')) set('mailto:' + c.email, c.email);
    else if (h.includes('wa.me/')) set(h.replace(/wa\.me\/\d+/, 'wa.me/' + c.whatsapp), c.telephone);
    else if (h.includes('instagram.com')) set('https://instagram.com/' + c.instagram, c.instagram);
    else if (h.includes('tiktok.com')) set('https://tiktok.com/@' + c.tiktok, c.tiktok);
    else if (h.includes('snapchat.com')) set('https://snapchat.com/add/' + c.snapchat, c.snapchat);
    else if (h.includes('maps.app.goo.gl')) a.href = c.maps;
  });
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const t = n.textContent.replaceAll('0669 20 92 10', c.telephone).replaceAll('lemondesucrepro@gmail.com', c.email);
    if (t !== n.textContent) n.textContent = t;
  }
}
