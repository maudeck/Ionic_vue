import { ref, computed } from 'vue';
import type { Plat, LignePanier } from '@/types/gargote';

// Déclaré EN DEHORS de la fonction : un seul panier pour toute l'application
const lignes = ref<LignePanier[]>([]); // chaque ligne : { plat, quantite }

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