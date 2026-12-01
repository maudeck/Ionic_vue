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
              <p>{{ formatAriary(Number(ligne.plat.prix)) }} × {{ ligne.quantite }}</p>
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

        <!-- Formulaire commande -->
        <div class="ion-padding-top">
          <ion-input
            v-model="table"
            type="number"
            label="Numéro de table"
            label-placement="floating"
            fill="outline"
            :class="{ 'ion-invalid ion-touched': erreurTable }"
            :error-text="erreurTable"
            @input="erreurTable = ''"
          />
          <ion-button
            expand="block"
            class="ion-margin-top"
            color="success"
            :disabled="envoi"
            @click="confirmer"
          >
            <ion-icon v-if="!envoi" slot="start" :icon="cashOutline" />
            <ion-spinner v-else slot="start" />
            {{ envoi ? 'Envoi...' : 'Envoyer la commande' }}
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonInput, IonSpinner,
} from '@ionic/vue';
import { restaurantOutline, cartOutline, addCircleOutline, removeCircleOutline, cashOutline } from 'ionicons/icons';
import { alertController, loadingController, toastController } from '@ionic/vue';
import { useIonRouter } from '@ionic/vue';
import { usePanier } from '@/composables/usePanier';
import api, { ErreurApi } from '@/services/api';
import { formatAriary } from '@/utils/format';

const { lignes, changerQuantite, vider, nombreArticles, total } = usePanier();
const ionRouter = useIonRouter();

const table = ref('');
const envoi = ref(false);
const erreurTable = ref('');

function viderPanier() {
  vider();
}

async function confirmer() {
  // Validation locale
  const tableNum = Number(table.value);
  if (!tableNum || tableNum < 1 || tableNum > 20) {
    erreurTable.value = 'Le numéro de table doit être entre 1 et 20.';
    return;
  }

  const alerte = await alertController.create({
    header: 'Confirmer la commande',
    message: `Table ${tableNum} : ${formatAriary(total.value)}`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Envoyer', role: 'confirm' },
    ],
  });
  await alerte.present();
  const { role } = await alerte.onDidDismiss();
  if (role === 'confirm') await envoyer(tableNum);
}

async function envoyer(tableNum: number) {
  const loading = await loadingController.create({
    message: 'Envoi de la commande...',
    spinner: 'crescent',
  });
  await loading.present();

  try {
    const corps = {
      table: tableNum,
      lignes: lignes.value.map(l => ({ plat_id: l.plat.id, quantite: l.quantite })),
    };
    const commande = await api.creerCommande(corps);

    // Succès
    vider();
    table.value = '';
    const toast = await toastController.create({
      message: `Commande n°${commande.id} envoyée`,
      duration: 2000,
      position: 'top',
      color: 'success',
    });
    await toast.present();
    ionRouter.navigate('/tabs/commandes', 'forward', 'replace');
  } catch (e) {
    if (e instanceof ErreurApi && e.statut === 422 && e.details?.table) {
      erreurTable.value = e.details.table;
    } else {
      const toast = await toastController.create({
        message: e instanceof Error ? e.message : 'Erreur inconnue',
        duration: 3000,
        position: 'top',
        color: 'danger',
      });
      await toast.present();
    }
  } finally {
    await loading.dismiss();
  }
}
</script>