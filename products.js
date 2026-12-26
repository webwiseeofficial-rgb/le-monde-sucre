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
  return LOCAL_PRODUCTS;
}
