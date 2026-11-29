# Infinity Fitness

A small gym management site built as a demo project: a public website, member accounts with paid memberships, and an
admin panel to run the gym.

**Stack:** React 19 + TypeScript (Vite) · Tailwind CSS v4 · Firebase Auth + Firestore · ImageKit (images) ·
Razorpay (payments, test mode) · Express API server

> Everything here is a demo. Payments run in Razorpay **test mode**, so no real money moves, and the contact details
> on the site are placeholders.

---

## What it does

**Public site**
- Home page with hero, class cards, plan cards ("Most Popular" highlight) and a features strip
- About, weekly class timetable (`/classes`), trainers, membership plans, contact
- Light and dark theme (remembered), fully responsive with a mobile menu

**Members**
- Sign up / log in with email and password, show-password toggle, forgot-password email
- Email verification: a link is emailed on signup, and a banner nags until it's clicked. Unverified members can browse but can't buy a plan
- Buy a membership with Razorpay Checkout
- Dashboard: current membership and paginated history

**Admin** (`/admin`)
- **Members:** see everyone's plan and expiry, edit a member's name / plan / start / expiry / status, cancel, or give a
  plan to a member who has none
- **Trainers, Plans, Timings:** add, edit, delete (all server-side paginated)
- **Site images:** choose the home page hero and class photos; uploads can be cropped first
- **Load sample data:** one click to add demo trainers, plans and sessions
- **Add trainer:** a member signs up as usual, then an admin opens Trainers → **+ Add trainer**, searches for them by
  name or email and clicks **Assign trainer**, then either creates a new trainer profile for them or links an existing
  one. Their open page switches to the trainer area straight away.
- **Search trainers:** the Trainers list has a search bar (start of a name or speciality, any capitalisation); the Add
  trainer dialog pages through members and searches them the same way, so nothing loads the whole list
- **Emails and logins:** the Trainers list shows each trainer's login email (read from `users/{uid}`, never stored on
  the public profile). A profile with **No login yet** has a **Create login** button: assign an email and a temporary
  password (shown once, with a copy button, and an optional "set your own password" email)
- **Remove trainer:** **Remove** on the Trainers list (or **Remove trainer** on the Members list) deletes the trainer
  profile and, if it has a member account, turns that account back into a regular member (they lose the trainer area)
- Admins and trainers run the gym, so they can't buy plans

**Trainers** (`/trainer`)
- Same login as before the promotion; they land in their own area instead of the member dashboard
- **Overview:** profile card, classes a week, teaching days, next class and today's classes
- **My schedule:** the week by day with today highlighted (read-only; admins assign sessions in Admin → Timings)
- **Profile:** edit the public name, speciality, bio and photo (cropped before upload), and request a password reset email

---

## Try it: demo information

### Test payment details (Razorpay test mode)
Pick any plan on `/plans` while logged in as a **member** and use:

| | |
|---|---|
| **Mastercard** | `5500 6700 0000 1002` |
| Visa (alternative) | `4100 2800 0000 1007` |
| Expiry | any future date, e.g. `12/30` |
| CVV | any 3 digits, e.g. `123` |
| Name | anything |

On the mock bank page that follows, click **Success** (or **Failure** to see the failed-payment path).
UPI: `success@razorpay` / `failure@razorpay`, only if UPI is enabled on your Razorpay account.

