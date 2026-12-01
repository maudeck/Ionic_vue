<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/taches" text="Tâches" />
        </ion-buttons>
        <ion-title>{{ tache?.titre }}</ion-title>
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
          <ion-card-subtitle v-if="tacheData.type">
            <ion-badge :color="tacheData.type.couleur">
              <ion-icon :icon="tacheData.type.icone" slot="start" />
              {{ tacheData.type.nom }}
            </ion-badge>
          </ion-card-subtitle>
          <ion-card-title>{{ tacheData.titre }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p v-if="tacheData.description">{{ tacheData.description }}</p>
          
          <div class="tache-details">
            <div class="detail-row" v-if="tacheData.assigne">
              <ion-icon :icon="personOutline" color="medium" />
              <span>Assigné à : <strong>{{ tacheData.assigne.nom }}</strong></span>
            </div>
            
            <div class="detail-row" v-if="tacheData.frequence !== 'ponctuel'">
              <ion-icon :icon="repeatOutline" color="medium" />
              <span>Répétition : <strong>{{ frequenceLabel(tacheData.frequence) }}</strong></span>
            </div>
            
            <div class="detail-row" v-if="tacheData.date_echeance">
              <ion-icon :icon="calendarOutline" :color="estEnRetard(tacheData.date_echeance) ? 'danger' : 'medium'" />
              <span>Échéance : <strong>{{ formatDate(tacheData.date_echeance) }}</strong></span>
              <ion-badge :color="estEnRetard(tacheData.date_echeance) ? 'danger' : 'success'" v-if="!tacheData.terminee" class="ion-ml-2">
                {{ estEnRetard(tacheData.date_echeance) ? 'En retard' : 'À venir' }}
              </ion-badge>
            </div>
            
            <div class="detail-row">
              <ion-icon :icon="timeOutline" color="medium" />
              <span>Créée le : <strong>{{ formatDate(tacheData.created_at) }}</strong></span>
            </div>
          </div>
          
          <div class="ion-mt-3">
            <ion-button expand="block" class="ion-mb-2" :disabled="tacheData.terminee" @click="basculerTerminee" color="success">
              <ion-icon slot="start" :icon="checkmarkCircleOutline" />
              {{ tacheData.terminee ? 'Marquer comme non terminée' : 'Terminer la tâche' }}
            </ion-button>
            
            <ion-button expand="block" fill="outline" color="danger" @click="supprimerTache">
              <ion-icon slot="start" :icon="trashOutline" />
              Supprimer
            </ion-button>
            
            <ion-button expand="block" fill="outline" @click="modifierAssigne" color="primary">
              <ion-icon slot="start" :icon="peopleOutline" />
              Réassigner
            </ion-button>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { shallowRef, ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useIonRouter } from '@ionic/vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonSpinner, IonText, IonButton,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonCardContent, IonBadge,
} from '@ionic/vue';
import { alertController, toastController } from '@ionic/vue';
import { useMesTaches } from '@/composables/usePanier';
import { useFavoris, estFavori, basculerFavori } from '@/composables/useFavoris';
import api from '@/services/api';
import { formatDate } from '@/utils/format';
import type { Tache, Membre, TachePatch } from '@/types/gargote';
import { checkmarkCircleOutline, refreshOutline, trashOutline, peopleOutline, calendarOutline, personOutline, repeatOutline, timeOutline } from 'ionicons/icons';

const { mesTaches, membreActuel, basculerTerminee: basculerTache, supprimerTache: supprimer } = useMesTaches();
const { estFavori: estFavoriFn, basculerFavori: basculerFavoriFn } = useFavoris();
const ionRouter = useIonRouter();

const route = useRoute();
const tache = shallowRef<Tache | null>(null);
const chargement = ref(true);
const erreur = ref<string | null>(null);

// Pour le template : computed qui retourne la tâche non-null quand chargée
const tacheData = computed(() => tache.value!);

