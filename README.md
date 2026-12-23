# Data Association — Core Team Nomination & Selection Portal

A complete, mobile-first nomination and selection portal for **Data Association**.
It runs at **₹0** with **no credit card, no backend server, no build step, and no paid APIs**.

- **Frontend:** HTML5, modular CSS, Vanilla JavaScript (ES Modules), Lucide icons, Inter font.
- **Backend (optional):** Firebase **Spark plan** only — Firebase Authentication + Cloud Firestore.
- **Demo Mode:** starts automatically until you add real Firebase keys. Data stays in your browser's `localStorage`.

---

## 1. What is included

| File | Purpose |
| --- | --- |
| `index.html` | Public landing page: open role cards, Junior Apply entry, Senior Portal entry, Admin link, and the optional **Final Selected Team** section (shown only when Admin publishes results). |
| `app.html` | Workspace with hash routing (`#/apply`, `#/senior`, `#/admin`), responsive sidebar/topbar, dark/light mode, and role-aware navigation. |
| `firebase-config.js` | Your Firebase config, `BOOTSTRAP_ADMIN_EMAILS`, the pinned SDK version, and the Demo Mode detector. |
| `styles.css` | Full design system: indigo/cyan palette, dark/light themes, glass cards, skeletons, toasts, modals, drawer, mobile layout, and print report styles. |
| `app.js` | State manager, Demo and Firestore adapters with the same interface, SHA-256 PIN hashing, auth guards, tally engine, CSV export, WhatsApp generator, and UI rendering. |
| `firestore.rules` | Hardened Security Rules for Admin, verified Senior, and Junior access on Spark. |
| `firestore.indexes.json` | Empty indexes file (no composite indexes are needed). |
| `README.md` | This guide. |

---

## 2. Three roles

### Juniors / Public (`#/apply`)
- No login or password. The app signs in **anonymously** behind the scenes (Firebase Anonymous Auth).
- Sees only **open roles**, their seats, description, and eligibility.
- Submits a self-nomination while the Junior window is open. Required: role(s), **Full Name**, **Roll Number**. Roll numbers are trimmed, spaces removed, and converted to uppercase.
- Every optional field starts **OFF** (Year/Semester, Branch/Section, Phone/WhatsApp, Email, Portfolio URL, Suitability Pitch, Role Bonus Question, 1–5 Rating for Seniors).
- Duplicate entries for the same `(roleId, normalizedRollNo)` are blocked by deterministic document ID `roleId__rollNo__self`.
- **Strict privacy:** juniors cannot read other applicants, nomination counts, endorsements, scores, statuses, or private notes. They see winners only if Admin publishes the final team.

### Verified Seniors (`#/senior`)
- No Google account required. Enters a **Master Senior PIN** (asks for name + optional senior roll number once) or an **individual named PIN** (name auto-fills).
- PIN verification is done in the browser: `SHA-256(pin.trim().toUpperCase())` is compared with a single `getDoc(pinHashes/{hash})` read. PIN hashes cannot be listed.
- A valid session is stored at `seniorSessions/{uid}`. Rules re-check that the PIN hash still exists and is active on every request, so **pausing or rotating a PIN stops access immediately**.
- Can see the shared live dashboard: all juniors, senior nominations, endorsements, counts, average rating (if enabled), senior names, remarks, and selection statuses.
- Can nominate a new junior or an existing applicant for any open role, with an optional suitability note and optional 1–5 rating.
- Can endorse with one click, edit the remark/rating, or withdraw while the window is open.
- Duplicate votes are prevented by deterministic ID `roleId__rollNo__seniorKey`.
- Cannot see Admin private notes or PIN records, cannot change roles, cannot change selection status, and cannot delete roles.

### Admin / Super-Admin (`#/admin`)
- Signs in with **Google** or **Email & Password** (verified email required).
- Access is allowed only when the verified email is listed in `BOOTSTRAP_ADMIN_EMAILS` in `firebase-config.js` **or** exists in the private `/admins/{lowercaseEmail}` collection.
- Any other verified email gets an **Access Denied** screen with the email, a **Copy Email** button, and **Sign Out**.
- **Six Admin tabs:**
  1. **Overview & Results** — KPI strip, role pills, source filter, name/roll search, four sort modes, live leaderboard, candidate detail drawer, status workflow, seat tracker warnings, multi-role conflict alerts, Admin-only private notes.
  2. **Role Manager** — one-click load of the 8 default roles, plus create, edit, duplicate, reorder, open/close, and delete.
  3. **Senior PIN Manager** — Master PIN create/generate/rotate/pause, individual named PINs, one-click copy code and WhatsApp invite, active senior profile count.
  4. **Candidates & Merge** — master roll-number directory and a safe two-record duplicate merge tool using `writeBatch()`.
  5. **Settings & Form Fields** — branding, independent Junior/Senior windows and deadlines, limits, publish toggle, form-field builder, and co-admin management.
  6. **Exports & Announcements** — full CSV, selected roster CSV, printable summary report, and copyable WhatsApp selection message.

