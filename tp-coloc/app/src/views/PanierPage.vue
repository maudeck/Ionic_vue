<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Mes tâches</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" @click="ouvrirProfil">
            <ion-avatar>
              <img v-if="membreActuel?.avatar" :src="membreActuel.avatar" :alt="membreActuel.nom" />
              <div v-else class="avatar-placeholder" :style="{ backgroundColor: membreActuel?.couleur }">
                {{ membreActuel?.nom?.charAt(0) }}
              </div>
            </ion-avatar>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Résumé -->
      <div class="ion-mb-4">
        <ion-grid>
          <ion-row>
            <ion-col size="6">
              <ion-card>
                <ion-card-content class="ion-text-center">
                  <ion-icon :icon="checkmarkCircleOutline" size="large" color="success" />
                  <h2>{{ tachesTerminees.length }}</h2>
                  <p>Terminées</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
            <ion-col size="6">
              <ion-card>
                <ion-card-content class="ion-text-center">
                  <ion-icon :icon="timeOutline" size="large" color="warning" />
                  <h2>{{ tachesNonTerminees.length }}</h2>
                  <p>En cours</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>

      <!-- Onglets : À faire / Terminées -->
      <ion-segment v-model="ongletActif" class="ion-mb-4">
        <ion-segment-button value="afaire">
          <ion-label>À faire</ion-label>
        </ion-segment-button>
        <ion-segment-button value="terminees">
          <ion-label>Terminées</ion-label>
        </ion-segment-button>
      </ion-segment>

      <div v-if="ongletActif === 'afaire'">
        <ion-list v-if="tachesNonTerminees.length > 0">
          <ion-item v-for="tache in tachesNonTerminees" :key="tache.id" :router-link="`/tabs/taches/${tache.id}`">
            <ion-label>
              <h2>{{ tache.titre }}</h2>
              <p class="ion-mt-1">
                <ion-badge :color="tache.type?.couleur" v-if="tache.type">
                  <ion-icon :icon="tache.type.icone" slot="start" /> {{ tache.type.nom }}
                </ion-badge>
                <ion-badge color="medium" v-if="tache.assigne">
                  {{ tache.assigne.nom }}
                </ion-badge>
                <ion-badge :color="frequenceColor(tache.frequence)" v-if="tache.frequence !== 'ponctuel'">
                  {{ frequenceLabel(tache.frequence) }}
                </ion-badge>
              </p>
              <p v-if="tache.date_echeance" class="date-echeance">
                <ion-icon :icon="calendarOutline" size="small" :color="estEnRetard(tache.date_echeance) ? 'danger' : 'medium'" />
                {{ formatDate(tache.date_echeance) }}
                <ion-badge :color="estEnRetard(tache.date_echeance) ? 'danger' : 'success'" class="ion-ml-2">
                  {{ estEnRetard(tache.date_echeance) ? 'En retard' : 'À venir' }}
                </ion-badge>
              </p>
            </ion-label>
            <ion-button slot="end" fill="clear" @click.stop.prevent="terminerRapide(tache)" color="success">
              <ion-icon slot="icon-only" :icon="checkmarkCircleOutline" />
            </ion-button>
          </ion-item>
        </ion-list>
        <div v-else class="ion-padding ion-text-center">
          <ion-icon :icon="checkmarkDoneOutline" size="large" color="success" class="ion-mb-2" />
          <p>Toutes tes tâches sont terminées ! 🎉</p>
        </div>
      </div>

      <div v-else>
        <ion-list v-if="tachesTerminees.length > 0">
          <ion-item v-for="tache in tachesTerminees" :key="tache.id" :router-link="`/tabs/taches/${tache.id}`">
            <ion-label>
              <h2>{{ tache.titre }}</h2>
              <p class="ion-mt-1">
                <ion-badge :color="tache.type?.couleur" v-if="tache.type">
                  <ion-icon :icon="tache.type.icone" slot="start" /> {{ tache.type.nom }}
                </ion-badge>
              </p>
              <p class="ion-text-wrap">{{ tache.description || 'Pas de description' }}</p>
            </ion-label>
            <ion-button slot="end" fill="clear" @click.stop.prevent="retermer(tache)" color="medium">
              <ion-icon slot="icon-only" :icon="refreshOutline" />
            </ion-button>
          </ion-item>
        </ion-list>
        <div v-else class="ion-padding ion-text-center">
          <ion-icon :icon="timeOutline" size="large" color="medium" class="ion-mb-2" />
          <p>Aucune tâche terminée pour l'instant</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { onIonViewWillEnter } from '@ionic/vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSpinner, IonBadge,
  IonRefresher, IonRefresherContent, IonIcon, IonSegment,
  IonSegmentButton, IonGrid, IonRow, IonCol, IonCard,
  IonCardContent, IonFab, IonFabButton,
} from '@ionic/vue';
import { checkmarkCircleOutline, refreshOutline, calendarOutline, timeOutline, checkmarkDoneOutline } from 'ionicons/icons';
import { toastController } from '@ionic/vue';
import { useMesTaches } from '@/composables/usePanier';
import { formatDate } from '@/utils/format';
import type { Tache } from '@/types/gargote';
import { useIonRouter } from '@ionic/vue';

const { mesTaches, tachesNonTerminees, tachesTerminees, membreActuel, chargerMesTaches, basculerTerminee } = useMesTaches();
const ionRouter = useIonRouter();

const chargement = ref(true);
const ongletActif = ref('afaire');

async function charger() {
  chargement.value = true;
  try {
    await chargerMesTaches();
  } catch (e) {
    console.error('Erreur chargement:', e);
  } finally {
    chargement.value = false;
  }
}

async function rafraichir(event: RefresherCustomEvent) {
  await charger();
  event.target.complete();
}

async function terminerRapide(tache: Tache) {
  try {
    await basculerTerminee(tache, true, 15); // 15 min par défaut pour action rapide
    const toast = await toastController.create({
      message: 'Tâche terminée !',
      duration: 1000,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();
  } catch (e) {
    console.error(e);
  }
}

async function retermer(tache: Tache) {
  try {
    await basculerTerminee(tache, false);
    const toast = await toastController.create({
      message: 'Tâche remise à faire',
      duration: 1000,
      position: 'bottom',
      color: 'secondary',
    });
    await toast.present();
  } catch (e) {
    console.error(e);
  }
}

function frequenceLabel(f: string): string {
  const labels: Record<string, string> = {
    quotidien: 'Quotidien',
    hebdo: 'Hebdo',
    mois: 'Mensuel',
  };
  return labels[f] || f;
}

function frequenceColor(f: string): string {
  const colors: Record<string, string> = {
    quotidien: 'primary',
    hebdo: 'secondary',
    mois: 'warning',
  };
  return colors[f] || 'medium';
}

function estEnRetard(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const echeance = new Date(dateStr);
  echeance.setHours(0, 0, 0, 0);
  return echeance < today;
}

function ouvrirProfil() {
  ionRouter.navigate('/tabs/profil');
}

onMounted(charger);
onIonViewWillEnter(charger);
</script>

<style scoped>
.date-echeance {
  font-size: 0.8rem;
  color: var(--ion-color-medium);
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>