// Fiche 00 — Diagnostic JavaScript
// Complétez chaque fonction. Relancez `npm run js` après chaque modification.

// 1. Déstructuration : extraire nom et prix depuis l'objet plat
export function extraireNomEtPrix(plat) {
  // TODO: return { nom, prix } via déstructuration
  const {nom, prix} = plat;
}

// 2. Spread : ajouter un élément à la fin sans modifier l'original
export function ajouterAuTableau(tableau, element) {
  // TODO: return nouveau tableau avec spread
  const tableau2 =[...tableau, element]; 
  return tableau2;
}

// 3. filter + map : ne garder que les plats > 15€, retourner leurs noms en majuscules
export function platsChersEnMajuscules(plats) {
  // TODO: filter puis map 
  .filter((p) => number(p.prix)>15);
  .map((p) => .p.nom.toUpperCase());
}



// 5. find + ?. + ?? : trouver le plat par id, retourner son nom ou 'Inconnu'
export function nomPlatOuInconnu(plats, id) {
  // TODO: find, ?., ??
  const total =  plats.reduce (
    (somme, plats) => somme + Number(plats.prix),
    0
  );
  return total;
}

// 6. async/await/try/catch : charger les plats, gérer l'erreur
export async function chargerEtAfficher() {
  // TODO: try/catch avec await chargerPlats()
  // En cas d'erreur, return { erreur: true, message: error.message }
  // Sinon return { erreur: false, plats }
}

// Fonction fournie pour l'exercice 6
async function chargerPlats() {
  const reponse = await fetch('https://httpbin.org/json');
  if (!reponse.ok) throw new Error('Échec chargement');
  return reponse.json();
}