# Authentication and access setup

The app uses Firebase email-link authentication. A verified email must be
approved for one existing student profile before the user can enter the portal.
The profile document ID stays stable when its display name changes.

## One-time Firebase setup

1. In Firebase Console, enable **Authentication → Sign-in method → Email link**.
2. Add the deployed site origin and `localhost` under **Authentication →
   Settings → Authorized domains**. Serve the app over HTTPS (or localhost);
   `file://` does not support email-link authentication.
3. Review the existing Firestore and Storage rules. Deploying the included rules
   replaces the rules currently attached to this Firebase project:

   ```sh
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```

4. Bootstrap each of the three administrators once:
   - Have the admin request and open a sign-in link. Before approval, the app
     will report that the email is not linked.
   - In **Authentication → Users**, copy that account's UID.
   - In Firestore, create
     `student_email_allowlist/{lowercase-email}` with string fields `email`
     (lowercase) and `profileId` (the exact document ID of the admin's profile
     in `etudiants`).
   - Create `user_bindings/{UID}` with `email`, `profileId`, and boolean
     `isAdmin: true`.
   - The default administrator display names are **Thierry Beugre**,
     **Saloumeh**, and **Peter Giubernea**. Existing profiles named
     `Thierry (vous)` and `Salomé` are normalized after an admin signs in.
     Use their existing Firestore document IDs as `profileId`.

   The initial administrator bindings must be created in Firebase Console by a
   project owner; the app deliberately cannot grant administrator access to
   itself.

5. After bootstrap, admins can link existing student profiles to verified
   email addresses from **Modifier / ajouter les disponibilités → Profile
   administration**. New students are created with an approved email there.
   Students request their sign-in link from the portal page; they can edit only
   their own name and availability.

To revoke an account, delete both its
`student_email_allowlist/{lowercase-email}` document and
`user_bindings/{UID}` document. Removing only the allowlist entry does not
revoke existing Storage access.

## File sharing

New uploaded files are downloaded through authenticated Storage access rather
than bearer download URLs. Configure the Storage bucket's CORS policy to allow
the exact deployed origin (and localhost during development), with the methods
needed for browser uploads and downloads, or browser file operations may be
blocked. Existing download-token URLs created by earlier versions are bearer
links and must be revoked separately if they have already been shared.

The app cannot enable Email Link, add authorized domains, bootstrap admin UIDs,
configure bucket CORS, or deploy Firebase rules from the static client. Those
steps require Firebase Console or an authenticated Firebase CLI session.