These numbers come from Razorpay's test-card documentation, which lists different numbers in different places.
If a card is rejected (international cards are refused on most accounts), try another from
[Razorpay's test cards page](https://razorpay.com/docs/payments/payments/test-card-details/). Test cards only work in
test mode.

### Accounts
There are no built-in logins. Create your own:
- **Trainer:** sign up as a member first. Then, as admin, open Admin → Trainers → **+ Add trainer**, search for that
  person and assign the role (see above). No separate trainer signup exists.
- **Member:** click *Sign up*, then click the link in the verification email Firebase sends (check spam). Buying a plan
  stays locked until you do; the banner under the navbar updates by itself when you come back to the tab.
- **Admin:** sign up normally, then in the Firebase console open Firestore → `users/<your uid>` and change `role` from
  `member` to `admin` (the rules stop anyone doing this from the app). Log out and back in and an **Admin** link
  appears in the navbar. Open Admin → **Load sample data** to fill the site.

### Placeholder content
Address, phone and email on the Contact page are fake (`123 Demo Street`, `+91 00000 00000`,
`hello@infinity.example`).

---

## How it works

```
                    +--------------------+
 React app  ------> | Firebase Auth      |  login, ID tokens
 (Firebase Hosting) | Firestore          |  trainers, plans, timings, users, memberships
     |              +--------------------+
     |                      ^
     | ID token             | Admin SDK (bypasses rules)
     v                      |
 Express API  --------------+
 (Render)  ----> Razorpay API   orders + order lookup
     ^   ----> ImageKit         signed upload tokens
     |
 Razorpay webhook (order.paid)
```

### Payments: memberships are created by the server only
1. The browser asks `POST /razorpay/order` for an order, sending its Firebase ID token. The server reads the plan's
   price from Firestore (so the client can't choose its amount), refuses admins and members who already have an active
   plan, and stores the user and plan on the order's `notes`.
2. Razorpay Checkout opens and the customer pays.
3. The server creates `memberships/{orderId}` with the Admin SDK. Two things can trigger it and the first one wins,
   because the order id is the document id (a repeat is a no-op):
   - **verify:** the browser calls `POST /razorpay/verify`; the server checks the HMAC signature. Fast, and works on
     localhost.
   - **webhook:** Razorpay calls `POST /razorpay/webhook` with `order.paid`; the server checks `X-Razorpay-Signature`
     against the raw body. This still works if the customer closes the tab right after paying, and Razorpay retries it
     if the server was down.
4. The browser watches its memberships and moves to the dashboard when the new one appears.

Members cannot write memberships at all ([firestore.rules](firestore.rules)); only the server and admins can.

### Images
ImageKit uploads must be signed with a private key, so the browser asks `GET /auth` for a short-lived signature and
uploads straight to ImageKit. The private key never reaches the browser. Images are cropped in the browser first.

### Firestore data model
| Collection | Doc id | Fields |
|---|---|---|
| `users` | auth uid | name, email, role (`admin`\|`member`\|`trainer`), trainerId (trainers only), joinedAt |
| `trainers` | auto | name, speciality, bio, photoUrl, uid (set once the trainer has a login) |
| `plans` | auto | name, description, price, durationDays, features[], popular |
| `timings` | auto | trainerId, title, day, startTime, endTime, sortKey |
| `memberships` | Razorpay order id (or auto, if an admin adds one) | userId, planId, planName, startDate, endDate, status (`active`\|`cancelled`), orderId, paymentId, amount |
| `settings` | `site` | image URLs chosen in Admin → Site images |

Access rules ([firestore.rules](firestore.rules)): the catalogue (trainers, plans, timings, settings) is public-read and
admin-write; members read only their own memberships; nobody can change their own `role` or `trainerId`. A trainer can
edit only the name, speciality, bio and photo on their own trainer record (the one whose `uid` is theirs), and only
members can hold memberships.

### Pagination
Long lists use server-side cursor pagination ([usePagedCollection.ts](src/hooks/usePagedCollection.ts)): each page is
one Firestore query (`orderBy` + `startAfter` + `limit`), and the total comes from a count query. Used on admin Members,
Trainers, Plans and Timings, the public Trainers page, and the dashboard history. The dashboard needs a composite index
(`userId` + `startDate`), defined in [firestore.indexes.json](firestore.indexes.json).

---

## Project structure

```
src/                 React app
  pages/             public pages, dashboard, admin/ and trainer/ screens
  components/        shared UI (navbar, modal, pagination, image upload + crop, ...)
  hooks/             useAuth, useCollection, usePagedCollection, useJoinPlan, ...
  context/           AuthProvider
  lib/               firebase, razorpay, imagekit, formatting, theme, seed data
server/src/          Express API
  config/            env.js (the only place that reads process.env), firebase.js (Admin SDK)
  middleware/        requireUser (verifies the Firebase ID token), requireAdmin, errorHandler
  modules/
    imagekit/        GET /auth                         routes -> controller -> service
    payments/        POST /razorpay/order|verify|webhook   (+ razorpay.client.js)
    users/           POST|DELETE /admin/users/:uid/trainer   (admins only: promote a member to trainer / back)
    trainers/        POST /admin/trainers/:id/account   (admins only: create a login for a profile with no account)
firestore.rules  firestore.indexes.json  firebase.json  render.yaml
```

---

## Run it locally

Requirements: Node 20+, a Firebase project, an ImageKit account, a Razorpay account (test mode).

1. **Firebase:** create a project, enable *Authentication → Email/Password*, create a *Firestore* database, add a Web
   app and copy its config. Then *Project settings → Service accounts → Generate new private key* and save the file as
   `server/service-account.json` (git-ignored).
2. **ImageKit:** note the public key and private key.
3. **Razorpay:** switch the dashboard to **Test mode** and generate API keys.
4. **Env files:**
   ```
   cp .env.example .env
   cp server/.env.example server/.env
   ```

   `.env` (frontend, public values only):

   | Variable | Value |
   |---|---|
   | `VITE_FIREBASE_*` | the Firebase web app config |
   | `VITE_IMAGEKIT_PUBLIC_KEY` | ImageKit public key |
   | `VITE_IMAGEKIT_AUTH_URL` | `http://localhost:3001/auth` |
   | `VITE_RAZORPAY_KEY_ID` | Razorpay test key id (`rzp_test_...`) |
   | `VITE_API_URL` | `http://localhost:3001` |

   `server/.env` (secrets, never commit):

   | Variable | Value |
   |---|---|
   | `IMAGEKIT_PRIVATE_KEY` | ImageKit private key |
   | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay test keys |
   | `RAZORPAY_WEBHOOK_SECRET` | any string; must match the webhook you create in Razorpay |
   | `FIREBASE_PROJECT_ID` | your project id |
   | `GOOGLE_APPLICATION_CREDENTIALS` | `./service-account.json` (or `FIREBASE_SERVICE_ACCOUNT` = the JSON on one line, for hosts) |
   | `ALLOWED_ORIGIN` | the frontend's URL, `http://localhost:5173` locally |

5. **Deploy the rules and indexes:** `firebase deploy --only firestore`
6. **Run both processes:**
   ```
   npm install && npm run dev                      # frontend -> http://localhost:5173
   cd server && npm install && npm start           # API      -> http://localhost:3001
   ```
   The server log should say `Razorpay: ready`.

### Webhook (optional locally, recommended in production)
Razorpay must reach your server over the internet, so locally use a tunnel (`ngrok http 3001`). Razorpay dashboard →
Account & Settings → Webhooks → Add: URL `https://<server-or-tunnel>/razorpay/webhook`, the same secret as
`RAZORPAY_WEBHOOK_SECRET`, active event **`order.paid`** only. Without it payments still work through `verify`; you
only lose the "customer closed the tab" safety net.

---

## Deploying

- **API server (Render):** [render.yaml](render.yaml) is a blueprint: New → Blueprint, pick the repo, fill in the
  secrets it asks for. Start command is `npm run start:prod`; `GET /health` is the health check. The free tier sleeps
  when idle, so the first request after a quiet spell is slow.
- **Frontend (Firebase Hosting):** set `VITE_API_URL` and `VITE_IMAGEKIT_AUTH_URL` to the server's URL, then
  `npm run build && firebase deploy --only hosting`.
- Afterwards: change the Razorpay webhook URL to the deployed server, set the server's `ALLOWED_ORIGIN` to the hosting
  URL, and make sure the hosting domain is listed under Firebase Authentication → Settings → Authorized domains.

---

## Known demo shortcuts
- Payments are test mode only. Refunds and invoices aren't implemented; cancelling a membership in the admin panel
  doesn't refund anything.
- Cancelling or editing a membership only changes the record; it doesn't touch Razorpay.
- A member with two paid orders in flight at once could end up with two memberships.
- The ImageKit signing endpoint is unauthenticated (fine for a demo; production would verify the Firebase ID token).
- Route guards in React are UX only. The Firestore rules and the API server are the real security boundary.
- Timings are ordered by a numeric `sortKey` (`day index * 1440 + minutes`, see [timings.ts](src/lib/timings.ts));
  sessions created before that field existed won't appear in the admin list until re-saved.

## Testing against the Firebase emulators
`VITE_USE_EMULATORS=true npm run dev` points the app at the local Auth (:9099) and Firestore (:8080, or
`VITE_FIRESTORE_EMULATOR_PORT`) emulators instead of the real project, which is handy for trying signup and email
verification without sending real mail (the emulator lists the links at
`http://127.0.0.1:9099/emulator/v1/projects/<project>/oobCodes`). Start them with
`firebase emulators:start --only auth,firestore`.

## Scripts
| | |
|---|---|
| `npm run dev` | frontend dev server |
| `npm run build` | type-check and production build into `dist/` |
| `npm run lint` | ESLint |
| `cd server && npm start` | API server with `server/.env` |
| `cd server && npm run start:prod` | API server using real environment variables (hosting) |
