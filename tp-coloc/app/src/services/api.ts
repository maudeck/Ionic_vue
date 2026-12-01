/*
 * Tous les appels à l'API passent par ce fichier.
 * Les pages n'utilisent jamais fetch() directement.
 */
import type { Membre, NouvelleTache, ProchaineTache, Stats, Tache, TaskType, TachePatch } from '@/types/gargote';

// Ré-export des types pour que les composants puissent les importer depuis api.ts
export type { Membre, NouvelleTache, ProchaineTache, Stats, Tache, TaskType, TachePatch };

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export class ErreurApi extends Error {
  constructor(
    message: string,
    public statut: number,
    public details: Record<string, string> = {},
  ) {
    super(message);
  }
}

/**
 * Envoie une requête et renvoie le JSON de la réponse.
 * En cas de code HTTP d'erreur (4xx, 5xx), lève une ErreurApi qui contient
 * le statut et le corps de la réponse (message, erreurs...).
 */
async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const reponse = await fetch(BASE_URL + chemin, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const donnees = reponse.status === 204 ? null : await reponse.json();

  if (!reponse.ok) {
    const message = donnees?.message ?? `Erreur HTTP ${reponse.status}`;
    const details = donnees?.erreurs ?? {};
    throw new ErreurApi(message, reponse.status, details);
  }
  return donnees as T;
}

export default {
  getTaskTypes(): Promise<TaskType[]> {
    return requete('/task-types');
  },

  getMembres(): Promise<Membre[]> {
    return requete('/membres');
  },

  getTaches(filtres?: { type?: number; assigne?: number; terminee?: boolean }): Promise<Tache[]> {
    const params = new URLSearchParams();
    if (filtres?.type) params.set('type', String(filtres.type));
    if (filtres?.assigne) params.set('assigne', String(filtres.assigne));
    if (filtres?.terminee !== undefined) params.set('terminee', String(filtres.terminee));
    const query = params.toString() ? `?${params.toString()}` : '';
    return requete(`/taches${query}`);
  },

  getTache(id: number): Promise<Tache> {
    return requete(`/taches/${id}`);
  },

  creerTache(tache: NouvelleTache): Promise<Tache> {
    return requete('/taches', { method: 'POST', body: JSON.stringify(tache) });
  },

  patchTache(id: number, patch: TachePatch): Promise<Tache> {
    return requete(`/taches/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
  },

  deleteTache(id: number): Promise<void> {
    return requete(`/taches/${id}`, { method: 'DELETE' });
  },

  getProchaines(): Promise<ProchaineTache[]> {
    return requete('/prochaines');
  },

  getHistorique(): Promise<Array<{ id: number; tache_id: number; titre: string; assigne_id: number; assigne_nom: string; type_nom: string; terminee_le: string; duree_minutes: number | null }>> {
    return requete('/historique');
  },

  getStats(): Promise<Stats> {
    return requete('/stats');
  },
};