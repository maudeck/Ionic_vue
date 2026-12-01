<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Panier</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" color="danger" @click="viderPanier" :disabled="nombreArticles === 0">
            Vider
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Panier vide -->
      <div v-if="nombreArticles === 0" class="ion-text-center ion-padding-top">
        <ion-icon :icon="cartOutline" size="large" color="medium" class="ion-mb-2" />
        <p class="ion-text-wrap">Votre panier est vide.</p>
        <ion-button expand="block" router-link="/tabs/menu" class="ion-mt-2">
          <ion-icon slot="start" :icon="restaurantOutline" />
          Voir le menu
        </ion-button>
      </div>

      <!-- Panier avec articles -->
      <div v-else>
        <ion-list>
          <ion-item v-for="ligne in lignes" :key="ligne.plat.id">
            <ion-label>
              <h2>{{ ligne.plat.nom }}</h2>
              <p>{{ formatAriary(ligne.plat.prix) }} × {{ ligne.quantite }}</p>
            </ion-label>
            <ion-button slot="end" fill="clear" @click="changerQuantite(ligne.plat.id, -1)">
              <ion-icon slot="icon-only" :icon="removeCircleOutline" />
            </ion-button>
            <ion-button slot="end" fill="clear" @click="changerQuantite(ligne.plat.id, +1)">
              <ion-icon slot="icon-only" :icon="addCircleOutline" />
            </ion-button>
          </ion-item>

          <!-- Total -->
          <ion-item lines="none" class="ion-text-end">
            <ion-label>
              <h2>Total : {{ formatAriary(total) }}</h2>
            </ion-label>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <ion-button expand="block" color="success" router-link="/tabs/commandes" :disabled="nombreArticles === 0">
            <ion-icon slot="start" :icon="cashOutline" />
            Commander
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon, IonList, IonItem, IonLabel, IonBadge } from '@ionic/vue';
import { restaurantOutline, cartOutline, addCircleOutline, removeCircleOutline, cashOutline } from 'ionicons/icons';
import { usePanier } from '@/composables/usePanier';
import { formatAriary } from '@/utils/format';

const { lignes, changerQuantite, vider, nombreArticles, total } = usePanier();

function viderPanier() {
  vider();
}
</script>