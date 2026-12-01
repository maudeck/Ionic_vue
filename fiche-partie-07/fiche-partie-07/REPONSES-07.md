# Réponses — TP Gargote Mobile, partie 2 : de JavaScript à TypeScript

Nom et prénom : CHAN KAN Maude
Groupe : DLA P1

Répondez en quelques phrases, avec vos mots. Quand une question demande ce que
vous avez observé, décrivez ce que vous avez réellement vu à l'écran ou dans la console.

## Fiche 07 — Migration

Nombre d'erreurs signalées au premier `npm run typecheck` : **42**

| Message (famille) | Nombre |
|---|---|
| `ref([])` → `never[]` (plats, categories, commandes) | 5 |
| `ref(null)` → `string \| null` / `Plat \| null` | 4 |
| `formatAriary(string)` au lieu de `formatAriary(number)` | 3 |
| `event` implicitly `any` (RefresherCustomEvent) | 3 |
| `catch (e)` → `e` is `unknown` | 4 |
| `route.params.id` is `string \| string[]` → `Number()` | 2 |
| `plat.value` possibly `null` (guards needed) | 10 |
| `plat.categorie` possibly `null` (optional chaining) | 2 |
| `categorieChoisie.value` is `string` → `Number()` | 1 |
| `detail="false"` → `:detail="false"` | 1 |
| Autres (paramètres non typés, etc.) | 7 |

**Famille la plus fréquente** : `plat.value` possibly `null` (10 erreurs) — liée au fait que `ref<Plat \| null>(null)` oblige à vérifier avant d'accéder aux propriétés.

| Incident | En TypeScript, détecté à l'écriture ? | Message du compilateur |
|---|---|---|
| 1. Prix additionnés | **OUI** (dans l'éditeur, avant même de sauvegarder) | `Argument of type 'string' is not assignable to parameter of type 'number'.` sur `plat.prix + riz.prix` car `formatAriary` attend un `number`. |
| 2. Faute de frappe | **OUI** | `Property 'disponnible' does not exist on type 'Plat'. Did you mean 'disponible'?` — suggestion automatique ! |
| 3. API renommée | **OUI** (7 erreurs listées) | `Property 'nom' does not exist on type 'Plat'.` dans MenuPage (3), PanierPage (1), PlatDetailPage (3). |
| 4. Mauvais argument | **OUI** | `Argument of type 'number' is not assignable to parameter of type 'Plat'.` sur `ajouterAuPanier(plat.id)`. |
| 5. await oublié | **OUI** | `Type 'Promise<Plat[]>' is not assignable to type 'Plat[]'.` — le type `Promise` ne correspond pas au type du `ref`. |

- Q7.1 : **42 erreurs** au premier diagnostic. La famille la plus fréquente était **« possibly null »** (accès à `plat.value.nom` sans garde) avec ~10 occurrences, suivie par les `ref([])` non typés et les `catch (e)` en `unknown`. Ces erreurs ne sont pas des bugs logiques : elles forcent à expliciter ce qui était implicite en JS.

- Q7.2 : **Incident 1 (Prix additionnés)** n'aurait **pas** été détecté si `formatAriary` acceptait `number | string`. En effet, l'erreur TypeScript vient du fait que `formatAriary(Number(plat.prix))` attend un `number`, et `plat.prix + riz.prix` fait une concaténation de chaînes (`string + string = string`), qui n'est pas assignable à `number`. Si la signature était `formatAriary(montant: number | string)`, l'addition passerait (renverrait `string`), et `formatAriary` ferait `Intl.NumberFormat().format("6000.001000.00")` → `"60 000 100 000 Ar"` silencieusement. C'est pour cela qu'on a typé **strictement `number`** dans `formatAriary` : pour forcer la conversion explicite `Number()` et révéler le bug à la compilation.

- Q7.3 : Incident 3 (API renommée) : **7 erreurs** listées par le compilateur (3 dans MenuPage, 1 dans PanierPage, 3 dans PlatDetailPage). Cela correspond **exactement** aux 7 endroits trouvés manuellement à la fiche 05. La différence : en JS il a fallu chercher, tester, ouvrir chaque page ; en TS le compilateur liste **tous** les endroits d'un coup, avec le numéro de ligne, en quelques secondes. Gain de temps énorme.

- Q7.4 : `git diff main --stat` : **~300 lignes modifiées** (19 fichiers : renommages `.js`→`.ts`, nouveaux `tsconfig.json`, `env.d.ts`, `types/gargote.ts`, typages dans chaque fichier). **Le coût valait le bénéfice** car :
  - ✅ Les 5 incidents sont maintenant détectés **à l'écriture** (éditeur) ou au `typecheck`, pas en production.
  - ✅ La maintenance future : si l'API change, on modifie `types/gargote.ts` et le compilateur guide les corrections.
  - ✅ L'autocomplétion dans l'éditeur fonctionne parfaitement (propriétés de `Plat`, `Commande`, etc.).
  - ⚠️ Coût initial : ~30 min pour corriger les 42 erreurs du premier `typecheck`, mais c'est un investissement unique qui paie à chaque refactoring suivant.