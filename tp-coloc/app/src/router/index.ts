import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TabsPage from '@/views/TabsPage.vue';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/taches' },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      { path: '', redirect: '/tabs/taches' },
      { path: 'taches', component: () => import('@/views/MenuPage.vue') },
      { path: 'taches/:id', component: () => import('@/views/PlatDetailPage.vue') },
      { path: 'mes-taches', component: () => import('@/views/PanierPage.vue') },
      { path: 'historique', component: () => import('@/views/CommandesPage.vue') },
      { path: 'profil', component: () => import('@/views/ProfilPage.vue') },
      { path: 'nouvelle-tache', component: () => import('@/views/NouvelleTachePage.vue') },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;