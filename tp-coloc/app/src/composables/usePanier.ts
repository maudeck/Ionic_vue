import { ref, computed, watch } from 'vue';
import type { Membre, Tache } from '@/types/gargote';
import { lire, ecrire } from '@/services/stockage';
import api from '@/services/api';

const CLE_MES_TACHES = 'mes_taches';
const CLE_MEMBRE_ACTUEL = 'membre_actuel';

// État global partagé
const mesTaches = ref<Tache[]>([]);
const membreActuel = ref<Membre | null>(null);
const initialise = ref(false);

/** Garde de type pour les tâches */
function estMesTaches(x: unknown): x is Tache[] {
  if (!Array.isArray(x)) return false;
  return x.every(item =>
    typeof item === 'object' &&
    item !== null &&
    'id' in item && typeof (item as Record<string, unknown>).id === 'number' &&
    'titre' in item && typeof (item as Record<string, unknown>).titre === 'string' &&
    'terminee' in item && typeof (item as Record<string, unknown>).terminee === 'boolean'
  );
}

function estMembre(x: unknown): x is Membre {
  return (
    typeof x === 'object' &&
    x !== null &&
    'id' in x && typeof (x as Record<string, unknown>).id === 'number' &&
    'nom' in x && typeof (x as Record<string, unknown>).nom === 'string' &&
    'couleur' in x && typeof (x as Record<string, unknown>).couleur === 'string'
  );
}

/** Restaure les tâches et le membre actuel depuis le stockage */
export async function restaurerMesTaches(): Promise<void> {
  if (initialise.value) return;
  
  const [tachesSauve, membreSauve] = await Promise.all([
    lire<Tache[]>(CLE_MES_TACHES, [], estMesTaches),
    lire<Membre | null>(CLE_MEMBRE_ACTUEL, null, (x): x is Membre => x === null || estMembre(x)),
  ]);
  
  mesTaches.value = tachesSauve;
  membreActuel.value = membreSauve;
  initialise.value = true;

  // Sauvegarde automatique à chaque changement
  watch(mesTaches, async (nouvelles) => {
    await ecrire(CLE_MES_TACHES, nouvelles);
  }, { deep: true });
  
  watch(() => membreActuel.value, async (nouveau) => {
    if (nouveau) await ecrire(CLE_MEMBRE_ACTUEL, nouveau);
  }, { deep: true });
}

/** Charge les tâches assignées au membre actuel depuis l'API */
export async function chargerMesTaches(): Promise<void> {
  if (!membreActuel.value) return;
  try {
    const taches = await api.getTaches({ assigne: membreActuel.value.id, terminee: false });
    mesTaches.value = taches;
  } catch (e) {
    console.error('Erreur chargement tâches:', e);
  }
}

/** Définit le membre actuel (connexion) */
export function definirMembreActuel(membre: Membre): void {
  membreActuel.value = membre;
}

/** Déconnexion */
export function deconnecter(): void {
  membreActuel.value = null;
  mesTaches.value = [];
}

export function useMesTaches() {
  const tachesNonTerminees = computed(() => mesTaches.value.filter(t => !t.terminee));
  const tachesTerminees = computed(() => mesTaches.value.filter(t => t.terminee));
  const countNonTerminees = computed(() => tachesNonTerminees.value.length);

  async function basculerTerminee(tache: Tache, terminee: boolean, duree_minutes?: number) {
    try {
      const miseAJour = await api.patchTache(tache.id, { terminee, duree_minutes });
      const index = mesTaches.value.findIndex(t => t.id === tache.id);
      if (index !== -1) mesTaches.value[index] = miseAJour;
      // Recharger pour avoir les prochaines occurrences si récurrente
      await chargerMesTaches();
    } catch (e) {
      console.error('Erreur bascule tâche:', e);
      throw e;
    }
  }

  async function supprimerTache(tache: Tache) {
    try {
      await api.deleteTache(tache.id);
      mesTaches.value = mesTaches.value.filter(t => t.id !== tache.id);
    } catch (e) {
      console.error('Erreur suppression tâche:', e);
      throw e;
    }
  }

  return {
    mesTaches,
    tachesNonTerminees,
    tachesTerminees,
    countNonTerminees,
    membreActuel,
    definirMembreActuel,
    deconnecter,
    chargerMesTaches,
    basculerTerminee,
    supprimerTache,
  };
}