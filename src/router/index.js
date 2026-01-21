import { createRouter, createWebHistory } from 'vue-router'
import CapturePage from '../pages/CapturePage.vue'
import EditPage from '../pages/EditPage.vue'

const routes = [
  { path: '/', name: 'capture', component: CapturePage },
  { path: '/edit', name: 'edit', component: EditPage },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
