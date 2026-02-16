export const API_CONFIG = {
  // URL de développement (localhost)
  DEV_API_URL: 'https://njabatech-back-4wh7.vercel.app/api',
  
  // URL de production
  PROD_API_URL: 'https://njabatech-back-4wh7.vercel.app/api',
  
  // URL actuelle (peut être changée selon l'environnement)
  API_URL: 'https://njabatech-back-4wh7.vercel.app/api'
};

// Fonction pour obtenir l'URL selon l'environnement
export function getApiUrl(): string {
  // En production, utiliser l'URL de production
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return API_CONFIG.PROD_API_URL;
  }
  // En développement, utiliser localhost
  return API_CONFIG.DEV_API_URL;
} 