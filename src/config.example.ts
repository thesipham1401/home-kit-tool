// Real values now come from Vite env vars (see src/config.ts).
// Local dev: copy this to .env.local at the project root (git-ignored) and
// fill in real values as VITE_APPS_SCRIPT_URL / VITE_SHARED_SECRET / VITE_PASSWORD_HASH.
// Vercel: set the same three names under Project Settings -> Environment Variables.
//
// PASSWORD_HASH is the SHA-256 hex of the staff password. Generate with:
//   node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('YOURPASS')).then(b=>console.log(Buffer.from(b).toString('hex')))"
