<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/menu" text="Menu" />
        </ion-buttons>
        <ion-title>{{ plat?.nom }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <div v-else-if="erreur" class="ion-text-center ion-padding">
        <ion-text color="danger">
          <p>{{ erreur }}</p>
        </ion-text>
        <ion-button expand="block" @click="charger">Réessayer</ion-button>
      </div>

      <ion-card v-else>
        <ion-card-header>
          <ion-card-subtitle>{{ plat.categorie?.nom }}</ion-card-subtitle>
          <ion-card-title>{{ plat.nom }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p v-if="plat.description">{{ plat.description }}</p>
          <ion-text color="primary">
            <strong>{{ formatAriary(plat.prix) }}</strong>
          </ion-text>
          <ion-badge v-if="!plat.disponible" color="medium" class="ion-mt-1">Épuisé</ion-badge>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonSpinner, IonText, IonButton,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonCardContent, IonBadge,
} from '@ionic/vue';
import api from '@/services/api';
import { formatAriary } from '@/utils/format';

const route = useRoute();
const plat = ref(null);
const chargement = ref(true);
const erreur = ref(null);

async function charger() {
  chargement.value = true;
  erreur.value = null;
  try {
    plat.value = await api.getPlat(route.params.id);
  } catch (e) {
    if (e.statut === 404) {
      erreur.value = 'Ce plat n\'existe pas.';
    } else {
      erreur.value = "Impossible de joindre l'API. Est-elle lancée ?";
    }
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);
</script>