<template>
  <!-- ion-page : l'enveloppe obligatoire de chaque page -->
  <ion-page>
    <!-- En-tête fixe en haut de l'écran -->
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Menu du jour</ion-title>
      </ion-toolbar>

      <!-- 4.3 Recherche -->
      <ion-toolbar>
        <ion-searchbar v-model="recherche" placeholder="Rechercher un plat" :debounce="250" />
      </ion-toolbar>

      <!-- 4.4 Filtre par catégorie + Favoris -->
      <ion-toolbar>
        <ion-segment v-model="categorieChoisie" scrollable @ion-change="charger">
          <ion-segment-button value="toutes">
            <ion-label>Tout</ion-label>
          </ion-segment-button>
          <ion-segment-button value="favoris">
            <ion-icon slot="icon-only" :icon="heartOutline" />
            <ion-label>Favoris</ion-label>
          </ion-segment-button>
          <ion-segment-button v-for="c in categories" :key="c.id" :value="String(c.id)">
            <ion-label>{{ c.nom }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <!-- Zone qui défile -->
    <ion-content>
      <!-- 4.5 Tirer pour rafraîchir -->
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <!-- 1. Chargement en cours -->
      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <!-- 2. Erreur -->
      <div v-else-if="erreur" class="ion-padding">
        <ion-text color="danger">
          <p>{{ erreur }}</p>
        </ion-text>
        <ion-button expand="block" @click="charger">Réessayer</ion-button>
      </div>

      <!-- 3. La liste des plats -->
      <ion-list v-else>
        <ion-item
          v-for="plat in platsFiltres"
          :key="plat.id"
          :router-link="`/tabs/menu/${plat.id}`"
        >
          <ion-label>
            <h2>{{ plat.nom }}</h2>
            <!-- 4.1 Description et prix -->
            <p v-if="plat.description">{{ plat.description }}</p>
            <ion-text color="primary">
              <strong>{{ formatAriary(Number(plat.prix)) }}</strong>
            </ion-text>
            <!-- 4.2 Badge Épuisé -->
            <ion-badge v-if="!plat.disponible" color="medium" class="ion-mt-1">Épuisé</ion-badge>
          </ion-label>
          <!-- 3. Bouton d'ajout au panier -->
          <ion-button slot="end" fill="clear" :disabled="!plat.disponible"
                      @click.stop.prevent="ajouterAuPanier(plat)">
            <ion-icon slot="icon-only" :icon="addCircleOutline" />
          </ion-button>
          <!-- Favoris : bouton cœur -->
          <ion-button slot="end" fill="clear" :disabled="!plat.disponible"
                      @click.stop.prevent="basculerFavori(plat)">
            <ion-icon slot="icon-only" :icon="estFavori(plat.id) ? 'heart' : 'heartOutline'" color="danger" />
          </ion-button>
        </ion-item>

        <!-- Message si aucun plat ne correspond -->
        <div v-if="platsFiltres.length === 0 && !chargement && !erreur" class="ion-padding ion-text-center">
          <p>Aucun plat ne correspond.</p>
        </div>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSpinner, IonText, IonButton,
  IonSearchbar, IonSegment, IonSegmentButton, IonBadge,
  IonRefresher, IonRefresherContent, IonIcon,
} from '@ionic/vue';
import { addCircleOutline, heart, heartOutline } from 'ionicons/icons';
import { toastController } from '@ionic/vue';
import { usePanier } from '@/composables/usePanier';
import { useFavoris, estFavori, basculer } from '@/composables/useFavoris';
import api from '@/services/api';
import { formatAriary } from '@/utils/format';
import type { Plat, Categorie } from '@/types/gargote';

const { ajouter } = usePanier();
const { estFavori: estFavoriFn, basculer: basculerFn } = useFavoris();

const plats = ref<Plat[]>([]);
const categories = ref<Categorie[]>([]);
const chargement = ref(true);
const erreur = ref<string | null>(null);
const recherche = ref('');
const categorieChoisie = ref('toutes');

// 4.3 Propriété calculée pour filtrer les plats
const platsFiltres = computed(() => {
  let result = plats.value.filter(plat =>
    plat.nom.toLowerCase().includes(recherche.value.toLowerCase())
  );

  // Filtre favoris
  if (categorieChoisie.value === 'favoris') {
    result = result.filter(p => estFavoriFn(p.id));
  }
  // Filtre catégorie (pas si "toutes" ni "favoris")
  else if (categorieChoisie.value !== 'toutes') {
    const catId = Number(categorieChoisie.value);
    result = result.filter(p => p.categorie_id === catId);
  }

  return result;
});

async function chargerCategories() {
  try {
    categories.value = await api.getCategories();
  } catch (e) {
    console.error('Erreur chargement catégories:', e);
  }
}

async function charger() {
  // Si on est sur "favoris", pas besoin d'appeler l'API avec un id de catégorie
  if (categorieChoisie.value === 'favoris') {
    return;
  }

  chargement.value = true;
  erreur.value = null;
  try {
    const categorieId = categorieChoisie.value === 'toutes' ? null : Number(categorieChoisie.value);
    plats.value = await api.getPlats(categorieId);
  } catch (e) {
    erreur.value = "Impossible de joindre l'API. Est-elle lancée ?";
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

// 4.5 Tirer pour rafraîchir
async function rafraichir(event: RefresherCustomEvent) {
  await charger();
  event.target.complete(); // arrête l'animation
}

// 3. Ajouter au panier + toast
async function ajouterAuPanier(plat: Plat) {
  ajouter(plat);
  const toast = await toastController.create({
    message: `${plat.nom} ajouté au panier`,
    duration: 1500,
    position: 'top',
    color: 'secondary',
  });
  await toast.present();
}

// Favoris
function basculerFavori(plat: Plat) {
  basculerFn(plat.id);
}

onMounted(async () => {
  await chargerCategories();
  await charger();
});
</script>