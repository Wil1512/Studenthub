import { supabase } from './supabaseClient';

/**
 * Adresse de l'API.
 *  - vide (recommandé) : même domaine -> proxy Vite en développement, nginx en Docker, "rewrites" sur Vercel ;
 *  - ou l'adresse complète du backend, SANS "/api" à la fin (ex. https://mon-backend.vercel.app).
 */
const BASE = (import.meta.env.VITE_API_URL ?? '') as string;

/** fetch() qui ajoute automatiquement le jeton de connexion Supabase (nécessaire pour les routes admin). */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);

  return fetch(`${BASE}${path}`, { ...init, headers });
}

/** Message d'erreur lisible renvoyé par NestJS (ValidationPipe ou HttpException). */
export async function lireErreur(response: Response, parDefaut: string): Promise<Error> {
  const corps = await response.json().catch(() => null);
  const message = Array.isArray(corps?.message) ? corps.message.join(', ') : corps?.message;
  return new Error(message || parDefaut);
}
