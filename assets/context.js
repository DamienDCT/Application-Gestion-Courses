export const API_BASE = process.env.API_BASE || '';

// Renvoie les segments du chemin sans le préfixe de déploiement
export function getPathParts() {
  let path = window.location.pathname;
  if (API_BASE && path.startsWith(API_BASE)) {
    path = path.slice(API_BASE.length);
  }
  return path.split('/').filter(Boolean); // enlève les segments vides
}