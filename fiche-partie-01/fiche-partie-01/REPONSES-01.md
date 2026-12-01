# Réponses — TP Gargote Mobile, partie 1 : Ionic et Vue

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 01 — Prise en main

- Q1.1 : `ion-router-outlet` est le composant qui affiche la page courante selon la route. Il y en a deux dans le projet : un dans `App.vue` (pour les pages principales comme `/tabs/menu`) et un dans `TabsPage.vue` (pour les pages imbriquées dans les onglets, comme `/tabs/panier` ou `/tabs/commandes`). Le premier gère la navigation globale, le second gère la navigation à l'intérieur des onglets.

- Q1.2 : Quand `IonNote` n'est plus importé, le composant ne s'affiche pas à l'écran (le prix disparaît) et un avertissement apparaît dans la console : "Unknown custom element: ion-note". Le rendu est donc cassé visuellement.

- Q1.3 : `platsFiltres` est une propriété calculée (`computed`) car elle met en cache le résultat et ne recalcule que quand `recherche` ou `plats` changent. Une fonction appelée dans le template s'exécuterait à chaque rendu (moins performant). Une seconde variable `ref` créerait une source de vérité dupliquée qu'il faudrait maintenir manuellement (risque d'incohérence).

- Q1.4 : Le slot `fixed` sur `ion-refresher` ancre le composant en haut de la zone de défilement (`ion-content`) sans qu'il ne participe au scroll normal. Cela permet à l'utilisateur de tirer la liste vers le bas pour déclencher le rafraîchissement, puis le refresher reste fixé en haut pendant l'animation. C'est le comportement standard du "pull-to-refresh" mobile.