import { ref, watch } from 'vue';
import { lire, ecrire } from '@/services/stockage';

const CLE_FAVORIS = 'favoris';

const favoris = ref<number[]>([]);

/** Garde de type : vérifie qu'un unknown est bien un number[] */
function estFavoris(x: unknown): x is number[] {
  return Array.isArray(x) && x.every(v => typeof v === 'number');
}

/** Restaure les favoris depuis le stockage, puis surveille les changements */
export async function restaurerFavoris(): Promise<void> {
  const sauvegarde = await lire<number[]>(CLE_FAVORIS, [], estFavoris);
  favoris.value = sauvegarde;

  watch(favoris, async (nouveauxFavoris) => {
    await ecrire(CLE_FAVORIS, nouveauxFavoris);
  }, { deep: true });
}

/** Vérifie si un plat est en favoris */
export function estFavori(platId: number): boolean {
  return favoris.value.includes(platId);
}

/** Ajoute ou retire un plat des favoris, puis enregistre */
export async function basculer(platId: number): Promise<void> {
  const index = favoris.value.indexOf(platId);
  if (index === -1) {
    favoris.value.push(platId);
  } else {
    favoris.value.splice(index, 1);
  }
}

/** Composable pour utiliser les favoris dans les composants */
export function useFavoris() {
  return { favoris, estFavori, basculer };
}