# Réponses — TP Gargote Mobile, partie 2 : de JavaScript à TypeScript

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 05 — Les problèmes

| Incident | Où l'erreur s'est-elle manifestée ? | Message affiché (s'il y en a un) | Temps pour trouver la cause |
|---|---|---|---|
| 1. Prix additionnés | Page détail d'un plat : la ligne "Avec du riz" affiche "NaN Ar" ou "0 Ar" au lieu du bon montant | Aucun message d'erreur JS, juste un affichage incorrect (NaN Ar) | ~30 sec (visible à l'écran) |
| 2. Faute de frappe | Menu : le badge "Épuisé" apparaît sur **tous** les plats, même ceux disponibles | Aucun message d'erreur, juste UI incorrecte (badge partout) | ~1 min (faut comparer avec API) |
| 3. API renommée (v2) | Partout : noms des plats vides (Menu, Détail, Panier, Commandes) | Aucun message d'erreur, juste données manquantes (undefined) | ~2 min (faut regarder la réponse API) |
| 4. Mauvais argument | Panier : après ajout, les lignes ont nom/prix vides, total = NaN | Aucun message d'erreur, juste panier cassé | ~1 min (faut aller au panier) |
| 5. await oublié | Menu : la liste ne s'affiche pas, erreur console "filter is not a function" | Erreur console explicite : `TypeError: plats.value.filter is not a function` | ~10 sec (erreur console immédiate) |

- Q5.1 : Sur les 5 incidents :
  - **1 seul** a produit un message d'erreur clair dans la console : l'incident 5 (await oublié) → `TypeError` immédiat.
  - **4 incidents** (1, 2, 3, 4) n'ont été visibles que par un utilisateur attentif qui remarque l'affichage incorrect (NaN, badges partout, noms manquants, panier cassé).
  - **L'incident 3 (API renommée)** est le plus dangereux : il aurait pu passer en production sans qu'on s'en aperçoive si on ne teste pas toutes les pages, car aucune erreur ne s'affiche, juste des données vides.

- Q5.2 : Pour l'incident 3 (API v2), j'ai dû modifier **7 endroits** dans le code :
  - `MenuPage.vue` : 3 occurrences (`plat.nom` dans h2, dans le filtre computed, dans le toast)
  - `PlatDetailPage.vue` : 2 occurrences (`plat.nom` dans le titre, dans le toast)
  - `PanierPage.vue` : 1 occurrence (`ligne.plat.nom`)
  - `CommandesPage.vue` : 1 occurrence (`l.nom` dans le template)
  
  Une simple recherche du mot `nom` dans le projet **ne suffisait pas** car :
  1. `nom` apparaît aussi dans d'autres contextes (ex: `categorie.nom`, `c.nom` pour les catégories, qui n'ont pas changé)
  2. Il faut distinguer `plat.nom` (qui devient `plat.libelle`) de `categorie.nom` (qui reste `nom`)
  3. Il faut aussi vérifier les réponses API pour voir exactement quel champ a changé
  4. Une recherche globale aurait fait changer des trucs qui ne devaient pas l'être (catégories)