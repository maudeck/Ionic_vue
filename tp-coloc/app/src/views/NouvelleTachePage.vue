<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/taches" text="Annuler" />
        </ion-buttons>
        <ion-title>Nouvelle tâche</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="sauvegarder" :disabled="envoi || !formValide" color="success">
            <ion-spinner v-if="envoi" slot="start" />
            {{ envoi ? 'Création...' : 'Créer' }}
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form @submit.prevent="sauvegarder">
        <!-- Titre -->
        <ion-item>
          <ion-label position="floating">Titre *</ion-label>
          <ion-input v-model="form.titre" type="text" required maxlength="100" />
        </ion-item>

        <!-- Description -->
        <ion-item>
          <ion-label position="floating">Description</ion-label>
          <ion-textarea v-model="form.description" rows="3" maxlength="500" />
        </ion-item>

        <!-- Type -->
        <ion-item>
          <ion-label position="stacked">Type *</ion-label>
          <ion-select v-model="formTypeId" interface="action-sheet" required>
            <ion-select-option v-for="type in taskTypes" :key="type.id" :value="type.id">
              <ion-label>
                <ion-icon :icon="type.icone" :color="type.couleur" slot="start" />
                {{ type.nom }}
              </ion-label>
            </ion-select-option>
          </ion-select>
        </ion-item>

        <!-- Assigné -->
        <ion-item>
          <ion-label position="stacked">Assigné à *</ion-label>
          <ion-select v-model="formAssigneId" interface="action-sheet" required>
            <ion-select-option v-for="m in membres" :key="m.id" :value="m.id">
              <ion-label>
                <ion-avatar>
                  <div class="avatar-placeholder" :style="{ backgroundColor: m.couleur }">
                    {{ m.nom.charAt(0) }}
                  </div>
                </ion-avatar>
                {{ m.nom }}
              </ion-label>
            </ion-select-option>
          </ion-select>
        </ion-item>

        <!-- Fréquence -->
        <ion-item>
          <ion-label position="stacked">Fréquence</ion-label>
          <ion-select v-model="form.frequence" interface="action-sheet">
            <ion-select-option value="ponctuel">Ponctuel (une fois)</ion-select-option>
            <ion-select-option value="quotidien">Quotidien</ion-select-option>
            <ion-select-option value="hebdo">Hebdomadaire</ion-select-option>
            <ion-select-option value="mois">Mensuel</ion-select-option>
          </ion-select>
        </ion-item>

        <!-- Date d'échéance -->
        <ion-item v-if="form.frequence !== 'ponctuel'">
          <ion-label position="stacked">Première échéance</ion-label>
          <ion-datetime v-model="form.date_echeance" presentation="date" locale="fr-FR" />
        </ion-item>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, type Ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonItem, IonLabel,
  IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonDatetime, IonIcon,
} from '@ionic/vue';
import { addOutline } from 'ionicons/icons';
import { toastController } from '@ionic/vue';
import api from '@/services/api';
import type { NouvelleTache, TaskType, Membre } from '@/types/gargote';
import { useIonRouter } from '@ionic/vue';

// Type local pour le formulaire (accepte string pour les selects)
type NouvelleTacheForm = {
  titre: string;
  description: string;
  type_id: string | number;
  assigne_id: string | number;
  frequence: 'quotidien' | 'hebdo' | 'mois' | 'ponctuel';
  date_echeance: string | null;
};

const taskTypes = ref<TaskType[]>([]);
const membres = ref<Membre[]>([]);
const ionRouter = useIonRouter();

const form = ref<NouvelleTacheForm>({
  titre: '',
  description: '',
  type_id: '',
  assigne_id: '',
  frequence: 'ponctuel',
  date_echeance: new Date().toISOString().split('T')[0],
}) as Ref<NouvelleTacheForm>;

const envoi = ref(false);
const erreurChamps = ref<string | null>(null);

const formValide = computed(() => 
  form.value.titre.trim().length >= 3 &&
  Number(form.value.type_id) > 0 &&
  Number(form.value.assigne_id) > 0
);

// Computed pour les selects (gère la conversion string <-> number)
const formTypeId = computed({
  get() { return form.value.type_id; },
  set(val: string | number) { form.value.type_id = val; }
});

const formAssigneId = computed({
  get() { return form.value.assigne_id; },
  set(val: string | number) { form.value.assigne_id = val; }
});

async function chargerDonnees() {
  try {
    const [types, mbrs] = await Promise.all([
      api.getTaskTypes(),
      api.getMembres(),
    ]);
    taskTypes.value = types;
    membres.value = mbrs;
    
    // Défaut : premier type, premier membre
    if (!form.value.type_id && types.length > 0) form.value.type_id = types[0].id;
    if (!form.value.assigne_id && mbrs.length > 0) form.value.assigne_id = mbrs[0].id;
  } catch (e) {
    console.error('Erreur chargement:', e);
  }
}

// Remettre date à aujourd'hui si fréquence change vers ponctuel
watch(() => form.value.frequence, (newVal) => {
  if (newVal === 'ponctuel') {
    form.value.date_echeance = null;
  } else if (!form.value.date_echeance) {
    form.value.date_echeance = new Date().toISOString().split('T')[0];
  }
});

async function sauvegarder() {
  if (!formValide.value) {
    const toast = await toastController.create({
      message: 'Remplis tous les champs obligatoires',
      duration: 2000,
      position: 'top',
      color: 'danger',
    });
    await toast.present();
    return;
  }

  envoi.value = true;
  try {
    const payload: NouvelleTache = {
      titre: form.value.titre.trim(),
      description: form.value.description?.trim() || undefined,
      type_id: Number(form.value.type_id),
      assigne_id: Number(form.value.assigne_id),
      frequence: form.value.frequence,
      date_echeance: form.value.frequence !== 'ponctuel' ? form.value.date_echeance : undefined,
    };
    await api.creerTache(payload);
    
    const toast = await toastController.create({
      message: 'Tâche créée !',
      duration: 1500,
      position: 'top',
      color: 'success',
    });
    await toast.present();
    ionRouter.navigate('/tabs/taches', 'forward', 'replace');
  } catch (e) {
    console.error(e);
    const toast = await toastController.create({
      message: 'Erreur lors de la création',
      duration: 2000,
      position: 'top',
      color: 'danger',
    });
    await toast.present();
  } finally {
    envoi.value = false;
  }
}

onMounted(chargerDonnees);
</script>

<style scoped>
.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 1rem;
  font-weight: 600;
  color: white;
}
</style>