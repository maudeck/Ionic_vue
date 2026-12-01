<template>
  <!-- ion-page : l'enveloppe obligatoire de chaque page -->
  <ion-page>
    <!-- En-tête fixe en haut de l'écran -->
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Mes tâches</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="ouvrirProfil" fill="clear">
            <ion-avatar>
              <img v-if="membreActuel?.avatar" :src="membreActuel.avatar" :alt="membreActuel.nom" />
              <div v-else class="avatar-placeholder" :style="{ backgroundColor: membreActuel?.couleur }">
                {{ membreActuel?.nom?.charAt(0) }}
              </div>
            </ion-avatar>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>

      <!-- Recherche -->
      <ion-toolbar>
        <ion-searchbar v-model="recherche" placeholder="Rechercher une tâche" :debounce="250" />
      </ion-toolbar>

      <!-- Filtres : Favoris + Types -->
      <ion-toolbar>
        <ion-segment v-model="filtreActif" scrollable @ion-change="chargerTaches">
          <ion-segment-button value="toutes">
            <ion-label>Toutes</ion-label>
          </ion-segment-button>
          <ion-segment-button value="favorites">
            <ion-icon slot="icon-only" :icon="heartOutline" />
            <ion-label>Favorites</ion-label>
          </ion-segment-button>
          <ion-segment-button v-for="type in taskTypes" :key="type.id" :value="String(type.id)">
            <ion-icon :icon="type.icone" :color="type.couleur" />
            <ion-label>{{ type.nom }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <!-- Zone qui défile -->
    <ion-content>
      <!-- Tirer pour rafraîchir -->
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Chargement -->
      <div v-if="chargement" class="ion-text-center ion-padding">
        <ion-spinner />
      </div>

      <!-- Erreur -->
      <div v-else-if="erreur" class="ion-padding">
        <ion-text color="danger">
          <p>{{ erreur }}</p>
        </ion-text>
        <ion-button expand="block" @click="chargerTaches">Réessayer</ion-button>
      </div>

      <!-- Liste des tâches -->
      <ion-list v-else>
        <ion-item
          v-for="tache in tachesFiltrees"
          :key="tache.id"
          :router-link="`/tabs/taches/${tache.id}`"
          :class="{ 'tache-terminee': tache.terminee }"
        >
          <ion-label>
            <h2>{{ tache.titre }}</h2>
            <p v-if="tache.description">{{ tache.description }}</p>
            <div class="tache-meta">
              <ion-badge :color="tache.type?.couleur" v-if="tache.type">
                <ion-icon :icon="tache.type.icone" slot="start" />
                {{ tache.type.nom }}
              </ion-badge>
              <ion-badge color="medium" v-if="tache.assigne">
                <ion-avatar size="small">
                  <ion-icon :icon="personOutline" />
                </ion-avatar>
                {{ tache.assigne.nom }}
              </ion-badge>
              <ion-badge :color="frequenceColor(tache.frequence)" v-if="tache.frequence !== 'ponctuel'">
                {{ frequenceLabel(tache.frequence) }}
              </ion-badge>
            </div>
            <p v-if="tache.date_echeance" class="date-echeance">
              <ion-icon :icon="calendarOutline" size="small" />
              Échéance : {{ formatDate(tache.date_echeance) }}
              <ion-badge :color="estEnRetard(tache.date_echeance) ? 'danger' : 'success'" v-if="!tache.terminee">
                {{ estEnRetard(tache.date_echeance) ? 'En retard' : 'À venir' }}
              </ion-badge>
            </p>
          </ion-label>
          <!-- Actions rapides -->
          <ion-button slot="end" fill="clear" @click.stop.prevent="basculerTermineeAction(tache)" :disabled="tache.terminee">
            <ion-icon slot="icon-only" :icon="tache.terminee ? 'refreshOutline' : 'checkmarkCircleOutline'" :color="tache.terminee ? 'medium' : 'success'" />
          </ion-button>
          <ion-button slot="end" fill="clear" @click.stop.prevent="basculerFavoriAction(tache)">
            <ion-icon slot="icon-only" :icon="estFavori(tache.id) ? 'heart' : 'heartOutline'" color="danger" />
          </ion-button>
        </ion-item>

        <!-- Message si aucune tâche -->
        <div v-if="tachesFiltrees.length === 0 && !chargement && !erreur" class="ion-padding ion-text-center">
          <ion-icon :icon="filtreActif === 'favorites' ? 'heartOutline' : 'checkmarkDoneOutline'" size="large" color="medium" class="ion-mb-2" />
          <p>{{ filtreActif === 'favorites' ? 'Aucune tâche favorite' : 'Aucune tâche pour ce filtre' }}</p>
        </div>
      </ion-list>
      
      <!-- Bouton ajouter tâche (FAB) -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button @click="ouvrirNouvelleTache" color="primary">
          <ion-icon :icon="addOutline" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { onIonViewWillEnter } from '@ionic/vue';
import type { RefresherCustomEvent } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSpinner, IonText, IonButton,
  IonSearchbar, IonSegment, IonSegmentButton, IonBadge,
  IonRefresher, IonRefresherContent, IonIcon, IonAvatar,
  IonFab, IonFabButton, IonButtons,
} from '@ionic/vue';
import { addOutline, heart, heartOutline, checkmarkCircleOutline, refreshOutline, calendarOutline, personOutline } from 'ionicons/icons';
import { toastController, alertController } from '@ionic/vue';
import { useMesTaches, chargerMesTaches, definirMembreActuel } from '@/composables/usePanier';
import { useFavoris, estFavori, basculerFavori } from '@/composables/useFavoris';
import api from '@/services/api';
import { formatDate } from '@/utils/format';
import type { Tache, TaskType, Membre } from '@/types/gargote';
import { useIonRouter } from '@ionic/vue';