---

## 3. Demo Mode (first preview, zero setup)

Open `index.html` through any local static server (for example VS Code Live Server, or `python -m http.server 8080`). Because `firebase-config.js` still has placeholder keys, the portal starts in **Demo Mode**:

- A dismissible top banner says **“Demo Mode active — data is saved locally in your browser.”**
- The banner shows the Demo Master Senior PIN: **`DATA2026`**.
- **Enter Demo Admin** in the banner opens the Admin workspace in one click.
- Pre-seeded data: 8 Data Association roles, 6 sample junior nominees, 4 selected leads (plus 2 shortlist/interview records), 2 named demo senior PINs, and the Master PIN.
- Demo named PINs for testing a personal code (fresh Demo data only): **`MEERA26`** (Dr. Meera Krishnan) and **`ARJUN26`** (Prof. Arjun Nair). Rotate or revoke them from **Senior PIN Manager** like real PINs.
- To reset Demo Mode, clear the site's local storage or remove `da_demo_state_v1`, `da_demo_session_v1`, `da_theme`, and the session key `da_demo_banner_dismissed` in your browser.

> Demo Mode is for preview and training only. It has no security rules. Connect Firebase before sharing the link with students.

---

## 4. ₹0 Firebase setup checklist (Spark plan)

You need a Google account. No credit card is required for the Spark plan.

### Step 1 — Create the Firebase project and Web App
1. Go to <https://console.firebase.google.com> → **Add project**. Disable Google Analytics if you do not need it.
2. Confirm the project is on the **Spark (free)** plan.
3. Click the **Web** icon (`</>`) to add an app, give it a name, and register it.
4. Copy the `firebaseConfig` object.
5. Open `firebase-config.js` and replace the placeholder values:
   ```js
   export const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef123456"
   };
   ```
6. Set your first Super-Admin email in the same file:
   ```js
   export const BOOTSTRAP_ADMIN_EMAILS = ["you@yourdomain.com"];
   ```
   Use the exact same lowercase email in `firestore.rules` where it says `REPLACE_WITH_ADMIN_EMAIL`.

### Step 2 — Enable Authentication providers
In **Build → Authentication → Get started**:
1. **Sign-in method → Anonymous** → Enable. *(Juniors and Senior PIN sessions use this silently.)*
2. **Sign-in method → Google** → Enable and choose a support email. *(Admin Google sign-in.)*
3. **Sign-in method → Email/Password** → Enable. *(Admin email sign-in.)*
4. Optional if you want Email/Password admins: go to **Users → Add user**, create the admin's email and password, then open the user and mark the email as **verified** (or send a verification email and use the in-app “Verify your email” screen).
5. Go to **Settings → Authorized domains** and add your hosting domain (for example `your-name.github.io` or `your-project.web.app`). `localhost` is already there for testing.

> The portal does **not** expose a public sign-up form. Admin accounts are created by you in the Firebase Console, or added later as co-admins from **Settings → Co-Admins**.

### Step 3 — Create Firestore and publish rules
1. Go to **Build → Firestore Database → Create database**.
2. Choose **Standard edition**, **Production mode**, and a nearby region.
3. Open the **Rules** tab, delete the sample rules, and paste the entire contents of `firestore.rules`.
4. In `firestore.rules`, replace `REPLACE_WITH_ADMIN_EMAIL` with your first admin's lowercase email. It must match `BOOTSTRAP_ADMIN_EMAILS` in `firebase-config.js`.
5. Click **Publish**.
6. No composite indexes are required. `firestore.indexes.json` is intentionally `{ "indexes": [], "fieldOverrides": [] }`.

### Step 4 — First Admin run (create settings, roles, PINs)
1. Host the files (Step 6) or run locally on `localhost`.
2. Open `app.html#/admin` and sign in with the first admin account (Google is the fastest option).
3. The portal automatically creates `settings/general` with safe defaults on your first admin visit.
4. Go to **Role Manager** → **Load Default Data Association Roles**. Edit, reorder, close, or add roles as needed.
5. Go to **Senior PIN Manager**:
   - Create or rotate the **Master Senior PIN** (generate an 8-character code or type your own 6+ character code).
   - Optionally add **Named Senior PINs** for individual seniors.
   - Immediately click **Copy Code** or **Copy WhatsApp Invite** in the green reveal panel. For security, the plain code is never shown again.
