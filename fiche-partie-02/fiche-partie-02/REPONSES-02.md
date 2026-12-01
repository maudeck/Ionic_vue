# Réponses — TP Gargote Mobile, partie 1 : Ionic et Vue

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 02 — Navigation

- Q2.1 : Parcours Menu → onglet Panier → onglet Menu → un plat → retour :
  - MENU onMounted (1ère fois)
  - MENU ionViewWillEnter
  - (clic Panier) MENU ionViewWillLeave
  - (clic Menu) MENU ionViewWillEnter
  - (clic plat) MENU ionViewWillLeave → PLAT onMounted → PLAT ionViewWillEnter
  - (retour) PLAT ionViewWillLeave → PLAT ionViewDidLeave → MENU ionViewWillEnter
  - onMounted s'est exécuté **une seule fois** pour Menu (et une fois pour PlatDetail). Quand on revient sur Menu via l'onglet, onMounted ne se réexécute pas car la page est en cache.

- Q2.2 : La page Commandes doit charger les données dans **onIonViewWillEnter** (ou onIonViewDidEnter), car ce hook s'exécute à chaque affichage de la page (quand on clique sur l'onglet). `onMounted` ne s'exécute qu'une seule fois à la création de la page, donc les commandes ne seraient jamais rafraîchies quand l'utilisateur revient sur l'onglet après en avoir passé une nouvelle.

- Q2.3 : Avec `router-link` sur un `ion-item` : l'animation de transition Ionic s'applique (la page glisse depuis la droite), le bouton retour fonctionne automatiquement, et la pile de navigation est gérée. Avec un simple `<a href>` : pas d'animation, rechargement complet de la page (perte d'état), pas de bouton retour natif, et l'application se comporte comme un site web classique pas comme une app mobile.