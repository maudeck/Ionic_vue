<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <!-- La barre d'onglets, en bas de l'écran -->
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="taches" href="/tabs/taches">
          <ion-icon :icon="listOutline" />
          <ion-label>Tâches</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="mes-taches" href="/tabs/mes-taches">
          <ion-icon :icon="personOutline" />
          <ion-label>Mes tâches</ion-label>
          <ion-badge v-if="countNonTerminees > 0" color="danger">{{ countNonTerminees }}</ion-badge>
        </ion-tab-button>

        <ion-tab-button tab="historique" href="/tabs/historique">
          <ion-icon :icon="analyticsOutline" />
          <ion-label>Stats</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profil" href="/tabs/profil">
          <ion-icon :icon="personCircleOutline" />
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge } from '@ionic/vue';
import { listOutline, personOutline, analyticsOutline, personCircleOutline } from 'ionicons/icons';
import { useMesTaches } from '@/composables/usePanier';

const { countNonTerminees } = useMesTaches();
</script>