6. Go to **Overview & Results** and press **Refresh** whenever you need the newest live data.
7. Go to **Settings & Form Fields**:
   - Confirm branding.
   - Turn on optional form fields only if you need them.
   - Set Junior and Senior windows, limits, and deadlines.
   - Turn on **Publish Final Selected Team** only when you are ready to show winners on the public landing page.
8. Send the landing link to juniors; send the Senior Portal link plus the PIN to seniors.

### Step 5 — Daily use
- **Juniors:** open the site → **Apply as Junior** → choose role(s) → name + roll number → submit → keep receipt.
- **Seniors:** open **Senior Portal · Enter PIN** → enter PIN → for Master PIN add full name (and optional roll) → view live results, nominate, endorse.
- **Admin:** review the leaderboard, open a candidate row, set status (`Pending` → `Shortlisted` → `Interview` → `Selected` / `Waitlisted` / `Rejected`), add private notes, watch seat warnings and multi-role conflicts.
- **Publish:** when selections are final, turn on **Publish Final Selected Team**, then use **Exports & Announcements** for the roster CSV, printable report, and WhatsApp message.

---

## 5. Deploy for free

### Option A — GitHub Pages
1. Create a GitHub repository and upload all files from this folder to the root (or a `docs/` folder).
2. Repository **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: `main`, folder `/ (root)` (or `/docs`).
3. Open the published `https://<username>.github.io/<repo>/` URL.
4. Add `<username>.github.io` in Firebase **Authentication → Settings → Authorized domains**.
5. Update the `Authorized domains` list and test Google sign-in on the live URL.

### Option B — Firebase Hosting (Spark, free)
1. Install the Firebase CLI once (Node.js is needed only for deployment, not for the app itself):
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. In this project folder:
   ```bash
   firebase init hosting
   ```
   Choose your project, set the public directory to `.` (current folder), answer **No** to “Configure as a single-page app”, and **No** to automatic builds/GitHub deploys.
3. Deploy:
   ```bash
   firebase deploy --only hosting
   ```
4. Firebase Hosting serves over HTTPS, so Web Crypto PIN hashing and clipboard copy work.
5. If you later change rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Option C — Cloudflare Pages
1. Push the folder to GitHub.
2. In Cloudflare Pages, create a project from the repository with **no build command** and output directory `/`.
3. Add the `*.pages.dev` domain to Firebase Authorized domains.

> Do **not** open `app.html` directly with `file://`. ES Modules and Web Crypto need `http://localhost` or `https://`. Any static server works.

---

## 6. Data schema (Firestore)

| Path | Purpose | Who can read | Who can write |
| --- | --- | --- | --- |
| `settings/general` | Branding, windows, deadlines, limits, form field toggles, `publishFinalTeam` | Public | Admin |
| `admins/{lowercaseEmail}` | Co-admin allow-list | Admin | Admin |
| `pinHashes/{sha256Hash}` | `{ active, isMaster, label, updatedAt }` | Signed-in `get` by hash only, never `list` | Admin |
| `adminPinRecords/{sha256Hash}` | Readable label, hint, active state, timestamps | Admin | Admin |
| `seniorSessions/{uid}` | `{ pinHash, seniorName, seniorKey, seniorRoll, verifiedAt }` | Own session or Admin | Signed-in owner with an active PIN hash; delete by owner/Admin |
| `roles/{roleId}` | Role fields, seats, bonus question, `isOpen`, `displayOrder` | Public | Admin |
| `nominations/{roleId}__{roll}__{entryKey}` | Self or senior nominations; `entryKey` is `self` or `sr_<seniorKey>` | Admin, verified Senior | Per rules below |
| `endorsements/{roleId}__{roll}__{seniorKey}` | One endorsement per senior per candidate | Admin, verified Senior | Verified Senior while window open; own delete; Admin |
| `selections/{roleId}__{roll}` | `{ status, fullName, rollNoDisplay, updatedBy, updatedAt }` | Admin, verified Senior | Admin |
| `adminPrivateNotes/{roleId}__{roll}` | `{ note, updatedBy, updatedAt }` | Admin only | Admin |
| `publicSummary/published` | Public winners snapshot: role names + selected Full Name + Roll Number only | Public | Admin |

**Nomination write rules in plain words**
- `junior_self`: signed-in user, Junior window open, `createdByUid == auth.uid`, non-empty name and roll.
- `senior_nom`: active verified Senior session, Senior window open, `createdByUid == auth.uid`.
- Updates/deletes: Admin always; Senior only for their own `senior_nom` while the Senior window is open.
- Junior self-applications cannot be edited or deleted by juniors.

---

## 7. Quota-friendly by design (Spark: 50K reads / 20K writes per day)

