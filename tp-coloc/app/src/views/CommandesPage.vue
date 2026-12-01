<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Historique & Stats</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <!-- Stats globales -->
      <div v-else class="ion-padding">
        <ion-card>
          <ion-card-header>
            <ion-card-title>Statistiques globales</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col size="6" class="ion-text-center">
                  <h2>{{ stats?.total || 0 }}</h2>
                  <p>Tâches terminées</p>
                </ion-col>
                <ion-col size="6" class="ion-text-center">
                  <h2>{{ stats?.parMembre?.reduce((sum, m) => sum + m.duree_totale, 0) || 0 }} min</h2>
                  <p>Temps total</p>
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>

        <!-- Par membre -->
        <ion-card class="ion-mt-4">
          <ion-card-header>
            <ion-card-title>Par colocataire</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list lines="full">
              <ion-item v-for="m in stats?.parMembre || []" :key="m.membre.id">
                <ion-avatar slot="start">
                  <div class="avatar-placeholder" :style="{ backgroundColor: m.membre.couleur }">
                    {{ m.membre.nom.charAt(0) }}
                  </div>
                </ion-avatar>
                <ion-label>
                  <h2>{{ m.membre.nom }}</h2>
                  <p>{{ m.count }} tâches • {{ m.duree_totale }} min</p>
                </ion-label>
                <ion-badge color="primary" slot="end">{{ m.duree_totale }} min</ion-badge>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- Par type -->
        <ion-card class="ion-mt-4">
          <ion-card-header>
            <ion-card-title>Par type de tâche</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list lines="full">
              <ion-item v-for="t in stats?.parType || []" :key="t.type.id">
                <ion-icon slot="start" :icon="t.type.icone" :color="t.type.couleur" />
                <ion-label>
                  <h2>{{ t.type.nom }}</h2>
                  <p>{{ t.count }} tâches</p>
                </ion-label>
                <ion-badge :color="t.type.couleur" slot="end">{{ t.count }}</ion-badge>
              </ion-item>
            </ion-list>
          </ion-card-content        </ion-card>

        <!-- Historique détaillé -->
        <ion-card class="ion-mt-4">
          <ion-card-header>
            <ion-card-title>Historique récent</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list lines="full" v-if="historique.length > 0">
              <ion-item v-for="h in historique.slice(0, 20)" :key="h.id">
                <ion-icon slot="start" :icon="checkmarkCircleOutline" color="success" />
                <ion-label>
                  <h2>{{ h.titre }}</h2>
                  <p>
                    <ion-badge :color="getTypeColor(h.type_nom)">{{ h.type_nom }}</ion-badge>
                    <span class="ion-ml-2">{{ h.assigne_nom }}</span>
                    <span class="ion-ml-2">{{ formatDate(h.terminee_le) }}</span>
                  </p>
                  <p v-if="h.duree_minutes" class="ion-text-end">
                    <ion-icon :icon="timeOutline" size="small" /> {{ h.duree_minutes }} min
                  </p>
                </ion-label>
              </ion-item>
            </ion-list>
            <div v-else class="ion-padding ion-text-center">
              <p>Aucune tâche terminée pour l'instant</p>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSpinner, IonBadge,
  IonRefresher, IonRefresherContent, IonIcon, IonCard,
  IonCardHeader, IonCardTitle, IonCardContent, IonGrid,
  IonRow, IonCol, IonAvatar,
} from '@ionic/vue';
import { checkmarkCircleOutline, timeOutline } from 'ionicons/icons';
import api from '@/services/api';
import { formatDate } from '@/utils/format';
import type { Stats } from '@/types/gargote';
import { onIonViewWillEnter } from '@ionic/vue';

const historique = ref<Array<{ id: number; tache_id: number; titre: string; assigne_id: number; assigne_nom: string; type_nom: string; terminee_le: string; duree_minutes: number | null }>>([]);
const stats = ref<Stats | null>(null);
const chargement = ref(true);

async function charger() {
  chargement.value = true;
  try {
    const [hist, st] = await Promise.all([
      api.getHistorique(),
      api.getStats(),
    ]);
    historique.value = hist;
    stats.value = st;
  } catch (e) {
    console.error('Erreur chargement historique/stats:', e);
  } finally {
    chargement.value = false;
  }
}

async function rafraichir(event: RefresherCustomEvent) {
  await charger();
  event.target.complete();
}

function getTypeColor(typeNom: string): string {
  const colors: Record<string, string> = {
    'Ménage': 'primary',
    'Courses': 'secondary',
    'Factures': 'danger',
    'Entretien': 'warning',
    'Autre': 'medium',
  };
  return colors[typeNom] || 'medium';
}

onMounted(charger);
onIonViewWillEnter(charger);
</script>