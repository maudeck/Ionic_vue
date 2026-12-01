# Réponses — TP Gargote Mobile, partie 2 : de JavaScript à TypeScript

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1


Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 06 — Mini-cours TypeScript

Score obtenu à `npm run ts` : 10 / 10

- Q6.1 : Si on retire un `case` du `switch` de `libelleStatut` (par exemple `'payee'`), TypeScript signale une erreur : « Type '"payee"' is not assignable to type '"en_attente" | "en_preparation" | "servie"' » (ou similaire selon le cas manquant). C'est utile car quand on ajoute un nouveau statut dans l'union `StatutCommande`, le compilateur montre **tous** les `switch` incomplets dans le projet, forçant le développeur à traiter le nouveau cas partout. Sans cette vérification, on risque d'oublier un cas et d'avoir un comportement inattendu en production.

- Q6.2 : Avec `premier(liste: any[]): any`, le type de retour est `any` : TypeScript ne sait rien du résultat. En survolant `premier([3, 4])`, on voit `any`. Avec `premier<T>(liste: T[]): T | undefined`, le type est inféré : `premier([3, 4])` a le type `number | undefined`. L'appel avec un tableau de `Plat` renvoie `Plat | undefined`. La différence concrète : le générique **préserve l'information de type** pour l'appelant, alors que `any` la perd complètement.

- Q6.3 : Les données du réseau sont typées `unknown` car **TypeScript ne peut pas vérifier ce que l'API renvoie vraiment** : l'API peut changer, être en panne, ou renvoyer des données corrompues. `unknown` oblige le développeur à **vérifier** (garde de type) avant d'utiliser les données. La garde de type `x is Plat` fait le pont : si elle renvoie `true`, TypeScript considère que `x` est bien un `Plat` dans la branche `if`. Sans cela, on accéderait à `x.nom` sur n'importe quoi, ce qui planterait à l'exécution.