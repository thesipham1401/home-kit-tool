// Values come from Vite env vars so this file can be committed with no secrets.
// Local dev: put real values in .env.local (git-ignored).
// Vercel: set the same names as Project Settings -> Environment Variables.
export const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL ?? '';
export const SHARED_SECRET = import.meta.env.VITE_SHARED_SECRET ?? '';
export const PASSWORD_HASH = import.meta.env.VITE_PASSWORD_HASH ?? '';
