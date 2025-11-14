import Keycloak from 'keycloak-js';

const keycloakConfig = {
    url: import.meta.env.VITE_KC_HOST,
    realm: import.meta.env.VITE_KC_REALM,
    clientId: import.meta.env.VITE_KC_CLIENT,
};

export const keycloak = new Keycloak(keycloakConfig);

export async function initKeycloak(): Promise<boolean> {
    try {
        const authenticated = await keycloak.init({
            onLoad: 'login-required',
            checkLoginIframe: false,
        });

        if (authenticated) {
            setupTokenRefresh();
        }

        return authenticated;
    } catch (error) {
        console.error('Keycloak initialization failed:', error);
        return false;
    }
}

export function getUserEmail(): string | undefined {
    if (keycloak.authenticated && keycloak.tokenParsed) {
        return keycloak.tokenParsed.email as string | undefined;
    }
    return undefined;
}

export function logout(): void {
    keycloak.logout();
}

function setupTokenRefresh() {
    setInterval(() => {
        keycloak.updateToken(70).then(refreshed => {
        }).catch(() => {
            console.error('Failed to refresh token.');
        });
    }, 60000);
}
