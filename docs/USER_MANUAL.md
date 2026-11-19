# Study Group app — user manual

The screenshots show the sign-in and first-time registration screens. Replace
**[APP LINK]** with the approved Vercel URL before sharing this guide.

## Français

### 1. Se connecter

![Écran de connexion par lien email](./assets/auth-login.png)

1. Ouvrez **[APP LINK]** dans un navigateur.
2. Saisissez l'adresse email que vous souhaitez utiliser et demandez un lien de
   connexion.
3. Ouvrez le message reçu et suivez le lien dans le même navigateur. Vérifiez
   que l'adresse affichée est bien la vôtre.
4. Si Firebase refuse l'envoi pour dépassement de quota, attendez le
   rétablissement du quota avant de réessayer.

### 2. Créer son profil (première connexion)

![Exemple de formulaire d'inscription après vérification (données fictives)](./assets/auth-signup.png)

Après vérification de l'email, les nouveaux étudiants peuvent saisir leur nom,
choisir leurs jours et créneaux, puis créer leur profil. Les profils sont
activés automatiquement après vérification. Les droits administrateur ne
peuvent pas être choisis depuis ce formulaire.

### 3. Ouvrir une classe et participer

- Parcourez les classes par jour et créneau. Vous pouvez ouvrir les créneaux
  auxquels votre profil est inscrit; les administrateurs ont accès à toutes les
  classes.
- Dans une classe, les étudiants consultent les objectifs et résumés, répondent
  au baromètre d'énergie, signalent une préoccupation et partagent un fichier
  ou un lien.
- Le chef et le sous-chef gèrent la séance et peuvent clôturer et archiver le
  récapitulatif. L'export PDF reste disponible dans l'onglet Archives.

### 4. Récapitulatif Slack

À la clôture, l'application archive d'abord la séance puis tente de publier le
récapitulatif dans le canal Slack commun configuré. Si l'envoi échoue,
l'archive reste disponible et le bouton **Réessayer l'envoi Slack** apparaît.
L'envoi vise un canal partagé, pas un message privé à chaque étudiant. Les
étudiants doivent donc être membres du canal.

### Conseils

- Utilisez toujours la même adresse email; elle est liée à un seul profil.
- Ne partagez pas le lien reçu par email.
- Les fichiers et liens partagés, les noms et les préoccupations peuvent
  apparaître dans les archives et le canal Slack. Partagez uniquement des
  contenus destinés à la classe.

## English

### 1. Sign in

![Email-link sign-in screen](./assets/auth-login.png)

1. Open **[APP LINK]** in a browser.
2. Enter the email address you want to use and request a sign-in link.
3. Open the email and follow the link in the same browser. Confirm that the
   address shown is yours.
4. If Firebase reports that the email quota has been exceeded, wait for the
   quota to reset before trying again.

### 2. Create your profile (first sign-in)

![Example sign-up form shown after email verification](./assets/auth-signup.png)

After verifying their email, new students can enter a display name, choose
available days and time slots, and create a profile. Profiles are activated
automatically after verification. Administrator rights cannot be selected in
this form.

### 3. Open a class and participate

- Browse classes by day and time slot. You can open classes for which your
  profile is enrolled; administrators can access every class.
- In a class, students can view goals and summaries, respond to the energy
  check, share a concern, and upload a file or share a link.
- The leader and assistant leader manage the session and can finish and archive
  its recap. PDF export remains available in the Archives tab.

### 4. Slack recap

When a session is finished, the app archives it first and then tries to post the
recap to the configured shared Slack channel. If delivery fails, the archive
remains available and a **Retry Slack delivery** button appears. This posts to
one shared channel, not a private message to each student. Students must have
access to that channel.

### Tips

- Keep using the same email address; it is linked to one profile.
- Do not share the sign-in link you receive by email.
- Shared files/links, names, and concerns can appear in the archive and Slack
  channel. Share only content intended for the class.