- No permanent `onSnapshot()` listeners.
- `getDocs()` loads each collection once per workspace view and joins data in JavaScript. No N+1 reads inside render loops.
- Results stay in memory while you move between tabs; use **Refresh** to re-fetch.
- Landing page reads only `settings/general`, `roles`, and (if published) `publicSummary/published`.
- Publishing writes a tiny `publicSummary/published` snapshot so the public page does not read the private collections.
- Bulk operations use `writeBatch()`: seeding default roles, junior multi-role submission, role reorder, PIN rotation, merge, role delete cascade.

For a typical college cycle (a few hundred nominations), usage stays far below the free daily limits.

---

## 8. Security notes (read this)

- **Use strong Senior Codes.** Use a 6+ character alphanumeric code (for example `DATA2026`, `KAVYA26`), never a weak 4-digit number like `1234`. PIN hashes are SHA-256 of the uppercase code without a salt, so a short numeric PIN can be guessed offline if a hash leaks. Master PINs are shared; individual PINs are better for accountability.
- **Rotate the Master PIN once selections close** (Senior PIN Manager → **Rotate Master PIN**). Old sessions stop working immediately.
- **PIN codes are shown only once** at creation/rotation. Copy the code or WhatsApp invite before dismissing the green panel. The database stores only hashes and a private Admin hint.
- **Deadlines are enforced in the interface.** Security Rules check the open/closed toggle, not the deadline date. For hard enforcement after a deadline passes, turn the relevant window toggle **OFF** and save.
- **Same senior, another device:** duplicate votes are blocked by `seniorKey` + `createdByUid` rules. Because the rules require `createdByUid == auth.uid`, an entry created from another device with the same Master PIN name is shown as “Added on another device” and can only be withdrawn from that device or by Admin. Use named PINs if seniors must manage their own votes across devices.
- **Email verification:** Admin access requires `email_verified == true`. Google accounts are normally verified; Email/Password admins must verify before entering.
- **Co-admin safety:** co-admins have full access, including adding/removing other co-admins. Bootstrap emails in `BOOTSTRAP_ADMIN_EMAILS` cannot be removed in the UI; change them in both `firebase-config.js` and `firestore.rules`.
- **XSS and URLs:** all user text is escaped before rendering; external URLs (logo, portfolio) accept only full `http://` or `https://` links.
- **No Cloud Functions / Storage / Phone Auth:** this keeps the portal on Spark. Do not add a Storage upload field or a paid service without reviewing cost and rules.
- **Back up before destructive actions.** Role deletion removes its nominations, endorsements, selections, and private notes. Merge is permanent. Export a CSV from **Exports & Announcements** first.
- **Firestore Rules must be published.** Until they are, the SDK shows permission or “missing permissions” errors. The portal converts these into readable messages.

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| Banner still says Demo Mode | `firebase-config.js` still has a placeholder (`YOUR_...`). Replace all config values and hard-refresh. |
| Admin sees “Access Denied” | The signed-in email is not verified, or it is not in `BOOTSTRAP_ADMIN_EMAILS` / `/admins`, or `REPLACE_WITH_ADMIN_EMAIL` in `firestore.rules` was not updated and the rules were not republished. |
| Google sign-in popup blocked / unauthorized domain | Allow popups for the site and add the hosting domain in Firebase **Authentication → Settings → Authorized domains**. |
| “The query requires an index” | No composite index should be needed. Make sure you pasted the latest rules; single-field indexes are automatic. |
| Senior sees “Invalid or inactive Senior PIN” | The PIN was paused/rotated, or the code was typed with unsupported symbols. Use 6–32 letters and numbers only. |
| Junior form says closed | Admin has switched **Junior Self-Nomination Open** off, or the deadline date has passed. |
| Senior buttons do not save | The Senior window is closed, the seat/role was just closed, or the PIN was paused. Press Refresh and check the window toggle. |
| `crypto.subtle` error | Open the site on `https://` or `http://localhost`, not `file://`. |
| Demo data looks wrong during testing | Clear site data (or remove `da_demo_state_v1` and `da_demo_session_v1`) and reload. |

---

## 10. Five-step ₹0 launch guide

1. **Create a free Firebase Spark project**, add a Web App, and paste the config into `firebase-config.js`; set your first admin email in `BOOTSTRAP_ADMIN_EMAILS`.
2. **Enable Anonymous, Google, and Email/Password** in Authentication, then create and verify your first Admin user.
3. **Create Firestore (Standard)**, paste `firestore.rules` with your admin email in place of `REPLACE_WITH_ADMIN_EMAIL`, and publish.
4. **Deploy the folder** to GitHub Pages, Cloudflare Pages, or Firebase Hosting; add the live domain under Authorized domains.
5. **Open `#/admin`**, load the default roles, create/rotate the Senior PINs, set windows and form fields, and share the landing link. Publish the final team only when selections are done.

That is the whole launch. No server, no build step, no credit card, no paid API.
