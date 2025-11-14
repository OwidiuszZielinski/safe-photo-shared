import './style.css'
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { keycloak, initKeycloak } from './utils/keycloak';

const mountApp = () => {
    const app = createApp(App);
    app.use(createPinia());
    app.config.globalProperties.$keycloak = keycloak;
    app.use(router);
    app.mount('#app');
};

initKeycloak().then(isAuthenticated => {
    if (isAuthenticated) {
        mountApp();
    } else {
        const container = document.getElementById('app');
        if (container) {
            container.innerHTML = '<div style="padding: 50px; text-align: center; font-family: sans-serif; color: #ef4444;">Authentication failed. Please check your network or Keycloak server configuration and try reloading the page.</div>';
        }
    }
});
