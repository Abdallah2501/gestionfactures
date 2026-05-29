// src/utils/calculs.js

export const calculerLigne = (article, quantite) => {
  // Calcul du prix de base
  const ht = article.prix_unitaire * quantite;
  
  // Logique de TVA basée sur la catégorie de l'article (Méthode 4)
  // 1: Informatique (20%), 2: Services (10%), 3: Formation (0%)
  let tauxTva = 0;
  if (article.categorie_id === 1) {
    tauxTva = 0.20;
  } else if (article.categorie_id === 2) {
    tauxTva = 0.10;
  } else if (article.categorie_id === 3) {
    tauxTva = 0;
  }

  const tva = ht * tauxTva;
  
  return { 
    ht: ht, 
    tva: tva, 
    ttc: ht + tva 
  };
};