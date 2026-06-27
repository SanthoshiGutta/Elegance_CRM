# Elegance Sales CRM

Internal Sales CRM web app for **Elegance**, a fashion marketplace startup.
Used by sales executives during boutique visits to capture structured data and store it directly in Google Sheets.

Built with **HTML5 + CSS3 + Vanilla JavaScript (ES6)** — no frameworks, no build step.
Backend (Phase 1) is **Google Sheets via Google Apps Script**.

---

## Folder Structure

```
Elegance-CRM/
├── index.html
├── css/
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── forms.css
│   ├── responsive.css
│   └── style.css
├── js/
│   ├── app.js
│   ├── navigation.js
│   ├── validation.js
│   ├── autosave.js
│   ├── upload.js
│   ├── signature.js
│   ├── google-sheet.js
│   └── config.js
├── assets/
│   ├── logo.png        (add your own)
│   ├── icons/
│   └── images/
├── GoogleAppScript.js
└── README.md
```

---

## Running locally

The app is plain static files. Any of these will work:

```bash
# Option A: open directly
open index.html        # or double-click

# Option B: simple local server (recommended for fetch/uploads)
python3 -m http.server 5500
# then visit http://localhost:5500/
```

In VS Code you can also use the **Live Server** extension.

---

## Google Sheets Setup

### 1. Create the Sheet

1. Create a new Google Sheet (any name).
2. Copy the **Sheet ID** from the URL:
   `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`

### 2. Apps Script Deployment

1. Open the sheet → **Extensions → Apps Script**.
2. Delete the default `Code.gs`, paste contents of `GoogleAppScript.js`.
3. Set `SHEET_ID` to the ID from step 1.
4. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize the script when prompted.
6. Copy the deployment **Web app URL** (ends in `/exec`).

### 3. Wire the frontend

Edit `js/config.js`:

```js
GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/XXXXXX/exec'
```

That's it — submissions will append rows to the `Visits` sheet and upload any image attachments to a Drive folder called **Elegance CRM Uploads**.

---

## Sheet Column Structure

The Apps Script automatically creates the header row on the first submission:

| Column | Field |
|---|---|
| 1 | Submitted At |
| 2 | Visit Date |
| 3 | Sales Executive |
| 4 | Visit Type |
| 5 | Meeting Duration (min) |
| 6 | Visit Notes |
| 7 | Boutique Name |
| 8 | Owner Name |
| 9 | Phone |
| 10 | WhatsApp |
| 11 | Email |
| 12 | Address |
| 13 | City |
| 14 | Instagram |
| 15 | Facebook |
| 16 | Website |
| 17 | Years in Business |
| 18 | Employees |
| 19 | Tailors |
| 20 | Manufacturing |
| 21 | Monthly Orders |
| 22 | Average Order Value |
| 23 | Delivery Time |
| 24 | Peak Season |
| 25 | Product Categories |
| 26 | Technology Presence |
| 27 | Challenges |
| 28 | Challenge Description |
| 29 | Executive Notes |
| 30 | Presentation Covered |
| 31 | Owner Questions |
| 32 | Interest Level |
| 33 | Reason |
| 34 | Features Requested |
| 35 | Additional Feedback |
| 36 | Follow-up Notes |
| 37 | Uploaded Files |

---

## Features

- 10-step wizard with vertical step indicator + progress bar
- Mobile-first, fully responsive (works great on phones & tablets)
- Client-side validation: required, email, phone, URL, image type, file size
- Auto-save to `localStorage` after every change (restores on refresh)
- Character counters for long text areas
- Image upload with live preview (click image to remove)
- Review screen with per-section "Edit" jump links
- Confirmation, success, and error modals
- Loading overlay during submission
- Floating Action Button for manual save
- Print-friendly styles for the review screen

---

## Migrating later to Django + PostgreSQL

The frontend talks to the backend through **one function** — `SheetAPI.submit(payload)` in `js/google-sheet.js`. To migrate:

1. Stand up a Django endpoint (`POST /api/visits/`) that accepts the same JSON payload.
2. Replace `GOOGLE_SCRIPT_URL` in `js/config.js` with the Django URL.
3. No HTML/CSS/JS structural changes required.

Payload shape:

```json
{
  "submittedAt": "ISO8601 timestamp",
  "visitDate": "...", "salesExecutive": "...",
  "productCategories": ["..."], "techPresence": ["..."], "challenges": ["..."], "presentation": ["..."],
  "interestLevel": "Interested|Maybe|Not Interested",
  "uploads": {
    "boutiqueLogo": [{ "name": "...", "type": "image/png", "dataUrl": "data:image/png;base64,..." }]
  }
}
```

---

## Branding

- Primary: `#8B1E4D` (Maroon)
- Secondary: `#D4AF37` (Gold)
- Background: `#F8F8FA`
- Font: Poppins (Google Fonts)

All tokens live in `css/variables.css`.