async function charger() {
  chargement.value = true;
  erreur.value = null;
  try {
    const id = Number(route.params.id);
    tache.value = await api.getTache(id);
  } catch (e) {
    if (e instanceof Error && 'statut' in e && (e as any).statut === 404) {
      erreur.value = 'Cette tâche n\'existe pas.';
    } else {
      erreur.value = "Impossible de charger la tâche.";
    }
    console.error(e);
  } finally {
    chargement.value = false;
  }
}

async function basculerTerminee() {
  if (!tache.value) return;
  const nouvelleValeur = !tache.value.terminee;
  let duree: number | undefined;
  
  if (nouvelleValeur) {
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
    if (role !== 'confirm' || !data?.values?.duree) return;
    duree = Number(data.values.duree);
  }
  
  try {
    const miseAJour: TachePatch = { terminee: nouvelleValeur, duree_minutes: duree };
    const tacheMaj = await api.patchTache(tache.value.id, miseAJour);
    tache.value = tacheMaj;
    const toast = await toastController.create({
      message: nouvelleValeur ? 'Tâche terminée !' : 'Tâche réouverte',
      duration: 1500,
      position: 'top',
      color: 'success',
    });
    await toast.present();
  } catch (e) {
    console.error(e);
    const toast = await toastController.create({
      message: 'Erreur lors de la mise à jour',
      duration: 2000,
      position: 'top',
      color: 'danger',
    });
    await toast.present();
  }
}

async function supprimerTache() {
  if (!tache.value) return;
  const alerte = await alertController.create({
    header: 'Supprimer la tâche',
    message: `Es-tu sûr de vouloir supprimer « ${tache.value.titre} » ?`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive' },
    ],
  });
  await alerte.present();
  const { role } = await alerte.onDidDismiss();
  if (role === 'destructive') {
    try {
      await supprimer(tache.value);
      const toast = await toastController.create({
        message: 'Tâche supprimée',
        duration: 1500,
        position: 'top',
        color: 'success',
      });
      await toast.present();
      ionRouter.back();
    } catch (e) {
      console.error(e);
      const toast = await toastController.create({
        message: 'Erreur lors de la suppression',
        duration: 2000,
        position: 'top',
        color: 'danger',
      });
      await toast.present();
    }
  }
}

async function modifierAssigne() {
  if (!tache.value) return;
  const membres = await api.getMembres();
  const alerte = await alertController.create({
    header: 'Réassigner la tâche',
    message: 'À qui veux-tu l\'assigner ?',
    inputs: membres.map(m => ({
      name: 'assigne_id',
      type: 'radio',
      label: m.nom,
      value: m.id,
      checked: m.id === tache.value?.assigne_id,
    })),
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Valider', role: 'confirm' },
    ],
  });
  await alerte.present();
  const { role, data } = await alerte.onDidDismiss();
  if (role === 'confirm' && data?.values?.assigne_id) {
    try {
      const tacheMaj = await api.patchTache(tache.value.id, { assigne_id: Number(data.values.assigne_id) });
      tache.value = tacheMaj;
      const toast = await toastController.create({
        message: 'Tâche réassignée',
        duration: 1500,
        position: 'top',
        color: 'success',
      });
      await toast.present();
    } catch (e) {
      console.error(e);
      const toast = await toastController.create({
        message: 'Erreur lors de la réassignation',
        duration: 2000,
        position: 'top',
        color: 'danger',
      });
      await toast.present();
    }
  }
}

function frequenceLabel(f: string): string {
  const labels: Record<string, string> = {
    quotidien: 'Quotidien',
    hebdo: 'Hebdomadaire',
    mois: 'Mensuel',
  };
  return labels[f] || f;
}

function estEnRetard(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const echeance = new Date(dateStr);
  echeance.setHours(0, 0, 0, 0);
  return echeance < today;
}

onMounted(charger);
</script>

<style scoped>
.tache-details {
  margin-top: 16px;
}
.detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 0.9rem;
}
</style>