import { ref, computed, watch } from 'vue';
import type { Plat, LignePanier } from '@/types/gargote';
import { lire, ecrire } from '@/services/stockage';

const CLE_PANIER = 'panier';

// Déclaré EN DEHORS de la fonction : un seul panier pour toute l'application
const lignes = ref<LignePanier[]>([]); // chaque ligne : { plat, quantite }

/** Garde de type : vérifie qu'un unknown est bien un LignePanier[] */
function estPanier(x: unknown): x is LignePanier[] {
  if (!Array.isArray(x)) return false;
  return x.every((item): item is LignePanier => {
    if (typeof item !== 'object' || item === null) return false;
    if (!('quantite' in item) || typeof item.quantite !== 'number') return false;
    if (!('plat' in item) || typeof item.plat !== 'object' || item.plat === null) return false;
    const plat = item.plat;
    return 'id' in plat && typeof plat.id === 'number' && 'prix' in plat && typeof plat.prix === 'string';
  });
}

/** Restaure le panier depuis le stockage, puis surveille les changements pour les enregistrer */
export async function restaurerPanier(): Promise<void> {
  const sauvegarde = await lire<LignePanier[]>(CLE_PANIER, [], estPanier);
  lignes.value = sauvegarde;

  // Enregistre à chaque modification (deep: true pour détecter les changements dans les objets)
  watch(lignes, async (nouvellesLignes) => {
    await ecrire(CLE_PANIER, nouvellesLignes);
  }, { deep: true });
}

export function usePanier() {
  function ajouter(plat: Plat) {
    const existante = lignes.value.find(l => l.plat.id === plat.id);
    if (existante) {
      existante.quantite += 1;
    } else {
      lignes.value.push({ plat, quantite: 1 });
    }
  }

  function changerQuantite(platId: number, delta: number) {
    const index = lignes.value.findIndex(l => l.plat.id === platId);
    if (index === -1) return;
    const nouvelleQuantite = lignes.value[index].quantite + delta;
    if (nouvelleQuantite <= 0) {
      lignes.value.splice(index, 1);
    } else {
      lignes.value[index].quantite = nouvelleQuantite;
    }
  }

  function vider() {
    lignes.value = [];
  }

  const nombreArticles = computed(() => lignes.value.reduce((sum, l) => sum + l.quantite, 0));
  const total = computed(() => lignes.value.reduce((sum, l) => sum + Number(l.plat.prix) * l.quantite, 0));

  return { lignes, ajouter, changerQuantite, vider, nombreArticles, total };
}