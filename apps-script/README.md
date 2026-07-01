# Apps Script backend

1. Create a new Google Sheet. Rename the first tab to `Scans`.
2. In row 1 add headers (column order is fixed):
   cccdNumber | oldIdNumber | fullName | dateOfBirth | gender |
   permanentAddress | issueDate | hometown | source | scanDate
3. Extensions → Apps Script. Paste `Code.gs`. Set `SECRET` to a long random
   string. Save.
4. Deploy → New deployment → type "Web app".
   - Execute as: Me
   - Who has access: Anyone
   - Deploy, copy the `/exec` URL.
5. Put the URL in `src/config.ts` as `APPS_SCRIPT_URL` and the same secret as
   `SHARED_SECRET`.
