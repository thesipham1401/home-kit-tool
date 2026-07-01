// Copy to src/config.ts and fill in real values. Do NOT commit src/config.ts.
export const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/XXXX/exec';
export const SHARED_SECRET = 'change-me-shared-secret';
// SHA-256 hex of the staff password. Generate with:
//   node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('YOURPASS')).then(b=>console.log(Buffer.from(b).toString('hex')))"
export const PASSWORD_HASH = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
