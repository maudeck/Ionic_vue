# Réponses — TP Gargote Mobile, partie 2 : de JavaScript à TypeScript

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 08 — Nouvelle fonctionnalité

- Q8.1 : En écrivant `useFavoris.ts`, le compilateur m'a aidé dès la signature. Par exemple, j'avais oublié d'exporter `useFavoris()` (je n'exportais que les fonctions internes). TypeScript a signalé : `Module '"@/composables/useFavoris"' has no exported member 'useFavoris'` dans `MenuPage.vue` avant même que je lance l'application. Autre exemple : dans `estFavori(platId: number): boolean`, si j'oubliais le `return`, le compilateur dit `A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.` Cela m'oblige à écrire le corps correctement dès le début.

- Q8.2 : Si on retire la garde `estPanier` et qu'on écrit `return JSON.parse(value) as LignePanier[]` :
  - Le compilateur **ne proteste pas** : `as` dit « fais-moi confiance, je sais ce que je fais », il ne vérifie rien à l'exécution.
  - L'application **plante à l'exécution** (ou se comporte bizarrement) avec la donnée corrompue : si `localStorage` contient `"n'importe quoi"`, `JSON.parse` renvoie une chaîne, pas un tableau. Le code essaie d'appeler `.find()`, `.push()` sur une chaîne → erreur `TypeError: lignes.find is not a function`.
  - Conclusion : **`as` est un mensonge au compilateur**. Il désactive la vérification de type pour cette expression. En production, si la donnée est corrompue (ancien format, bug, attaque), l'application crashe. La garde de type `x is T` force la vérification **réelle** à l'exécution et renvoie la valeur par défaut si invalide : sécurité garantie.

- Q8.3 : Bilan TypeScript :
  - **Gagné du temps (1)** : Incident 3 (API renommée `nom` → `libelle`) : 7 erreurs listées instantanément au `typecheck`, avec numéro de ligne exact. En JS, il a fallu tester chaque page, regarder la console, chercher manuellement.
  - **Gagné du temps (2)** : Écriture de `useFavoris.ts` : signatures d'abord, le compilateur guide l'implémentation (manque de `return`, export manquant, types de paramètres). Pas besoin de lancer l'app pour voir les erreurs de base.
  - **Perdu du temps (1)** : Premier `typecheck` migration (fiche 07) : 42 erreurs à corriger, dont beaucoup sur `ref<Plat | null>(null)` → `plat.value?.nom` partout. Le typage strict des `ref` vides ou `null` demande du temps au début, mais évite des bugs `null` en production.