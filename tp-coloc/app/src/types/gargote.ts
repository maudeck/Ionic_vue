export interface TaskType {
  id: number;
  nom: string;
  icone: string;
  couleur: string;
}

export interface Membre {
  id: number;
  nom: string;
  couleur: string;
  avatar: string | null;
}

export interface Tache {
  id: number;
  titre: string;
  description: string;
  type_id: number;
  assigne_id: number;
  frequence: 'quotidien' | 'hebdo' | 'mois' | 'ponctuel';
  date_echeance: string | null;
  terminee: boolean;
  created_at: string;
  type?: TaskType | null;
  assigne?: Membre | null;
}

export interface ProchaineTache {
  id: number;
  tache_id: number;
  date: string;
  assigne_id: number;
  tache?: { id: number; titre: string; type_id: number } | null;
  assigne?: Membre | null;
}

export interface HistoriqueEntry {
  id: number;
  tache_id: number;
  titre: string;
  assigne_id: number;
  assigne_nom: string;
  type_nom: string;
  terminee_le: string;
  duree_minutes: number | null;
}

export interface Stats {
  parMembre: Array<{
    membre: Membre;
    count: number;
    duree_totale: number;
  }>;
  parType: Array<{
    type: TaskType;
    count: number;
  }>;
  total: number;
}

export interface NouvelleTache {
  titre: string;
  description?: string;
  type_id: number;
  assigne_id: number;
  frequence?: 'quotidien' | 'hebdo' | 'mois' | 'ponctuel';
  date_echeance?: string | null;
}

export interface TachePatch {
  terminee?: boolean;
  assigne_id?: number;
  duree_minutes?: number;
}

export interface LignePanier {
  tache: Tache;
  quantite: number;
}