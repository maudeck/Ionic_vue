<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="!membreActuel" class="ion-text-center ion-padding-top">
        <ion-icon :icon="personOutline" size="large" color="medium" class="ion-mb-2" />
        <p>Non connecté</p>
        <ion-button expand="block" @click="changerMembre" class="ion-mt-2" color="primary">
          <ion-icon slot="start" :icon="logInOutline" />
          Se connecter
        </ion-button>
      </div>

      <div v-else>
        <!-- Avatar et infos -->
        <div class="ion-text-center ion-padding-top ion-mb-4">
          <ion-avatar size="x-large">
            <div class="avatar-placeholder" :style="{ backgroundColor: membreActuel.couleur }">
              {{ membreActuel.nom.charAt(0) }}
            </div>
          </ion-avatar>
          <h2 class="ion-mt-2 ion-mb-1">{{ membreActuel.nom }}</h2>
          <p color="medium">Colocataire</p>
        </div>

        <!-- Stats rapides -->
        <ion-card class="ion-mb-4">
          <ion-card-header>
            <ion-card-title>Mes stats</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col size="6" class="ion-text-center">
                  <h2>{{ tachesNonTerminees.length }}</h2>
                  <p>À faire</p>
                </ion-col>
                <ion-col size="6" class="ion-text-center">
                  <h2>{{ tachesTerminees.length }}</h2>
                  <p>Terminées</p>
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>

        <!-- Changer de membre -->
        <ion-card class="ion-mb-4">
          <ion-card-header>
            <ion-card-title>Changer de profil</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list lines="full">
              <ion-item v-for="m in membres" :key="m.id" button @click="selectionnerMembre(m)">
                <ion-avatar slot="start">
                  <div class="avatar-placeholder" :style="{ backgroundColor: m.couleur }">
                    {{ m.nom.charAt(0) }}
                  </div>
                </ion-avatar>
                <ion-label>
                  <h2>{{ m.nom }}</h2>
                  <p v-if="m.id === membreActuel?.id" color="success">Actuel</p>
                </ion-label>
                <ion-icon slot="end" :icon="m.id === membreActuel?.id ? 'checkmarkCircle' : 'radioButtonOff'" color="primary" v-if="m.id === membreActuel?.id" />
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- Déconnexion -->
        <ion-button expand="block" color="danger" @click="deconnecter" class="ion-mt-4">
          <ion-icon slot="start" :icon="logOutOutline" />
          Se déconnecter
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { onIonViewWillEnter } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol,
  IonAvatar, IonButton, IonIcon, IonBadge,
} from '@ionic/vue';
import { personOutline, logInOutline, logOutOutline, checkmarkCircle, radioButtonOff } from 'ionicons/icons';
import { toastController } from '@ionic/vue';
import { useMesTaches, definirMembreActuel, deconnecter } from '@/composables/usePanier';
import api from '@/services/api';
import type { Membre, Tache } from '@/types/gargote';
import { useIonRouter } from '@ionic/vue';

const { mesTaches, tachesNonTerminees, tachesTerminees, membreActuel, definirMembreActuel: setMembre, deconnecter: logout, chargerMesTaches } = useMesTaches();
const ionRouter = useIonRouter();

const membres = ref<Membre[]>([]);

async function chargerMembres() {
  try {
    membres.value = await api.getMembres();
  } catch (e) {
    console.error('Erreur chargement membres:', e);
  }
}

async function selectionnerMembre(m: Membre) {
  setMembre(m);
  await chargerMesTaches();
  const toast = await toastController.create({
    message: `Connecté en tant que ${m.nom}`,
    duration: 1500,
    position: 'bottom',
    color: 'success',
  });
  await toast.present();
}

async function changerMembre() {
  // Naviguer vers la liste des membres ou ouvrir un modal
  // Pour l'instant on fait rien, le choix se fait dans la liste
}

onMounted(async () => {
  await chargerMembres();
  if (!membreActuel.value && membres.value.length > 0) {
    setMembre(membres.value[0]);
  }
  await chargerMesTaches();
});

onIonViewWillEnter(async () => {
  await chargerMesTaches();
});
</script>

<style scoped>
.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
}
</style>