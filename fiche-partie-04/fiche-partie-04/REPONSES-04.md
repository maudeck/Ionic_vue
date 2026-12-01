# Réponses — TP Gargote Mobile, partie 1 : Ionic et Vue

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 04 — La commande

- Q4.1 : Un `ion-input` de type `number` renvoie **une chaîne de caractères** (string), pas un nombre. Même si l'utilisateur tape "4", `table.value` vaut `"4"`. L'API attend un nombre JSON (ex: `4`), pas une chaîne (`"4"`). Sans `Number()`, le corps envoyé serait `{ "table": "4", ... }` ce qui ferait échouer la validation côté serveur (erreur 422). Il faut donc convertir explicitement avec `Number(table.value)` avant l'envoi.

- Q4.2 : Le bloc `finally` s'exécute **toujours**, que la promesse se résolve ou qu'elle rejette (erreur). Dans `envoyer()`, il ferme l'indicateur de chargement (`loading.dismiss()`). Sans lui, si une erreur survient (409 plat épuisé, 422 table invalide, réseau coupé...), le loading resterait affiché indéfiniment, bloquant l'interface. L'utilisateur ne pourrait plus rien faire.

- Q4.3 : L'API vérifie la table (1 à 20) car **le serveur est la source de vérité** : il ne peut pas faire confiance au client. Un utilisateur malveillant pourrait contourner l'interface (curl, Postman, devtools) et envoyer n'importe quoi. L'application **doit aussi vérifier côté client** pour donner un feedback immédiat (message sous le champ) sans attendre la réponse du serveur. C'est une défense en profondeur : validation client pour l'UX, validation serveur pour la sécurité.