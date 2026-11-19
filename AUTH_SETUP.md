# Authentication and Slack setup

This branch adds verified-email self-registration and server-side Slack delivery.
It does not deploy Firebase rules, configure Vercel secrets, or change the
production branch.

## Firebase Email Link

1. Enable **Authentication → Sign-in method → Email link** in Firebase.
2. Add the preview domain and `localhost` under **Authentication → Settings →
   Authorized domains**. Serve the app over HTTPS or localhost; `file://` does
   not support email-link authentication.
3. The Firestore and Storage rules in this repository were not deployed during
   this work. Have a Firebase project administrator inspect the active rules
   and deploy the reviewed rules separately before enabling the app. This
   branch does not change or deploy those rules.
4. Bootstrap each initial administrator once in Firebase:
   - Have the admin sign in with their verified email link.
   - In **Authentication → Users**, copy the user's UID.
   - Create `student_email_allowlist/{lowercase-email}` with `email` and the
     existing `etudiants` document ID as `profileId`.
   - Create `user_bindings/{UID}` with `email`, `profileId`, and
     `isAdmin: true`.
   - The initial administrator display names are Thierry Beugre, Saloumeh, and
     Peter Giubernea. Use the existing profile document IDs.

After an email link is verified, a new student can create a non-admin profile
and select available days and time slots. The server checks the verified ID
token and creates the profile, email allowlist, account binding, and name
reservation atomically. Duplicate display names are rejected. The endpoint
cannot assign administrator rights. Because it uses the Firebase Admin SDK,
the API bypasses Firestore client rules; keep its service-account key in Vercel
server configuration only.

## Vercel Preview environment

The API functions require Node.js 20 or later and these **server-only**
environment variables:

- `FIREBASE_SERVICE_ACCOUNT`: the JSON contents of a dedicated Firebase service
  account key. Store it as a Vercel secret; never commit it, put it in browser
  code, or paste it into chat.
- `SLACK_WEBHOOK_URL`: the HTTPS Incoming Webhook URL for the shared class
  channel. This is also a secret and must stay server-side.

Configure these values for the isolated feature branch's **Preview** environment
only while testing. Do not copy them into the Production environment until the
branch has been reviewed and the user explicitly approves rollout. The webhook
must be bound to the channel where classmates will receive recaps.

The app posts one shared-channel recap when a class leader archives a session.
The leader, assistant leader, or an administrator can retry a failed delivery
from the archive. This is not a private message to each student's Slack
account; classmates need access to the configured channel. Recaps include
names, goals, concerns, and shared file/link titles, so inform classmates before
enabling the webhook.

## Local checks

Use Node.js 20+, then run:

```sh
npm install
node --check script.js
node --check api/self-signup.js
node --check api/slack-recap.js
node --check lib/firebaseAdmin.js
```

Running the API locally also requires the same environment variables. Do not
deploy Firebase rules from this branch as part of testing.

## Email quota

Email-link sign-in remains subject to Firebase's email sending quota. If
Firebase reports `auth/quota-exceeded`, wait for the quota to reset or review
the Firebase plan and limits before inviting the class.
