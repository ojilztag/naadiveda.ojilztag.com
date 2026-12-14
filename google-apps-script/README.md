# NAADIVEDA Booking + Consent PDF backend

This folder contains the Google Apps Script service that creates one combined booking/consent PDF, stores the master PDF in a private Google Drive folder, and issues an expiring client download URL.

## Important deployment/security note

The booking form is hosted on a public website. **Never put the API secret in booking.html or any browser JavaScript.** A secret embedded in a public page is visible to every visitor. Use a same-origin server-side proxy (for example, a PHP endpoint on the Hostinger site) to hold the secret and forward requests to this Apps Script web app. The public browser should call only that same-origin proxy.

The current website does not yet call this service. Do not announce PDF delivery to clients until the backend is deployed and the proxy + booking form integration have been tested.

## 1. Create the Apps Script project

1. Open https://script.google.com/ and create a new project named **NAADIVEDA Booking PDF**.
2. Replace the editor contents with `Code.gs` from this folder.
3. In **Project Settings → Script Properties**, add:
   - `API_SECRET`: a long random value (at least 32 random characters). Keep it private.
   - `DRIVE_FOLDER_ID`: optional. Leave it unset to let the script create the private folder automatically.
4. Save the project.

## 2. Deploy as a Web App

1. Select **Deploy → New deployment → Web app**.
2. Execute as: **Me** (the Google account that should own the private Drive records).
3. Who has access: **Anyone**. The web app endpoint needs to receive requests from the website; the secret must be sent only by the server-side proxy.
4. Deploy, authorize the requested Drive and script permissions, and copy the Web App URL ending in `/exec`.
5. Store that URL and the same API secret in the server-side proxy configuration outside the public web root.

The first successful booking creates the private Drive folder:
`NAADIVEDA — PRIVATE BOOKING & CONSENT RECORDS`

## 3. Request format for the server-side proxy

Send JSON to the Apps Script URL:

```json
{
  "secret": "SERVER_SIDE_ONLY",
  "booking": {
    "name": "Client name",
    "location": "Home visit location",
    "pin": "PIN code",
    "category": "Service interest",
    "areas": ["Selected body area"],
    "concerns": ["Selected concern"],
    "duration": "Selected duration",
    "injury": "Client response",
    "sensation": "Client response",
    "allergy": "Client response",
    "healthCondition": "Client response",
    "medication": "Client response"
  },
  "consent": {
    "completed": true,
    "clientName": "Client name",
    "date": "YYYY-MM-DD",
    "acknowledgedAt": "ISO-8601 timestamp",
    "items": [true, true, true, true, true]
  }
}
```

Success response:

```json
{
  "ok": true,
  "reference": "NDV-YYYY-000001",
  "downloadUrl": "WEB_APP_URL?download=HIGH_ENTROPY_TOKEN",
  "expiresAt": "ISO-8601 timestamp"
}
```

Reject requests unless all five consent items are true and booking name matches consent name exactly (case-insensitive). The generated acknowledgement is a system-recorded acknowledgement linked to the client's typed name and consent checklist; it is **not** a handwritten signature, certified electronic signature, or identity verification.

## 4. Privacy and operations

- PDFs remain private in the Drive folder owned by the deploying Google account.
- Client download links are token-based and expire after 30 days.
- Treat PDFs as sensitive records because they may contain health information. Restrict access to the Google account(s) that administer client records.
- Do not place public Drive sharing links in WhatsApp.
- Establish a retention/deletion policy before collecting live client records.
- Test with dummy data first. Verify that the Drive file is private and the client download link works on Android and desktop.

## 5. Current status

Backend source code is committed. It is not live until the Apps Script project is created, authorized, deployed, and connected through a server-side proxy. The website's existing WhatsApp flow is intentionally unchanged until those deployment details are available and tested.
