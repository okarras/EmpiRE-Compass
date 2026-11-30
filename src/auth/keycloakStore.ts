/**
 * Global store for Keycloak instance
 * This allows non-React code (like services) to access the Keycloak instance
 */

import type Keycloak from 'keycloak-js';

declare global {
  interface Window {
    keycloak?: Keycloak | null;
  }
}

let keycloakInstance: Keycloak | null = null;

export const setKeycloakInstance = (instance: Keycloak | null) => {
  keycloakInstance = instance;
  // Also set on window for backward compatibility
  if (typeof window !== 'undefined') {
    window.keycloak = instance;
  }
};

export const getKeycloakInstance = (): Keycloak | null => {
  // Try to get from store first
  if (keycloakInstance) {
    return keycloakInstance;
  }

  // Fallback to window.keycloak (for backward compatibility)
  if (typeof window !== 'undefined' && window.keycloak) {
    return window.keycloak;
  }

  return null;
};

export const getKeycloakToken = (): string | null => {
  const keycloak = getKeycloakInstance();

  if (!keycloak) {
    return null;
  }

  try {
    if (keycloak.token) {
      if (keycloak.isTokenExpired && keycloak.isTokenExpired()) {
        // Try to refresh token
        if (keycloak.updateToken) {
          keycloak.updateToken(30).catch((err: Error) => {
            console.warn('Failed to refresh expired token:', err);
          });
        }
        // Return token anyway - backend will handle expiration
        return keycloak.token;
      }
      return keycloak.token;
    }
  } catch (error) {
    console.warn('Failed to get Keycloak token:', error);
  }

  return null;
};
