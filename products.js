// Liste des produits. Chaque produit : id, nom, cat, prix (en DA, 0 = "Prix sur demande"), image, description,
// stock (false = "Rupture de stock"), nouveau (true = étiquette "Nouveau").
// Plus tard avec Supabase : créez une table "products" avec ces mêmes colonnes,
// puis remplacez uniquement le contenu de loadProducts(). Le reste du site ne change pas.
const LOCAL_PRODUCTS = [
 { id:"bueno", nouveau:true, nom:"Kinder Bueno", cat:"Chocolats", prix:0, stock:true, image:"images/p-bueno.png", description:"Gaufrette au chocolat au lait avec un cœur fondant à la noisette." },
 { id:"prince", nouveau:true, nom:"Biscuits Prince", cat:"Biscuits", prix:0, stock:true, image:"images/p-prince.png", description:"Biscuits fourrés, le classique du goûter." },
 { id:"pringles", nom:"Pringles", cat:"Chips", prix:0, stock:true, image:"images/p-pringles.png", description:"Tuiles salées et croustillantes dans leur tube." },
 { id:"bonbons", nom:"Bonbons gélifiés", cat:"Bonbons", prix:0, stock:true, image:"images/p-bonbons.png", description:"Anneaux et vers gélifiés, fruités et colorés." },
 { id:"redbull", nom:"Red Bull", cat:"Boissons", prix:0, stock:true, image:"images/p-redbull.png", description:"Boisson énergisante en canette." },
 { id:"fini", nom:"Bonbons Fini", cat:"Bonbons", prix:0, stock:true, image:"images/p-fini.png", description:"Confiseries Fini en sachet, à partager ou pas." },
 { id:"jus", nom:"Jus de fruits", cat:"Boissons", prix:0, stock:true, image:"images/p-jus.png", description:"Jus de fruits en brique." }
];

async function loadProducts() {
  return LOCAL_PRODUCTS;
}