const { mesTaches, tachesNonTerminees, membreActuel, chargerMesTaches: loadTaches, basculerTerminee } = useMesTaches();
const { estFavori: estFavoriFn, basculerFavori: basculerFavoriFn } = useFavoris();
const ionRouter = useIonRouter();

const taskTypes = ref<TaskType[]>([]);
const chargement = ref(true);
const erreur = ref<string | null>(null);
const recherche = ref('');
const filtreActif = ref('toutes'); // 'toutes', 'favorites', ou type_id en string

// Filtre combiné
const tachesFiltrees = computed(() => {
  let result = filtreActif.value === 'favorites'
    ? mesTaches.value.filter(t => estFavoriFn(t.id))
    : mesTaches.value;

  // Filtre par type
  if (filtreActif.value !== 'toutes' && filtreActif.value !== 'favorites') {
    const typeId = Number(filtreActif.value);
    result = result.filter(t => t.type_id === typeId);
  }

  // Recherche
  if (recherche.value.trim()) {
    const terme = recherche.value.toLowerCase().trim();
    result = result.filter(t =>
      t.titre.toLowerCase().includes(terme) ||
      (t.description && t.description.toLowerCase().includes(terme))
    );
  }

  return result;
});

async function chargerTypes() {
  try {
    taskTypes.value = await api.getTaskTypes();
  } catch (e) {
    console.error('Erreur chargement types:', e);
  }
}

async function chargerMembres() {
  try {
    const membres = await api.getMembres();
    // Pour la démo, on prend le premier membre si aucun n'est défini
    if (!membreActuel.value && membres.length > 0) {
      definirMembreActuel(membres[0]);
    }
  } catch (e) {
    console.error('Erreur chargement membres:', e);
  }
}

async function chargerTaches() {
  if (!membreActuel.value) return;
  
  chargement.value = true;
  erreur.value = null;
  try {
    await loadTaches();
  } catch (e) {
    erreur.value = "Impossible de charger les tâches.";
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

async function rafraichir(event: RefresherCustomEvent) {
  await Promise.all([chargerTypes(), chargerMembres(), chargerTaches()]);
  event.target.complete();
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

async function basculerTermineeAction(tache: Tache) {
  if (!tache.terminee) {
    const alerte = await alertController.create({
      header: 'Terminer la tâche',
      message: 'Combien de temps as-tu mis (en minutes) ?',
      inputs: [
        { name: 'duree', type: 'number', placeholder: 'Durée (min)', value: 15, min: 1, max: 480 },
      ],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Valider', role: 'confirm' },
      ],
    });
    await alerte.present();
    const { role, data } = await alerte.onDidDismiss();
    if (role === 'confirm' && data?.values?.duree) {
      await basculerTerminee(tache, true, Number(data.values.duree));
    }
  } else {
    await basculerTerminee(tache, false);
  }
}

async function basculerFavoriAction(tache: Tache) {
  basculerFavoriFn(tache.id);
  const toast = await toastController.create({
    message: estFavoriFn(tache.id) ? 'Ajouté aux favorites' : 'Retiré des favorites',
    duration: 1000,
    position: 'bottom',
    color: 'secondary',
  });
  await toast.present();
}

function ouvrirProfil() {
  ionRouter.navigate('/tabs/profil');
}

function ouvrirNouvelleTache() {
  ionRouter.navigate('/tabs/nouvelle-tache');
}

onMounted(async () => {
  await Promise.all([chargerTypes(), chargerMembres()]);
  await chargerTaches();
});

onIonViewWillEnter(chargerTaches);
</script>

<style scoped>
.tache-terminee {
  opacity: 0.6;
}
.tache-terminee ion-label h2 {
  text-decoration: line-through;
}
.tache-meta {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  margin-top: 4px;
}
.date-echeance {
  font-size: 0.8rem;
  color: var(--ion-color-medium);
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
}
</style>