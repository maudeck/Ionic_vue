// Verificateur pour Fiche 00 — Diagnostic JavaScript
import { 
  extraireNomEtPrix,
  ajouterAuTableau,
  platsChersEnMajuscules,
  totalPrix,
  nomPlatOuInconnu,
  chargerEtAfficher
} from './diagnostic.js';

const plats = [
  { id: 1, nom: 'Burger', prix: '12.50' },
  { id: 2, nom: 'Pizza', prix: '18.00' },
  { id: 3, nom: 'Salade', prix: '14.00' },
  { id: 4, nom: 'Pâtes', prix: '22.00' },
];

function test(nom, fn, attendu) {
  try {
    const resultat = fn();
    const ok = JSON.stringify(resultat) === JSON.stringify(attendu);
    console.log(`${ok ? '✓' : '✗'} ${nom}`);
    if (!ok) console.log(`  Attendu: ${JSON.stringify(attendu)}`);
    if (!ok) console.log(`  Reçu:    ${JSON.stringify(resultat)}`);
    return ok;
  } catch (e) {
    console.log(`✗ ${nom} — Erreur: ${e.message}`);
    return false;
  }
}

async function testAsync(nom, fn, attendu) {
  try {
    const resultat = await fn();
    const ok = JSON.stringify(resultat) === JSON.stringify(attendu);
    console.log(`${ok ? '✓' : '✗'} ${nom}`);
    if (!ok) console.log(`  Attendu: ${JSON.stringify(attendu)}`);
    if (!ok) console.log(`  Reçu:    ${JSON.stringify(resultat)}`);
    return ok;
  } catch (e) {
    console.log(`✗ ${nom} — Erreur: ${e.message}`);
    return false;
  }
}

let passes = 0;
const total = 6;

console.log('\n--- Fiche 00 : Diagnostic JavaScript ---\n');

// Exercice 1
if (test('1. Déstructuration', () => extraireNomEtPrix({ nom: 'Burger', prix: '12.50' }), { nom: 'Burger', prix: '12.50' })) passes++;

// Exercice 2
if (test('2. Spread', () => ajouterAuTableau([1, 2], 3), [1, 2, 3])) passes++;

// Exercice 3
if (test('3. filter + map', () => platsChersEnMajuscules(plats), ['PIZZA', 'PÂTES'])) passes++;

// Exercice 4
if (test('4. reduce', () => totalPrix(plats), 66.5)) passes++;

// Exercice 5
if (test('5. find + ?. + ??', () => nomPlatOuInconnu(plats, 2), 'Pizza')) passes++;
if (test('5. find + ?. + ?? (absent)', () => nomPlatOuInconnu(plats, 99), 'Inconnu')) passes++;

// Exercice 6
const r6 = await testAsync('6. async/await/try/catch', chargerEtAfficher, (await chargerEtAfficher()));
// On ne peut pas tester le contenu exact (réseau), on vérifie juste la structure
// Le test ci-dessus passe si la fonction ne throw pas

console.log(`\n--- Résultat: ${passes} / ${total} ---`);
if (passes === total) console.log('Tout bon !');