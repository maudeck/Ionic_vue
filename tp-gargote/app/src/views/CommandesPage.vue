<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Commandes</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <div v-else-if="commandes.length === 0" class="ion-padding ion-text-center">
        <ion-icon :icon="receiptOutline" size="large" color="medium" class="ion-mb-2" />
        <p>Aucune commande pour l'instant.</p>
      </div>

      <ion-list v-else>
        <ion-item v-for="cmd in commandes" :key="cmd.id">
          <ion-label>
            <h2>Commande n°{{ cmd.id }}</h2>
            <p>
              Table {{ cmd.table }} · {{ formatDate(cmd.date) }}
              <ion-badge :color="couleurStatut(cmd.statut)" slot="end">{{ cmd.statut }}</ion-badge>
            </p>
            <p class="ion-text-wrap ion-mt-1">
              {{ cmd.lignes.map(l => `${l.quantite} × ${l.nom}`).join(', ') }}
            </p>
            <p class="ion-text-end">
              <strong>{{ formatAriary(Number(cmd.total)) }}</strong>
            </p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { onIonViewWillEnter } from '@ionic/vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSpinner, IonBadge,
  IonRefresher, IonRefresherContent, IonIcon,
} from '@ionic/vue';
import { receiptOutline } from 'ionicons/icons';
import api from '@/services/api';
import { formatAriary, formatDate } from '@/utils/format';
import type { Commande, StatutCommande } from '@/types/gargote';

const commandes = ref<Commande[]>([]);
const chargement = ref(true);

function couleurStatut(statut: StatutCommande): string {
  switch (statut) {
    case 'en_attente': return 'warning';
    case 'en_preparation': return 'primary';
    case 'prete': return 'success';
    case 'servie': return 'medium';
    default: return 'dark';
  }
}

async function charger() {
  chargement.value = true;
  try {
    commandes.value = await api.getCommandes();
  } catch (e) {
    console.error('Erreur chargement commandes:', e);
    commandes.value = [];
  } finally {
    chargement.value = false;
  }
}

async function rafraichir(event: RefresherCustomEvent) {
  await charger();
  event.target.complete();
}

// Q2.2 : onIonViewWillEnter pour recharger à chaque affichage
onIonViewWillEnter(charger);
onMounted(charger); // aussi pour le premier chargement
</script>