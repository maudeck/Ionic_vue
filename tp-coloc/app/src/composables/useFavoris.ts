import { ref, watch } from 'vue';
import type { Tache } from '@/types/gargote';
import { lire, ecrire } from '@/services/stockage';

const CLE_FAVORIS = 'taches_favorites';

const favorisIds = ref<number[]>([]);

/** Garde de type */
function estFavoris(x: unknown): x is number[] {
  return Array.isArray(x) && x.every(v => typeof v === 'number');
}

/** Restaure les favoris depuis le stockage */
export async function restaurerFavoris(): Promise<void> {
  const sauvegarde = await lire<number[]>(CLE_FAVORIS, [], estFavoris);
  favorisIds.value = sauvegarde;

  watch(favorisIds, async (nouveaux) => {
    await ecrire(CLE_FAVORIS, nouveaux);
  }, { deep: true });
}

/** Vérifie si une tâche est en favori */
export function estFavori(tacheId: number): boolean {
  return favorisIds.value.includes(tacheId);
}

/** Ajoute ou retire une tâche des favoris */
export async function basculerFavori(tacheId: number): Promise<void> {
  const index = favorisIds.value.indexOf(tacheId);
  if (index === -1) {
    favorisIds.value.push(tacheId);
  } else {
    favorisIds.value.splice(index, 1);
  }
}

/** Composable pour utiliser les favoris dans les composants */
export function useFavoris() {
  return { favorisIds, estFavori, basculerFavori };
}