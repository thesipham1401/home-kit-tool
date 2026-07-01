# Deploy

1. Deploy the Apps Script backend (see `apps-script/README.md`); copy the URL.
2. Fill `src/config.ts` (APPS_SCRIPT_URL, SHARED_SECRET, PASSWORD_HASH).
3. `npm run build` → upload `dist/` to a static host
   (Cloudflare Pages / Netlify / Vercel). SPA fallback: route all paths to
   `index.html`.
4. Point `nongsanhoaduong.store` at the host. HTTPS only.
5. Share the URL + the staff password with the 2–4 staff.
