# Réponses — TP Gargote Mobile, partie 1 : Ionic et Vue

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 03 — Le panier

- Q3.1 : Si `const lignes = ref([])` était écrit **à l'intérieur** de `usePanier()`, chaque appel à `usePanier()` créerait un **nouveau** panier séparé. Le menu, le détail, l'onglet et la page Panier auraient chacun leur propre état `lignes`, donc ajouter un plat dans le menu ne se verrait pas dans la page Panier. C'est pour cela qu'on déclare l'état **hors** de la fonction : il est créé une seule fois au chargement du module et partagé par tous les composants qui appellent `usePanier()`.

- Q3.2 : Sans `.stop.prevent` sur le `@click` du bouton dans le `ion-item`, deux choses se passent : (1) le clic se propage au parent `ion-item` qui a `router-link`, donc la navigation vers la page de détail se déclenche en plus de l'ajout au panier ; (2) l'action par défaut du bouton (s'il y en a une) s'exécute. Avec `.stop`, la propagation s'arrête au bouton (la navigation ne se fait pas). Avec `.prevent`, l'action par défaut du bouton est annulée. Les deux ensemble évitent la navigation non voulue.

- Q3.3 : Mon calcul du `total` utilise `Number(l.plat.prix) * l.quantite` pour chaque ligne, puis somme les résultats. Cela fonctionne car `Number()` convertit la chaîne `"6000.00"` en nombre `6000`. Si on faisait juste `l.plat.prix * l.quantite`, JavaScript ferait une coercition implicite mais le risque est que pour des quantités > 1, la concaténation de chaînes (ex: `"6000.00" * 2` = 12000, OK, mais `"6000.00" + "6000.00"` = `"6000.006000.00"`). La question Q0.2 rappelait que les prix de l'API sont des **chaînes**, donc il faut **toujours** les convertir explicitement avec `Number()` avant de calculer, sinon on risque des résultats faux (concaténation au lieu d'addition).