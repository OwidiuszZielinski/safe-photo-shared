import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from "@/views/Dashboard.vue";
import { keycloak } from '@/utils/keycloak';

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'dashboard',
            component: Dashboard,
            meta: { requiresAuth: true }
        },
    ],
})

router.beforeEach((to, from, next) => {

    const hasKeycloakHashParams =
        to.hash &&
        (to.hash.includes('code=') || to.hash.includes('session_state=') || to.hash.includes('state='));

    if (hasKeycloakHashParams) {
        const cleanPath = to.path;
        window.history.replaceState({}, document.title, cleanPath);
        return next(cleanPath);
    }

    if (to.meta.requiresAuth) {

        if (keycloak.authenticated) {
            next();
        } else {
            keycloak.login();
        }
    } else {
        next();
    }
});

export default router
