import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  query,
  where,
  writeBatch,
  onSnapshot,
  runTransaction,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getBlob,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBJFK6aGC8cmSj7VzclR_TCaH-hqw3TGwM",
  authDomain: "study-grouphyf.firebaseapp.com",
  projectId: "study-grouphyf",
  storageBucket: "study-grouphyf.firebasestorage.app",
  messagingSenderId: "608422802607",
  appId: "1:608422802607:web:d485cf2aa5d3fcd9ac105a",
  measurementId: "G-82WT254343",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

class CreneauEtude {
  constructor(jour, heure) {
    this.jour = jour;
    this.heure = heure;
    this.membres = [];
  }
  ajouterMembre(nom, role = "etudiant") {
    if (!this.membres.some((m) => m.nom === nom)) {
      this.membres.push({ nom, role });
    }
  }
}

const joursSemaineFr = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];
const joursSemaineEn = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const horaires = [
  { id: 1, labelFr: "09:00 - 11:00", labelEn: "09:00 - 11:00" },
  { id: 2, labelFr: "11:00 - 13:00", labelEn: "11:00 - 13:00" },
  { id: 3, labelFr: "13:00 - 15:00", labelEn: "13:00 - 15:00" },
  {
    id: 4,
    labelFr: "15:00 - 17:00",
    labelEn: "15:00 - 17:00",
  },
  { id: 5, labelFr: "17:00 - 19:00", labelEn: "17:00 - 19:00" },
  { id: 6, labelFr: "19:00 - 21:00", labelEn: "19:00 - 21:00" },
];

const i18n = {
  fr: {
    appTitle: "Groupe d'Étude",
    badgeWeb: "Développement Web",
    badgeMembers: "15 membres",
    badgeLive: "Salles collaboratives ⚡",
    tab1: "1. Classes d'Étude",
    tab2: "2. Membres (15)",
    tab3: "3. Matrice Hebdo",
    tab4: "<span>📚</span> 4. Archives",
    studyDayBadge: "Jour d'étude",
    slotWord: "Créneau",
    noLeader: "Aucun leader",
    noLoc: "Lieu non défini",
    majorityLabel: "★ Créneau majoritaire",
    studentsWord: "étudiants",
    openRoomBtn: "🚪 Ouvrir la Salle",
    validatedWord: "validés",
    locWord: "Lieu",
    noArchives: "Aucune archive disponible.",
    footer: "#study-group — Planificateur d'Étude Développement Web",
  },
  en: {
    appTitle: "Study Group",
    badgeWeb: "Web Development",
    badgeMembers: "15 members",
    badgeLive: "Collaborative Rooms ⚡",
    tab1: "1. Study Classes",
    tab2: "2. Members (15)",
    tab3: "3. Weekly Matrix",
    tab4: "<span>📚</span> 4. Archives",
    studyDayBadge: "Study Day",
    slotWord: "Slot",
    noLeader: "No leader",
    noLoc: "Location not set",
    majorityLabel: "★ Most selected",
    studentsWord: "students",
    openRoomBtn: "🚪 Open Room",
    validatedWord: "validated",
    locWord: "Location",
    noArchives: "No archived sessions available.",
    footer: "#study-group — Web Development Study Planner",
  },
};

const translationCatalog = {
  fr: {
    appTitle: "Groupe d'étude",
    authTitle: "Accéder à mon portail",
    authDescription: "Saisissez votre email pour recevoir un lien sécurisé. Les nouveaux étudiants créent leur profil après vérification.",
    authEmailLabel: "Adresse email",
    authEmailPlaceholder: "vous@exemple.com",
    authSendLink: "Recevoir un lien de connexion",
    authLinkSent: "Lien envoyé. Consultez votre boîte de réception pour terminer la connexion.",
    authCompleteLink: "Confirmez votre adresse email pour terminer la connexion.",
    authPendingApproval: "Cette adresse n’est pas encore associée à un profil. Créez votre profil ci-dessous.",
    authVerificationRequired: "Vérifiez votre adresse email avant de créer un profil.",
    authSignupTitle: "Créer mon profil étudiant",
    authSignupDescription: "Votre adresse a été vérifiée. Complétez votre profil pour accéder aux classes.",
    authSignupEmail: "Adresse email vérifiée",
    authSignupName: "Nom affiché",
    authSignupDays: "Jours disponibles",
    authSignupSlots: "Créneaux disponibles",
    authSignupSubmit: "Créer mon profil",
    authSignupSignOut: "Se déconnecter",
    authSignupNeedsDay: "Sélectionnez au moins un jour d'étude.",
    authSignupNeedsSlot: "Sélectionnez au moins un créneau horaire.",
    authSignupSuccess: "Profil créé. Bienvenue dans le groupe !",
    authSignupDuplicateName: "Ce nom est déjà utilisé. Choisissez un autre nom.",
    authSignupAlreadyRegistered: "Ce compte est déjà inscrit. Déconnectez-vous puis contactez un administrateur.",
    authSignupUnavailable: "L'inscription autonome n'est pas encore configurée sur le serveur.",
    authGenericError: "Connexion impossible : {error}",
    authSignOut: "Se déconnecter",
    authSignedInAs: "Connecté : {name}",
    authProfileName: "Mon nom affiché",
    authAdminPanel: "Administration des profils",
    authAdminEmailSetup: "Les emails des administrateurs se configurent dans Firebase, pas depuis cet écran.",
    authAdminProfile: "Profil à associer",
    authNewStudentName: "Nom complet du nouvel étudiant",
    authNewStudentEmail: "Email personnel vérifié",
    authCreateStudent: "Créer et autoriser",
    authAssignEmail: "Email vérifié du profil",
    authSaveEmail: "Autoriser cet email",
    authNameRequired: "Saisissez un nom.",
    authEmailRequired: "Saisissez une adresse email valide.",
    authEmailAlreadyAssigned: "Cette adresse email est déjà associée à un autre profil.",
    authNameDuplicate: "Ce nom est déjà utilisé.",
    authAdminAllowlist: "Associer une adresse email à un profil",
    authAllowlistEmail: "Email à autoriser",
    authAllowlistSave: "Autoriser cet email",
    authAllowlistSaved: "Adresse autorisée pour ce profil.",
    authSelectOwnProfile: "Mon profil",
    authNoProfile: "Profil non disponible",
    authAccessDenied: "Vous n’êtes pas inscrit à ce créneau.",
    badgeWeb: "Développement Web",
    badgeLive: "Salles en direct ⚡",
    headerDesc: "Regroupement automatique via <code class=\"bg-slate-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono\">class CreneauEtude</code> • Superviseuse : <strong class=\"text-slate-700\">Saloumeh (Admin)</strong>",
    quickEntry: "＋ Saisie rapide", jsClass: "&lt;/&gt; Classe JS",
    exportSlack: "📤 Slack à la clôture", refreshTitle: "Actualiser",
    slackAutoInfo: "Le récapitulatif sera envoyé dans le canal Slack lorsque vous clôturerez la séance.",
    slackPending: "Envoi du récapitulatif Slack en attente.",
    slackSent: "✅ Récapitulatif envoyé dans Slack.",
    slackFailed: "L'envoi vers Slack a échoué.",
    slackRetry: "Réessayer l'envoi Slack",
    slackSending: "Envoi vers Slack…",
    slackSendFailed: "La séance est archivée, mais Slack n'a pas reçu le récapitulatif : {error}",
    slackNotConfigured: "L'envoi Slack n'est pas encore configuré sur le serveur.",
    slackAlreadySending: "Un envoi Slack est déjà en cours. Réessayez dans quelques minutes.",
    slackNotAllowed: "Seul le chef, le sous-chef ou un administrateur peut envoyer ce récapitulatif.",
    slackArchiveMissing: "La séance archivée ou sa classe est introuvable.",
    slackGenericError: "Le service Slack n'a pas pu envoyer le récapitulatif.",
    tabClasses: "1. Classes d'étude", tabMembers: "2. Membres ({count})",
    tabMatrix: "3. Matrice hebdomadaire", tabArchives: "<span>📚</span> 4. Archives",
    bannerTitle: "⚡ Salles d'étude, lieux de rencontre et objectifs",
    bannerDesc: "Cliquez sur <strong>« Ouvrir la salle »</strong> pour définir le lieu, choisir les chefs, lancer le minuteur, partager des instructions et valider les objectifs.",
    editAvail: "Modifier / ajouter les disponibilités →", allDays: "Tous les jours",
    hideEmpty: "Masquer les créneaux sans étudiants", scheduleTitle: "Planning d'étude par jour",
    classesCount: "{count} créneau(x)", studyDayBadge: "Jour d'étude",
    slotWord: "Créneau", noLeader: "Aucun chef", noLoc: "Lieu non défini",
    majorityLabel: "★ Créneau majoritaire", studentsWord: "étudiant(s)",
    adminSuffix: " (Admin)", openRoomBtn: "🚪 Ouvrir la salle",
    membersTitle: "Membres du groupe ({count})", membersCount: "{count} membres",
    daysCount: "{count} jour(s)", matrixTitle: "Matrice globale des disponibilités",
    matrixMember: "Membre", archivesTitle: "📚 Archives des séances et résumés",
    archivesDesc: "Historique des objectifs validés et résumés globaux pour tous les membres.",
    archivesCount: "{count} archive(s)", noArchives: "Aucune archive disponible.",
    archiveValidated: "validé(s)", archiveSlot: "Créneau",
    archiveSummary: "Séance dirigée par {leader} ({day} • {time}). Lieu : {location}. {validated}/{total} objectifs validés.",
    exportPdf: "🖨️ Exporter en PDF", roomBadge: "Salle d'étude collaborative en direct",
    roomProfile: "Mon profil dans cette salle", chooseProfile: "Choisir mon profil…",
    roomParticipants: "Participants ({count}) : {names}",
    roomLocation: "📍 Lieu de rencontre (présentiel ou visioconférence)",
    roomLocationPlaceholder: "Ex. : salle 3B ou lien Google Meet…",
    roomInstructions: "📝 Instructions de la séance",
    roomInstructionsPlaceholder: "Notes ou consignes pour le groupe…",
    leaderLabel: "👑 Chef d'étude", deputyLabel: "Sous-chef d'étude",
    noDeputy: "Aucun sous-chef",
    roleHelp: "Tous les étudiants peuvent choisir le chef et le sous-chef avant le démarrage. Ensuite, seuls les chefs peuvent modifier ces rôles et gérer la salle.",
    timerReady: "Prêt (2 h)", timerStart: "▶ Démarrer", timerPause: "⏸ Pause",
    timerResume: "▶ Reprendre", timerPausedStatus: "En pause",
    timerPausedBreak: "☕ Pause en cours",
    breakDecide: "☕ Décider une pause",
    breakTitle: "Une heure d'étude écoulée ! Le chef peut annoncer une pause.",
    breakQuestion: "Le groupe souhaite-t-il valider une pause ?", decline: "Refuser",
    announceBreak: "Annoncer la pause (10 s)",
    objectivesTitle: "🎯 Objectifs du jour et résumés collaboratifs",
    objectivesProgress: "{validated} / {total} validé(s)",
    newObjectivePlaceholder: "Proposer un objectif au groupe…", propose: "+ Proposer",
    noObjectives: "Aucun objectif partagé. Proposez-en un ci-dessus !",
    validatedBy: "✅ Validé par {name}", proposed: "Proposé au groupe — En cours",
    summaryPlaceholder: "Résumé partagé…", energyTitle: "⚡ Baromètre d'énergie du groupe :",
    energyStatus: "🔥 {energetic} • 🤔 {confused} • ☕ {tired}/{total} fatigué(s)",
    energyTopTitle: "Je suis à fond !", energyTop: "🔥 Top",
    energyConfusedTitle: "Besoin d'éclaircissements", energyConfused: "🤔 Un peu perdu",
    energyTiredTitle: "Fatigué / Pause", energyTired: "☕ Fatigue",
    breakFinished: "🔔 La pause est terminée — reprise de la séance.",
    breakStarting: "☕ Démarrage de la pause collective…",
    breakCountdown: "⚠️ Pause collective dans {time} — les votes fatigue ont atteint la moitié de la classe.",
    manualBreakCountdown: "⚠️ Le chef a annoncé une pause dans {time}.",
    breakInProgress: "☕ Pause collective en cours — reprise dans {time}",
    resumeCountdown: "⏰ La pause est terminée — reprise dans {time}",
    breakResuming: "Session en cours", breakDone: "Pause terminée",
    concernsTitle: "💬 Préoccupations de la classe",
    concernPlaceholder: "Écrivez une préoccupation ou une difficulté…", publish: "Publier",
    chooseStudentToPost: "Choisissez votre profil d'étudiant dans la salle pour publier.",
    noConcerns: "Aucune préoccupation partagée pour le moment.", student: "Étudiant",
    filesTitle: "📁 Partage de fichiers (ordinateur ou lien externe)",
    fileLinkHint: "Ou via un lien direct ci-dessous :",
    fileTitlePlaceholder: "Nom du fichier / lien", fileUrlPlaceholder: "https://…",
    addFile: "Ajouter", sharedFile: "Fichier partagé", remove: "Supprimer",
    sessionEnd: "Fin de séance ?",
    sessionEndDesc: "Générez un résumé global des objectifs validés et archivez la séance.",
    archiveSession: "✅ Clôturer et archiver le résumé",
    modalTitle: "Modifier les disponibilités", profile: "Profil existant",
    days: "Jours d'étude", hours: "Créneaux horaires",
    addStudentTitle: "Ajouter un étudiant",
    newStudentPlaceholder: "Nom complet du nouvel étudiant",
    addStudent: "Ajouter l'étudiant",
    newStudentHelp: "Après l'ajout, sélectionnez son profil pour renseigner ses disponibilités.",
    cancel: "Annuler", save: "Enregistrer les disponibilités",
    footer: "#study-group — Planificateur d'étude Web • {count} membres • Supervision : Saloumeh (Admin)",
    validated: "Validé", toContinue: "À poursuivre",
    objectiveSection: "Objectifs et résumés ({validated}/{total} validés)",
    noObjectivesArchive: "Aucun objectif enregistré.",
    noConcernsArchive: "Aucune préoccupation partagée.",
    filesAndLinks: "Fichiers et liens partagés", noFiles: "Aucun fichier partagé.",
    reportTitle: "Récapitulatif de la séance", reportDaySlot: "Jour et créneau",
    reportLeader: "Chef d'étude", reportLocation: "Lieu",
    reportParticipants: "Participants", locationUndefined: "Non défini",
    chooseProfileBeforeVote: "Choisissez votre profil d'étudiant dans la salle avant de voter.",
    energyUnavailableBreak: "Le baromètre sera de nouveau disponible après la pause.",
    chooseProfileBeforeConcern: "Choisissez votre profil d'étudiant dans la salle avant d'écrire.",
    chooseProfileToShareFile: "Choisissez un profil participant à cette salle pour partager un fichier.",
    chooseStudentParticipant: "Choisissez une personne participant à cette salle.",
    invalidRoleSelection: "Le chef et le sous-chef doivent être deux personnes différentes.",
    roleLocked: "La séance a commencé : seuls les chefs peuvent modifier ces rôles.",
    noTiredStudent: "Au moins un étudiant doit signaler sa fatigue avant de lancer une pause manuelle.",
    breakAlreadyScheduled: "Une pause est déjà annoncée ou en cours.",
    objectiveRequired: "Ajoutez au moins un objectif avant de clôturer.",
    archiveSuccess: "✅ Séance archivée avec succès pour toute la classe !",
    archiveNotFound: "Cette séance archivée est introuvable.",
    allowPopups: "Autorisez les fenêtres contextuelles pour imprimer le récapitulatif en PDF.",
    availabilitySaved: "Disponibilités mises à jour !",
    studentAdded: "Profil créé et email autorisé. L’étudiant peut se connecter pour choisir ses disponibilités.",
    studentNameRequired: "Saisissez le nom du nouvel étudiant.",
    studentAlreadyExists: "Un étudiant portant ce nom existe déjà.",
    studentNameSlash: "Le nom ne peut pas contenir le caractère « / ».",
    noDaysSelected: "Sélectionnez au moins un jour d'étude.",
    noSlotsSelected: "Sélectionnez au moins un créneau horaire.",
    errorStudentSave: "Impossible d'enregistrer l'étudiant : {error}",
    errorAvailabilitySave: "Impossible d'enregistrer les disponibilités : {error}",
    errorVoteSave: "Impossible d'enregistrer votre vote : {error}",
    errorBreakStart: "Impossible de démarrer la pause : {error}",
    errorBreakEnd: "Impossible de terminer la pause : {error}",
    errorEnergyReset: "Impossible de réinitialiser les votes d'énergie : {error}",
    errorManualBreak: "Impossible d'annoncer la pause : {error}",
    errorConcernSave: "Impossible d'enregistrer votre préoccupation : {error}",
    errorRoleSave: "Impossible d'enregistrer le rôle : {error}",
    errorTimerStart: "Impossible de démarrer la séance : {error}",
    errorArchive: "Impossible d'archiver la séance : {error}",
    timerFinished: "Temps écoulé !",
    roomInitError: "La salle est ouverte, mais son initialisation n'a pas pu être enregistrée : {error}",
    fileInputRequired: "Sélectionnez un fichier ou saisissez un titre et un lien.",
    invalidFileUrl: "Saisissez un lien valide commençant par https:// ou http://.",
    httpOnly: "Seuls les liens http:// et https:// peuvent être partagés.",
    errorFileUpload: "Impossible de partager ce fichier : {error}",
    errorFileDownload: "Impossible de télécharger ce fichier : {error}",
    errorLinkSave: "Impossible d'enregistrer le lien partagé : {error}",
    errorFileRemove: "Impossible de supprimer le fichier partagé : {error}",
    errorStorageRemove: "Le lien a été retiré, mais le fichier stocké n'a pas pu être supprimé : {error}",
    appFireStore: "Application collaborative connectée à Firestore !",
    slackExported: "Résumé exporté !",
    refreshed: "Actualisé.",
    daysNames: joursSemaineFr,
  },
  en: {
    appTitle: "Study Group", badgeWeb: "Web Development",
    authTitle: "Sign in to my portal",
    authDescription: "Enter your email to receive a secure link. New students create a profile after verification.",
    authEmailLabel: "Email address",
    authEmailPlaceholder: "you@example.com",
    authSendLink: "Email me a sign-in link",
    authLinkSent: "Link sent. Check your inbox to complete sign-in.",
    authCompleteLink: "Confirm your email address to complete sign-in.",
    authPendingApproval: "This email is not linked to a profile yet. Create your profile below.",
    authVerificationRequired: "Verify your email address before creating a profile.",
    authSignupTitle: "Create my student profile",
    authSignupDescription: "Your email has been verified. Complete your profile to access the classes.",
    authSignupEmail: "Verified email address",
    authSignupName: "Display name",
    authSignupDays: "Available days",
    authSignupSlots: "Available time slots",
    authSignupSubmit: "Create my profile",
    authSignupSignOut: "Sign out",
    authSignupNeedsDay: "Select at least one study day.",
    authSignupNeedsSlot: "Select at least one time slot.",
    authSignupSuccess: "Profile created. Welcome to the group!",
    authSignupDuplicateName: "That name is already in use. Choose another name.",
    authSignupAlreadyRegistered: "This account is already registered. Sign out and contact an administrator.",
    authSignupUnavailable: "Self-registration is not configured on the server yet.",
    authGenericError: "Unable to sign in: {error}",
    authSignOut: "Sign out",
    authSignedInAs: "Signed in: {name}",
    authProfileName: "My display name",
    authAdminPanel: "Profile administration",
    authAdminEmailSetup: "Administrator emails must be configured in Firebase, not from this screen.",
    authAdminProfile: "Profile to link",
    authNewStudentName: "New student's full name",
    authNewStudentEmail: "Verified personal email",
    authCreateStudent: "Create and approve",
    authAssignEmail: "Verified profile email",
    authSaveEmail: "Approve this email",
    authNameRequired: "Enter a name.",
    authEmailRequired: "Enter a valid email address.",
    authEmailAlreadyAssigned: "That email address is already linked to another profile.",
    authNameDuplicate: "That name is already in use.",
    authAdminAllowlist: "Link an email address to a profile",
    authAllowlistEmail: "Email to approve",
    authAllowlistSave: "Approve this email",
    authAllowlistSaved: "Email approved for this profile.",
    authSelectOwnProfile: "My profile",
    authNoProfile: "Profile unavailable",
    authAccessDenied: "You are not enrolled in this slot.", badgeWeb: "Web Development",
    badgeLive: "Live study rooms ⚡",
    headerDesc: "Automatic grouping with <code class=\"bg-slate-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono\">class CreneauEtude</code> • Supervisor: <strong class=\"text-slate-700\">Saloumeh (Admin)</strong>",
    quickEntry: "＋ Quick entry", jsClass: "&lt;/&gt; JS Class",
    exportSlack: "📤 Slack at session end", refreshTitle: "Refresh",
    slackAutoInfo: "The recap will be posted to the Slack channel when you finish the session.",
    slackPending: "Slack recap delivery is pending.",
    slackSent: "✅ Recap sent to Slack.",
    slackFailed: "Slack delivery failed.",
    slackRetry: "Retry Slack delivery",
    slackSending: "Sending to Slack…",
    slackSendFailed: "The session is archived, but Slack did not receive the recap: {error}",
    slackNotConfigured: "Slack delivery is not configured on the server yet.",
    slackAlreadySending: "A Slack delivery is already in progress. Try again in a few minutes.",
    slackNotAllowed: "Only the leader, assistant leader, or an administrator can send this recap.",
    slackArchiveMissing: "The archived session or its class could not be found.",
    slackGenericError: "The Slack service could not send the recap.",
    tabClasses: "1. Study classes", tabMembers: "2. Members ({count})",
    tabMatrix: "3. Weekly matrix", tabArchives: "<span>📚</span> 4. Archives",
    bannerTitle: "⚡ Study rooms, meeting places and goals",
    bannerDesc: "Click <strong>“Open room”</strong> to set the meeting place, choose session leaders, start the timer, share instructions and validate goals.",
    editAvail: "Edit / add availability →", allDays: "All days",
    hideEmpty: "Hide slots without students", scheduleTitle: "Study schedule by day",
    classesCount: "{count} slot(s)", studyDayBadge: "Study day",
    slotWord: "Slot", noLeader: "No leader", noLoc: "Location not set",
    majorityLabel: "★ Most selected", studentsWord: "student(s)",
    adminSuffix: " (Admin)", openRoomBtn: "🚪 Open room",
    membersTitle: "Group members ({count})", membersCount: "{count} members",
    daysCount: "{count} day(s)", matrixTitle: "Group availability matrix",
    matrixMember: "Member", archivesTitle: "📚 Session and summary archives",
    archivesDesc: "History of validated goals and group summaries, visible to all members.",
    archivesCount: "{count} archive(s)", noArchives: "No archived sessions available.",
    archiveValidated: "validated", archiveSlot: "Slot",
    archiveSummary: "Session led by {leader} ({day} • {time}). Location: {location}. {validated}/{total} goals validated.",
    exportPdf: "🖨️ Export as PDF", roomBadge: "Live collaborative study room",
    roomProfile: "My profile in this room", chooseProfile: "Choose my profile…",
    roomParticipants: "Participants ({count}): {names}",
    roomLocation: "📍 Meeting place (in person or video call)",
    roomLocationPlaceholder: "e.g. Room 3B or a Google Meet link…",
    roomInstructions: "📝 Session instructions",
    roomInstructionsPlaceholder: "Notes or instructions for the group…",
    leaderLabel: "👑 Study leader", deputyLabel: "Assistant study leader",
    noDeputy: "No assistant leader",
    roleHelp: "All students can choose the leader and assistant before the session starts. Afterward, only the leaders can change these roles and manage the room.",
    timerReady: "Ready (2 h)", timerStart: "▶ Start", timerPause: "⏸ Pause",
    timerResume: "▶ Resume", timerPausedStatus: "Paused",
    timerPausedBreak: "☕ Break in progress",
    breakDecide: "☕ Decide on a break",
    breakTitle: "One hour of study completed! The leader can announce a break.",
    breakQuestion: "Would the group like to take a break?", decline: "Decline",
    announceBreak: "Announce break (10 sec)",
    objectivesTitle: "🎯 Today's goals and shared summaries",
    objectivesProgress: "{validated} / {total} validated",
    newObjectivePlaceholder: "Suggest a goal to the group…", propose: "+ Suggest",
    noObjectives: "No shared goals yet. Suggest one above!",
    validatedBy: "✅ Validated by {name}", proposed: "Suggested to the group — In progress",
    summaryPlaceholder: "Shared summary…", energyTitle: "⚡ Group energy check:",
    energyStatus: "🔥 {energetic} • 🤔 {confused} • ☕ {tired}/{total} tired",
    energyTopTitle: "I'm energized!", energyTop: "🔥 Great",
    energyConfusedTitle: "I need clarification", energyConfused: "🤔 A bit lost",
    energyTiredTitle: "Tired / Need a break", energyTired: "☕ Tired",
    breakFinished: "🔔 The break is over — the session is resuming.",
    breakStarting: "☕ Starting the group break…",
    breakCountdown: "⚠️ Group break in {time} — at least half the class reported fatigue.",
    manualBreakCountdown: "⚠️ The leader announced a break in {time}.",
    breakInProgress: "☕ Group break in progress — resume in {time}",
    resumeCountdown: "⏰ Break is over — resume in {time}",
    breakResuming: "Session in progress", breakDone: "Break complete",
    concernsTitle: "💬 Group concerns", concernPlaceholder: "Write a concern or difficulty…",
    publish: "Post", chooseStudentToPost: "Choose your student profile in the room to post.",
    noConcerns: "No shared concerns yet.", student: "Student",
    filesTitle: "📁 Share files (computer or external link)",
    fileLinkHint: "Or add a direct link below:",
    fileTitlePlaceholder: "File / link name", fileUrlPlaceholder: "https://…",
    addFile: "Add", sharedFile: "Shared file", remove: "Remove",
    sessionEnd: "Session finished?",
    sessionEndDesc: "Create a group summary of validated goals and archive the session.",
    archiveSession: "✅ Finish and archive summary",
    modalTitle: "Edit availability", profile: "Existing profile",
    days: "Study days", hours: "Time slots", addStudentTitle: "Add a student",
    newStudentPlaceholder: "New student's full name", addStudent: "Add student",
    newStudentHelp: "After adding them, select their profile to set their availability.",
    cancel: "Cancel", save: "Save availability",
    footer: "#study-group — Web study planner • {count} members • Supervised by Saloumeh (Admin)",
    validated: "Validated", toContinue: "To continue",
    objectiveSection: "Goals and summaries ({validated}/{total} validated)",
    noObjectivesArchive: "No goals recorded.", noConcernsArchive: "No shared concerns.",
    filesAndLinks: "Shared files and links", noFiles: "No shared files.",
    reportTitle: "Session summary", reportDaySlot: "Day and time slot",
    reportLeader: "Study leader", reportLocation: "Location",
    reportParticipants: "Participants", locationUndefined: "Not specified",
    chooseProfileBeforeVote: "Choose your student profile in the room before voting.",
    energyUnavailableBreak: "The energy check will be available again after the break.",
    chooseProfileBeforeConcern: "Choose your student profile in the room before posting.",
    chooseProfileToShareFile: "Choose a student profile in this room before sharing a file.",
    chooseStudentParticipant: "Choose someone who participates in this room.",
    invalidRoleSelection: "The study leader and assistant must be different people.",
    roleLocked: "The session has started: only the leaders can change these roles.",
    noTiredStudent: "At least one student must report fatigue before a leader can start a manual break.",
    breakAlreadyScheduled: "A break has already been announced or is in progress.",
    objectiveRequired: "Add at least one goal before closing the session.",
    archiveSuccess: "✅ Session archived for the whole class!",
    archiveNotFound: "This archived session could not be found.",
    allowPopups: "Allow pop-up windows to print the session summary as a PDF.",
    availabilitySaved: "Availability updated!",
    studentAdded: "Profile created and email approved. The student can sign in to set their availability.",
    studentNameRequired: "Enter the new student's name.",
    studentAlreadyExists: "A student with that name already exists.",
    studentNameSlash: "The name cannot contain the character “/”.",
    noDaysSelected: "Select at least one study day.",
    noSlotsSelected: "Select at least one time slot.",
    errorStudentSave: "Unable to save the student: {error}",
    errorAvailabilitySave: "Unable to save availability: {error}",
    errorVoteSave: "Unable to save your vote: {error}",
    errorBreakStart: "Unable to start the break: {error}",
    errorBreakEnd: "Unable to end the break: {error}",
    errorEnergyReset: "Unable to reset energy votes: {error}",
    errorManualBreak: "Unable to announce the break: {error}",
    errorConcernSave: "Unable to save your concern: {error}",
    errorRoleSave: "Unable to save the role: {error}",
    errorTimerStart: "Unable to start the session: {error}",
    errorArchive: "Unable to archive the session: {error}",
    timerFinished: "Time is up!",
    roomInitError: "The room is open, but its initial data could not be saved: {error}",
    fileInputRequired: "Select a file or enter a title and a link.",
    invalidFileUrl: "Enter a valid link starting with https:// or http://.",
    httpOnly: "Only http:// and https:// links can be shared.",
    errorFileUpload: "Unable to share the file: {error}",
    errorFileDownload: "Unable to download the file: {error}",
    errorLinkSave: "Unable to save the shared link: {error}",
    errorFileRemove: "Unable to remove the shared file: {error}",
    errorStorageRemove: "The link was removed, but the stored file could not be deleted: {error}",
    appFireStore: "Collaborative app connected to Firestore!",
    slackExported: "Summary exported!",
    refreshed: "Refreshed.",
    daysNames: joursSemaineEn,
  },
};

Object.assign(i18n.fr, translationCatalog.fr);
Object.assign(i18n.en, translationCatalog.en);

const staticTextTargets = {
  "txt-auth-title": "authTitle",
  "txt-auth-description": "authDescription",
  "txt-auth-email-label": "authEmailLabel",
  "btn-auth-send-link": "authSendLink",
  "btn-auth-sign-out": "authSignOut",
  "txt-signup-title": "authSignupTitle",
  "txt-signup-description": "authSignupDescription",
  "txt-signup-email-label": "authSignupEmail",
  "txt-signup-name-label": "authSignupName",
  "txt-signup-days": "authSignupDays",
  "txt-signup-slots": "authSignupSlots",
  "btn-signup-submit": "authSignupSubmit",
  "btn-signup-sign-out": "authSignupSignOut",
  "txt-room-profile-label": "roomProfile",
  "txt-admin-panel-title": "authAdminPanel",
  "txt-admin-profile-label": "authAdminProfile",
  "btn-admin-allow-email": "authSaveEmail",
  "txt-new-student-name-label": "authNewStudentName",
  "txt-new-student-email-label": "authNewStudentEmail",
  "btn-admin-create-student": "authCreateStudent",
  "txt-app-title": "appTitle", "txt-badge-web": "badgeWeb",
  "txt-badge-live": "badgeLive", "txt-header-desc": "headerDesc",
  "btn-slack-input": "quickEntry", "btn-js-class": "jsClass",
  "btn-export-slack": "exportSlack", "tab-1": "tabClasses",
  "tab-2": "tabMembers", "tab-3": "tabMatrix", "tab-4": "tabArchives",
  "txt-banner-title": "bannerTitle", "txt-banner-desc": "bannerDesc",
  "btn-edit-avail": "editAvail", "txt-hide-empty": "hideEmpty",
  "txt-schedule-title": "scheduleTitle", "txt-members-title": "membersTitle",
  "txt-matrix-title": "matrixTitle", "txt-archives-title": "archivesTitle",
  "txt-archives-desc": "archivesDesc", "txt-room-badge": "roomBadge",
  "txt-room-profile-label": "roomProfile", "txt-room-loc-label": "roomLocation",
  "txt-room-instructions-label": "roomInstructions",
  "txt-room-leader-label": "leaderLabel", "txt-room-deputy-label": "deputyLabel",
  "txt-room-role-help": "roleHelp", "txt-break-title": "breakTitle",
  "txt-break-question": "breakQuestion", "btn-break-decline": "decline",
  "btn-break-accept": "announceBreak",
  "btn-manual-break": "breakDecide", "txt-obj-section-title": "objectivesTitle",
  "btn-add-obj": "propose",
  "txt-energy-title": "energyTitle", "btn-energy-top": "energyTop",
  "btn-energy-confused": "energyConfused", "btn-energy-tired": "energyTired",
  "txt-concern-title": "concernsTitle", "btn-add-concern": "publish",
  "txt-concern-identity-hint": "chooseStudentToPost",
  "txt-files-title": "filesTitle", "txt-file-link-hint": "fileLinkHint",
  "txt-session-end": "sessionEnd", "txt-session-end-desc": "sessionEndDesc",
  "btn-export-session-pdf": "exportPdf", "btn-archive-session": "archiveSession",
  "txt-modal-title": "modalTitle", "txt-modal-profile": "authProfileName",
  "txt-modal-days": "days", "txt-modal-slots": "hours",
  "txt-add-student-title": "addStudentTitle", "txt-add-student-help": "newStudentHelp",
  "btn-add-student": "addStudent", "btn-modal-cancel": "cancel",
  "btn-modal-save": "save", "txt-footer": "footer",
};
const placeholderTargets = {
  "auth-email": "authEmailPlaceholder",
  "signup-name": "authSignupName",
  "profile-name-input": "authProfileName",
  "admin-email-input": "authAssignEmail",
  "new-student-name": "authNewStudentName",
  "new-student-email": "authNewStudentEmail",
  "room-location-input": "roomLocationPlaceholder",
  "room-instructions": "roomInstructionsPlaceholder",
  "new-objective-input": "newObjectivePlaceholder",
  "concern-input": "concernPlaceholder",
  "file-title-input": "fileTitlePlaceholder",
  "file-url-input": "fileUrlPlaceholder",
  "new-student-name": "newStudentPlaceholder",
};
const titleTargets = {
  "btn-refresh": "refreshTitle",
  "btn-energy-top": "energyTopTitle",
  "btn-energy-confused": "energyConfusedTitle",
  "btn-energy-tired": "energyTiredTitle",
};

const savedLanguage = localStorage.getItem("study-group-language");
let currentLang = savedLanguage === "en" ? "en" : "fr";
let currentTab = 1;
let currentDayFilter = "All";
let donneesMembres = [];
let roomsData = {};
let archivesList = [];

let activeRoomId = null;
let activeRoomMeta = null;
let archiveInFlight = false;
const ENERGY_RESET_DELAY_MS = 2 * 60 * 1000;
const BREAK_START_WARNING_MS = 10 * 1000;
const BREAK_DURATION_MS = 15 * 60 * 1000;
const BREAK_RESUME_WARNING_MS = 10 * 1000;
let currentAuthUser = null;
let currentProfileId = "";
let currentProfile = null;
let currentUserName = "";
let currentIsAdmin = false;
let unsubscribeHandlers = [];
let roomUnsubscribeHandlers = [];
let archiveUnsubscribeHandlers = [];
let timerInterval = null;
let breakCountdownInterval = null;
let breakMessageTimeout = null;
let activeBreakUntil = null;
let resumeTimerAfterBreak = false;
let lastRoomSignalKey = "";
const energyExpiryInFlight = new Set();
const breakTransitionInFlight = new Set();
const completedBreakKeys = new Set();
let remainingSeconds = 7200;
let studiedSeconds = 0;
let isTimerRunning = false;
let breakAlertShownForHour = false;

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  applyStaticTranslations();
  updateLanguageButtonStyles();
  document.getElementById("auth-email").value =
    sessionStorage.getItem("study-group-email-for-signin") || "";
  document.getElementById("auth-form").addEventListener("submit", handleAuthFormSubmit);
  document
    .getElementById("self-signup-form")
    .addEventListener("submit", handleSelfSignupSubmit);
  if (isSignInWithEmailLink(auth, window.location.href)) {
    document.getElementById("auth-status").textContent =
      translate("authCompleteLink");
    document.getElementById("btn-auth-send-link").textContent =
      translate("authCompleteLink");
  }
  onAuthStateChanged(auth, (user) => {
    if (user) {
      void activateAuthenticatedUser(user);
    } else {
      clearAuthenticatedState();
    }
  });
  setupModalForm();
}

async function handleAuthFormSubmit(event) {
  event.preventDefault();
  const emailInput = document.getElementById("auth-email");
  const email = emailInput.value.trim().toLowerCase();
  const status = document.getElementById("auth-status");
  status.textContent = "";
  try {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      await signInWithEmailLink(auth, email, window.location.href);
      sessionStorage.removeItem("study-group-email-for-signin");
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    await sendSignInLinkToEmail(auth, email, {
      url: `${window.location.origin}${window.location.pathname}`,
      handleCodeInApp: true,
    });
    sessionStorage.setItem("study-group-email-for-signin", email);
    status.textContent = translate("authLinkSent");
  } catch (error) {
    status.textContent = translate("authGenericError", { error: error.message });
  }
}

function showSelfSignupForm(user) {
  const form = document.getElementById("self-signup-form");
  document.getElementById("auth-form").classList.add("hidden");
  form.classList.remove("hidden");
  document.getElementById("signup-email").value = user.email || "";
  document.getElementById("signup-status").textContent =
    translate("authPendingApproval");
}

function hideSelfSignupForm() {
  document.getElementById("self-signup-form").classList.add("hidden");
  document.getElementById("auth-form").classList.remove("hidden");
}

async function handleSelfSignupSubmit(event) {
  event.preventDefault();
  const user = currentAuthUser;
  const status = document.getElementById("signup-status");
  const submitButton = document.getElementById("btn-signup-submit");
  if (!user || !user.emailVerified || !user.email) {
    status.textContent = translate("authVerificationRequired");
    return;
  }

  const name = document.getElementById("signup-name").value.trim();
  if (name.length < 2 || name.includes("/")) {
    status.textContent = translate(
      name.includes("/")
        ? "studentNameSlash"
        : "authNameRequired",
    );
    return;
  }
  const jours = Array.from(
    document.querySelectorAll('input[name="signup-jours"]:checked'),
  ).map((input) => input.value);
  const heures = Array.from(
    document.querySelectorAll('input[name="signup-heures"]:checked'),
  ).map((input) => Number(input.value));
  if (jours.length === 0) {
    status.textContent = translate("authSignupNeedsDay");
    return;
  }
  if (heures.length === 0) {
    status.textContent = translate("authSignupNeedsSlot");
    return;
  }

  submitButton.disabled = true;
  status.textContent = "";
  try {
    const response = await fetch("/api/self-signup", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await user.getIdToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, jours, heures }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const signupErrorKeys = {
        name_already_in_use: "authSignupDuplicateName",
        account_already_registered: "authSignupAlreadyRegistered",
        signup_service_not_configured: "authSignupUnavailable",
      };
      if (signupErrorKeys[result.error]) {
        status.textContent = translate(signupErrorKeys[result.error]);
        return;
      }
      throw new Error(result.error || `HTTP ${response.status}`);
    }
    hideSelfSignupForm();
    await activateAuthenticatedUser(user);
    if (!document.getElementById("app-shell").classList.contains("hidden")) {
      alert(translate("authSignupSuccess"));
    }
  } catch (error) {
    status.textContent = translate("authGenericError", {
      error: error.message,
    });
  } finally {
    submitButton.disabled = false;
  }
}

async function activateAuthenticatedUser(user) {
  currentAuthUser = user;
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-gate").classList.remove("hidden");
  if (!user.emailVerified || !user.email) {
    document.getElementById("auth-status").textContent =
      translate("authVerificationRequired");
    await signOut(auth);
    return;
  }

  hideSelfSignupForm();
  const email = user.email.trim().toLowerCase();
  try {
    const allowlistSnapshot = await getDoc(
      doc(db, "student_email_allowlist", email),
    );
    if (!allowlistSnapshot.exists()) {
      showSelfSignupForm(user);
      return;
    }
    const profileId = allowlistSnapshot.data().profileId;
    const bindingRef = doc(db, "user_bindings", user.uid);
    const bindingSnapshot = await getDoc(bindingRef);
    if (
      bindingSnapshot.exists() &&
      bindingSnapshot.data().profileId !== profileId
    ) {
      throw new Error("Cette identité est déjà liée à un autre profil.");
    }
    if (!bindingSnapshot.exists()) {
      await setDoc(bindingRef, { email, profileId, isAdmin: false });
    }

    const profileSnapshot = await getDoc(doc(db, "etudiants", profileId));
    if (!profileSnapshot.exists()) {
      throw new Error("Le profil associé à cette adresse est introuvable.");
    }
    currentProfileId = profileId;
    currentProfile = { ...profileSnapshot.data(), profileId };
    currentUserName = currentProfile.nom;
    currentIsAdmin =
      bindingSnapshot.exists() && bindingSnapshot.data().isAdmin === true;
    document.getElementById("current-user-label").textContent =
      translate("authSignedInAs", { name: currentUserName });
    document.getElementById("auth-gate").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");
    startAuthenticatedListeners();
    renderApp();
  } catch (error) {
    document.getElementById("auth-status").textContent =
      translate("authGenericError", { error: error.message });
    await signOut(auth);
  }
}

function clearAuthenticatedState() {
  if (activeRoomId) closeStudyRoom();
  unsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  roomUnsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  archiveUnsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  unsubscribeHandlers = [];
  roomUnsubscribeHandlers = [];
  archiveUnsubscribeHandlers = [];
  currentAuthUser = null;
  currentProfileId = "";
  currentProfile = null;
  currentUserName = "";
  currentIsAdmin = false;
  document.getElementById("admin-email-input").value = "";
  document.getElementById("new-student-email").value = "";
  donneesMembres = [];
  roomsData = {};
  archivesList = [];
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-gate").classList.remove("hidden");
  hideSelfSignupForm();
}

function startAuthenticatedListeners() {
  unsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  archiveUnsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  unsubscribeHandlers = [];
  archiveUnsubscribeHandlers = [];
  const bindingRef = doc(db, "user_bindings", currentAuthUser.uid);
  const allowlistRef = doc(
    db,
    "student_email_allowlist",
    currentAuthUser.email.trim().toLowerCase(),
  );
  unsubscribeHandlers.push(
    onSnapshot(
      bindingRef,
      (snapshot) => {
        if (
          !snapshot.exists() ||
          snapshot.data().profileId !== currentProfileId ||
          snapshot.data().email !== currentAuthUser.email.trim().toLowerCase()
        ) {
          void signOut(auth);
          return;
        }
        const isAdminNow = snapshot.data().isAdmin === true;
        if (isAdminNow !== currentIsAdmin) {
          currentIsAdmin = isAdminNow;
          syncRoomListeners();
          syncArchiveListeners();
          renderApp();
        }
      },
      () => {
        void signOut(auth);
      },
    ),
  );
  unsubscribeHandlers.push(
    onSnapshot(
      allowlistRef,
      (snapshot) => {
        if (
          !snapshot.exists() ||
          snapshot.data().profileId !== currentProfileId
        ) {
          void signOut(auth);
        }
      },
      () => {
        void signOut(auth);
      },
    ),
  );
  unsubscribeHandlers.push(
    onSnapshot(collection(db, "etudiants"), (snapshot) => {
      donneesMembres = snapshot.docs.map((memberSnapshot) => ({
        ...memberSnapshot.data(),
        profileId: memberSnapshot.id,
      }));
      currentProfile =
        donneesMembres.find((member) => member.profileId === currentProfileId) ||
        currentProfile;
      if (currentProfile) {
        currentUserName = currentProfile.nom;
        document.getElementById("current-user-label").textContent =
          translate("authSignedInAs", { name: currentUserName });
      }
      if (currentIsAdmin) {
        void normalizeDefaultAdminProfiles().catch((error) =>
          alert(translate("errorStudentSave", { error: error.message })),
        );
      }
      syncRoomListeners();
      syncArchiveListeners();
      refreshStudentSelectOptions();
      if (
        activeRoomMeta &&
        !isEnrolledInSlot(activeRoomMeta.jour, activeRoomMeta.slotId)
      ) {
        closeStudyRoom();
      }
      renderApp();
    }),
  );
}

function syncRoomListeners() {
  roomUnsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  roomUnsubscribeHandlers = [];
  roomsData = {};
  const roomIds = currentIsAdmin
    ? null
    : (currentProfile?.jours || []).flatMap((day) =>
        (currentProfile?.heures || []).map((slotId) => `${day}_slot_${slotId}`),
      );
  const receiveRoom = (roomId, snapshot) => {
    if (snapshot.exists()) {
      roomsData[roomId] = canonicalizeRoomNames(snapshot.data());
    } else {
      delete roomsData[roomId];
    }
    if (activeRoomId) renderStudyRoomContent();
    renderApp();
  };
  if (roomIds === null) {
    roomUnsubscribeHandlers.push(
      onSnapshot(collection(db, "study_rooms"), (snapshot) => {
        roomsData = {};
        snapshot.forEach((roomSnapshot) => {
          roomsData[roomSnapshot.id] = canonicalizeRoomNames(
            roomSnapshot.data(),
          );
        });
        if (activeRoomId) renderStudyRoomContent();
        renderApp();
      }),
    );
  } else {
    roomIds.forEach((roomId) => {
      roomUnsubscribeHandlers.push(
        onSnapshot(doc(db, "study_rooms", roomId), (snapshot) =>
          receiveRoom(roomId, snapshot),
        ),
      );
    });
  }
}

function syncArchiveListeners() {
  archiveUnsubscribeHandlers.forEach((unsubscribe) => unsubscribe());
  archiveUnsubscribeHandlers = [];
  const archivesByRoom = new Map();
  const updateArchives = () => {
    archivesList = [...archivesByRoom.values()]
      .flat()
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    if (currentTab === 4) renderArchivesTab();
  };
  if (currentIsAdmin) {
    archiveUnsubscribeHandlers.push(
      onSnapshot(collection(db, "sessions_archives"), (snapshot) => {
        archivesByRoom.set(
          "all",
          snapshot.docs.map((archiveSnapshot) => ({
            ...archiveSnapshot.data(),
            id: archiveSnapshot.id,
            ...canonicalizeArchiveNames(archiveSnapshot.data()),
          })),
        );
        updateArchives();
      }),
    );
    return;
  }
  (currentProfile?.jours || []).forEach((day) => {
    (currentProfile?.heures || []).forEach((slotId) => {
      const roomKey = `${day}_slot_${slotId}`;
      const archiveQuery = query(
        collection(db, "sessions_archives"),
        where("jour", "==", day),
        where("slotId", "==", slotId),
      );
      archiveUnsubscribeHandlers.push(
        onSnapshot(archiveQuery, (snapshot) => {
          archivesByRoom.set(
            roomKey,
            snapshot.docs.map((archiveSnapshot) => ({
              ...archiveSnapshot.data(),
              id: archiveSnapshot.id,
              ...canonicalizeArchiveNames(archiveSnapshot.data()),
            })),
          );
          updateArchives();
        }),
      );
    });
  });
  updateArchives();
}

function canonicalizeDisplayName(name) {
  if (name === "Salomé") return "Saloumeh";
  if (name === "Thierry (vous)") return "Thierry Beugre";
  return name;
}

function canonicalizeArchiveNames(archive) {
  return {
    ...archive,
    leader: canonicalizeDisplayName(archive.leader),
    participants: (archive.participants || []).map(canonicalizeDisplayName),
    objectives: (archive.objectives || []).map((objective) => ({
      ...objective,
      validatedBy: canonicalizeDisplayName(objective.validatedBy),
    })),
    concerns: (archive.concerns || []).map((concern) => ({
      ...concern,
      author: canonicalizeDisplayName(concern.author),
    })),
  };
}

function canonicalizeRoomNames(room) {
  room.leader = canonicalizeDisplayName(room.leader);
  room.deputy = canonicalizeDisplayName(room.deputy);
  if (!room.leaderProfileId) {
    room.leaderProfileId = donneesMembres.find(
      (member) => member.nom === room.leader,
    )?.profileId || "";
  }
  if (!room.deputyProfileId) {
    room.deputyProfileId = donneesMembres.find(
      (member) => member.nom === room.deputy,
    )?.profileId || "";
  }
  room.objectives = (room.objectives || []).map((objective) => ({
    ...objective,
    validatedBy: canonicalizeDisplayName(objective.validatedBy),
  }));
  room.concerns = (room.concerns || []).map((concern) => ({
    ...concern,
    author: canonicalizeDisplayName(concern.author),
  }));
  if (room.energyVotes) {
    ["Salomé", "Thierry (vous)"].forEach((oldName) => {
      const newName = canonicalizeDisplayName(oldName);
      if (room.energyVotes[oldName]) {
        room.energyVotes[newName] =
          room.energyVotes[newName] || room.energyVotes[oldName];
        delete room.energyVotes[oldName];
      }
    });
  }
  return room;
}

function getRoomLeaderName(room, role = "leader") {
  const profileId = getRoomLeaderProfileId(room, role);
  return (
    donneesMembres.find((member) => member.profileId === profileId)?.nom ||
    room[role] ||
    ""
  );
}

function getRoomLeaderProfileId(room, role = "leader") {
  return (
    room[`${role}ProfileId`] ||
    donneesMembres.find(
      (member) =>
        member.nom === canonicalizeDisplayName(room[role]),
    )?.profileId ||
    ""
  );
}

let defaultAdminsNormalized = false;
let defaultAdminsNormalizationInFlight = false;
async function normalizeDefaultAdminProfiles() {
  if (
    defaultAdminsNormalized ||
    defaultAdminsNormalizationInFlight ||
    !currentIsAdmin
  ) return;
  const defaultAdmins = new Map([
    ["salomé", "Saloumeh"],
    ["saloumeh", "Saloumeh"],
    ["thierry (vous)", "Thierry Beugre"],
    ["thierry beugre", "Thierry Beugre"],
    ["peter giubernea", "Peter Giubernea"],
  ]);
  const updates = donneesMembres
    .filter((member) => {
      const desiredName = defaultAdmins.get(member.nom.toLocaleLowerCase("fr"));
      return desiredName && (member.nom !== desiredName || member.role !== "admin");
    })
    .map((member) => {
      const nom = defaultAdmins.get(member.nom.toLocaleLowerCase("fr"));
      return setDoc(
        doc(db, "etudiants", member.profileId),
        { nom, role: "admin" },
        { merge: true },
      );
    });
  defaultAdminsNormalizationInFlight = true;
  try {
    await Promise.all(updates);
    defaultAdminsNormalized = true;
  } finally {
    defaultAdminsNormalizationInFlight = false;
  }
}

function sortMembersByName(members) {
  return [...members].sort((a, b) =>
    a.nom.localeCompare(b.nom, currentLang, { sensitivity: "base" }),
  );
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function translate(key, values = {}) {
  let text = i18n[currentLang][key] ?? i18n.fr[key] ?? key;
  Object.entries(values).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });
  return text;
}

function applyStaticTranslations() {
  const memberCount = donneesMembres.length;
  Object.entries(staticTextTargets).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) {
      element.innerHTML = translate(key, { count: memberCount });
    }
  });
  Object.entries(placeholderTargets).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) element.placeholder = translate(key);
  });
  Object.entries(titleTargets).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) element.title = translate(key);
  });
  document.getElementById("txt-badge-members").textContent =
    translate("membersCount", { count: memberCount });
  document.getElementById("btn-refresh").title = translate("refreshTitle");
  document.getElementById("current-user-label").textContent =
    currentUserName
      ? translate("authSignedInAs", { name: currentUserName })
      : "";
  document.title = `${translate("appTitle")} — #study-group`;
  document.documentElement.lang = currentLang;
  document
    .querySelectorAll("#modal-days-grid [data-day-name]")
    .forEach((label) => {
      const dayIndex = joursSemaineFr.indexOf(label.dataset.dayName);
      label.textContent = i18n[currentLang].daysNames[dayIndex];
    });
}

function updateLanguageButtonStyles() {
  const activeClass =
    "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-slate-100 transition";
  const inactiveClass =
    "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white transition";
  [
    ["btn-fr", "fr"],
    ["auth-btn-fr", "fr"],
    ["btn-en", "en"],
    ["auth-btn-en", "en"],
  ].forEach(([id, language]) => {
    const button = document.getElementById(id);
    if (button) {
      button.className =
        currentLang === language ? activeClass : inactiveClass;
    }
  });
}

window.changeLang = function (lang) {
  if (!i18n[lang]) return;
  currentLang = lang;
  localStorage.setItem("study-group-language", lang);
  updateLanguageButtonStyles();
  applyStaticTranslations();
  populateSignupAvailabilityChoices();
  renderApp();
  if (activeRoomId) renderStudyRoomContent();
};

window.switchTab = function (tab) {
  currentTab = tab;
  for (let i = 1; i <= 4; i++) {
    const btn = document.getElementById(`tab-${i}`);
    const content = document.getElementById(`content-tab-${i}`);
    if (i === tab) {
      btn.className =
        "p-3 rounded-xl bg-slate-900 text-white transition shadow-sm font-bold text-xs flex items-center justify-center gap-1";
      content.classList.remove("hidden");
    } else {
      btn.className =
        "p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition text-xs font-bold flex items-center justify-center gap-1";
      content.classList.add("hidden");
    }
  }
  renderApp();
};

function renderApp() {
  applyStaticTranslations();
  renderDayFilters();
  if (currentTab === 1) renderClassesTab();
  if (currentTab === 2) renderMembersTab();
  if (currentTab === 3) renderMatrixTab();
  if (currentTab === 4) renderArchivesTab();
}

window.renderApp = renderApp;

function renderDayFilters() {
  const container = document.getElementById("day-filters");
  container.innerHTML = "";
  const allActive = currentDayFilter === "All";
  container.innerHTML += `<button onclick="setDayFilter('All')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${allActive ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">${translate("allDays")}</button>`;

  joursSemaineFr.forEach((jourFr, idx) => {
    const jourNom = i18n[currentLang].daysNames[idx];
    const active = currentDayFilter === jourFr;
    container.innerHTML += `<button onclick="setDayFilter('${jourFr}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${active ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">${jourNom}</button>`;
  });
}

window.setDayFilter = function (day) {
  currentDayFilter = day;
  renderApp();
};

function getStudentCountForSlot(day, slotId) {
  return donneesMembres.filter(
    (member) =>
      member.role !== "admin" &&
      (member.jours || []).includes(day) &&
      (member.heures || []).includes(slotId),
  ).length;
}

function isEnrolledInSlot(day, slotId) {
  return Boolean(
    currentIsAdmin ||
      (currentProfile &&
        (currentProfile.jours || []).includes(day) &&
        (currentProfile.heures || []).includes(slotId)),
  );
}

function renderClassesTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("classes-container");
  container.innerHTML = "";
  const hideEmpty = document.getElementById("filter-empty").checked;
  let displayedSlotCount = 0;
  joursSemaineFr.forEach((jourFr, idx) => {
    if (currentDayFilter !== "All" && currentDayFilter !== jourFr) return;
    const jourNom = currentLang === "fr" ? jourFr : joursSemaineEn[idx];
    const maxStudentCountForDay = Math.max(
      0,
      ...horaires.map((horaire) =>
        getStudentCountForSlot(jourFr, horaire.id),
      ),
    );

    let dayCard = document.createElement("div");
    dayCard.className =
      "bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4 mb-4";

    let dayHtml = `
            <div class="flex items-center justify-between border-b pb-3">
                <h3 class="text-base font-extrabold text-slate-900 flex items-center gap-2"><span>📅</span> ${jourNom}</h3>
                <span class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">${t.studyDayBadge}</span>
            </div>
            <div class="space-y-3">
        `;

    let slotsInDayCount = 0;
    horaires.forEach((h) => {
      const slotLabel = currentLang === "fr" ? h.labelFr : h.labelEn;
      const creneau = new CreneauEtude(jourFr, slotLabel);
      const membresDuCreneau = sortMembersByName(
        donneesMembres.filter(
          (m) =>
            m.role !== "admin" &&
            (m.jours || []).includes(jourFr) &&
            (m.heures || []).includes(h.id),
        ),
      );
      membresDuCreneau.forEach((m) => creneau.ajouterMembre(m.nom, m.role));
      const studentCount = getStudentCountForSlot(jourFr, h.id);

      if (!hideEmpty || studentCount > 0) {
        slotsInDayCount++;
        displayedSlotCount++;
        const isMajority =
          studentCount > 0 && studentCount === maxStudentCountForDay;
        const roomId = `${jourFr}_slot_${h.id}`;
        const roomInfo = roomsData[roomId];
        const canOpenRoom = isEnrolledInSlot(jourFr, h.id);
        const roomLeaderName = roomInfo ? getRoomLeaderName(roomInfo) : "";
        const leaderName = roomLeaderName
          ? `👑 ${escapeHtml(roomLeaderName)}`
          : `👑 ${t.noLeader}`;
        const locationText = roomInfo?.location
          ? `📍 ${escapeHtml(roomInfo.location)}`
          : `📍 ${t.noLoc}`;
        const objCount = roomInfo?.objectives?.length || 0;

        dayHtml += `
                    <div class="p-4 rounded-2xl border ${isMajority ? "bg-gradient-to-br from-emerald-800 to-emerald-950 text-white border-emerald-700" : "bg-slate-50 border-slate-100 text-slate-800"} space-y-3">
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                            <div>
                                <span class="font-bold uppercase tracking-wider ${isMajority ? "text-emerald-200" : "text-blue-600"}">${t.slotWord} #${h.id} : ${slotLabel}${isMajority ? ` <span class="ml-1 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] text-slate-900">${t.majorityLabel}</span>` : ""}</span>
                                <div class="text-[11px] mt-0.5 ${isMajority ? "text-emerald-100" : "text-slate-500"}">${leaderName} • ${locationText} • 🎯 ${objCount} obj. • 👥 ${studentCount} ${t.studentsWord}</div>
                            </div>
                            <button ${canOpenRoom ? "" : "disabled"} title="${canOpenRoom ? "" : translate("authAccessDenied")}" onclick="openStudyRoom('${jourFr}', ${h.id})" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition shadow-xs flex items-center gap-1.5 ${canOpenRoom ? (isMajority ? "bg-amber-400 hover:bg-amber-300 text-slate-950" : "bg-slate-900 hover:bg-slate-800 text-white") : "bg-slate-300 text-slate-600 cursor-not-allowed"}">${canOpenRoom ? t.openRoomBtn : `🔒 ${t.openRoomBtn}`}</button>
                        </div>
                        <div class="flex flex-wrap gap-1.5 pt-1">
                `;
        creneau.membres.forEach((m) => {
          let badgeStyle = isMajority
            ? "bg-emerald-900/80 text-white border-emerald-600"
            : "bg-white text-slate-700 border-slate-200";
          if (m.role === "admin")
            badgeStyle =
              "bg-purple-100 text-purple-700 border-purple-200 font-bold";
          dayHtml += `<span class="text-xs px-2.5 py-1 rounded-full border ${badgeStyle}">${escapeHtml(m.nom)}${m.role === "admin" ? t.adminSuffix : ""}</span>`;
        });
        dayHtml += `</div></div>`;
      }
    });

    if (slotsInDayCount === 0 && hideEmpty) return;
    dayHtml += `</div>`;
    dayCard.innerHTML = dayHtml;
    container.appendChild(dayCard);
  });
  document.getElementById("classes-count-badge").textContent =
    translate("classesCount", { count: displayedSlotCount });
}

window.openStudyRoom = async function (jourFr, slotId) {
  const horaireObj = horaires.find((h) => h.id === slotId);
  if (!horaireObj) return;
  if (!isEnrolledInSlot(jourFr, slotId)) {
    alert(translate("authAccessDenied"));
    return;
  }
  const slotLabel =
    currentLang === "fr" ? horaireObj.labelFr : horaireObj.labelEn;
  const jourDisplay =
    i18n[currentLang].daysNames[joursSemaineFr.indexOf(jourFr)];
  const membresDuCreneau = sortMembersByName(
    donneesMembres.filter(
      (m) =>
        m.role !== "admin" &&
        (m.jours || []).includes(jourFr) &&
        (m.heures || []).includes(slotId),
    ),
  );
  const etudiantsDuCreneau = membresDuCreneau.map((m) => m.nom);
  const roomParticipants = currentIsAdmin
    ? [...etudiantsDuCreneau, currentUserName]
    : etudiantsDuCreneau;

  const roomId = `${jourFr}_slot_${slotId}`;
  const roomRef = doc(db, "study_rooms", roomId);
  const initialRoom = {
    jour: jourFr,
    slotId,
    horaireLabel: slotLabel,
    leader: etudiantsDuCreneau[0] || "",
    leaderProfileId: membresDuCreneau[0]?.profileId || "",
    deputy: "",
    location: "",
    energy: "🔥 Normal",
    instructions: "",
    objectives: [],
    files: [],
    studentCount: etudiantsDuCreneau.length,
  };
  try {
    const room = await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      if (snapshot.exists()) return snapshot.data();
      transaction.set(roomRef, initialRoom);
      return initialRoom;
    });
    roomsData[roomId] = canonicalizeRoomNames(room);
  } catch (error) {
    alert(translate("roomInitError", { error: error.message }));
    return;
  }

  activeRoomId = roomId;
  activeRoomMeta = {
    jour: jourFr,
    slotId: slotId,
    horaireLabel: slotLabel,
    participants: roomParticipants,
    studentNames: etudiantsDuCreneau,
  };

  document.getElementById("room-title").textContent =
    `${jourDisplay} — Créneau #${slotId} (${slotLabel})`;
  document.getElementById("room-participants").textContent =
    translate("roomParticipants", {
      count: roomParticipants.length,
      names: roomParticipants.join(", "),
    });

  resetRoomTimer();
  renderStudyRoomContent();
  document.getElementById("study-room-modal").classList.remove("hidden");
  document.getElementById("study-room-modal").classList.add("flex");
};

function isRoomManager(room = roomsData[activeRoomId]) {
  return Boolean(
    currentUserName &&
      room &&
      (currentIsAdmin ||
        currentProfileId === room.leaderProfileId ||
        currentProfileId === room.deputyProfileId ||
        currentUserName === room.leader ||
        currentUserName === room.deputy),
  );
}

function canChangeRoomLeadership(room = roomsData[activeRoomId]) {
  return Boolean(room && (!room.sessionStarted || isRoomManager(room)));
}

function getEnergyVoteStatus(vote, now = Date.now()) {
  const status = typeof vote === "string" ? vote : vote?.status;
  const updatedAt =
    vote && typeof vote === "object" ? Number(vote.updatedAt) || 0 : 0;
  if (
    (status === "🔥" || status === "🤔") &&
    (!updatedAt || now - updatedAt >= ENERGY_RESET_DELAY_MS)
  ) {
    return null;
  }
  return ["🔥", "🤔", "☕"].includes(status) ? status : null;
}

function getEnergyCounts(room, studentNames = activeRoomMeta?.studentNames || []) {
  const votes = room.energyVotes || {};
  return studentNames.reduce(
    (counts, name) => {
      const status = getEnergyVoteStatus(votes[name]);
      if (status === "🔥") counts.energetic++;
      if (status === "🤔") counts.confused++;
      if (status === "☕") counts.tired++;
      return counts;
    },
    { energetic: 0, confused: 0, tired: 0 },
  );
}

function getBreakResumeAt(room) {
  const resumeAt = Number(room.resumeAt) || 0;
  const breakUntil = Number(room.breakUntil) || 0;
  return resumeAt || (breakUntil ? breakUntil + BREAK_RESUME_WARNING_MS : 0);
}

function isBreakActive(room, now = Date.now()) {
  return getBreakResumeAt(room) > now;
}

function renderRoomControls() {
  if (!activeRoomId || !activeRoomMeta) return;
  const t = i18n[currentLang];
  const room = roomsData[activeRoomId];
  const canManage = isRoomManager(room);
  document.getElementById("room-current-user").textContent = currentUserName;

  const leaderName = getRoomLeaderName(room);
  const deputyName = getRoomLeaderName(room, "deputy");
  const leaderSelect = document.getElementById("room-leader-select");
  const canChangeLeadership = canChangeRoomLeadership(room);
  leaderSelect.replaceChildren();
  activeRoomMeta.participants.forEach((name) => {
    const member = donneesMembres.find((item) => item.nom === name);
    leaderSelect.add(new Option(
      `${name}${member?.role === "admin" ? t.adminSuffix : ""}`,
      name,
    ));
  });
  leaderSelect.value = leaderName;
  leaderSelect.disabled = !canChangeLeadership;

  const deputySelect = document.getElementById("room-deputy-select");
  deputySelect.replaceChildren(new Option(t.noDeputy, ""));
  activeRoomMeta.participants
    .filter((name) => name !== leaderName)
    .forEach((name) => deputySelect.add(new Option(name, name)));
  deputySelect.value = deputyName;
  deputySelect.disabled = !canChangeLeadership;

  document.getElementById("room-location-input").readOnly = !canManage;
  document.getElementById("room-instructions").readOnly = !canManage;
  document
    .getElementById("objective-editor-controls")
    .classList.toggle("hidden", !canManage);
  const breakInProgress = isBreakActive(room);
  document.getElementById("btn-start-timer").disabled =
    !canManage || breakInProgress;
  document.getElementById("btn-start-timer").textContent = breakInProgress
    ? t.timerPausedBreak
    : isTimerRunning
      ? t.timerPause
      : studiedSeconds > 0
        ? t.timerResume
        : t.timerStart;
  document.getElementById("timer-status-badge").textContent = breakInProgress
    ? t.timerPausedBreak
    : isTimerRunning
      ? t.breakResuming
      : studiedSeconds > 0
        ? t.timerPausedStatus
        : t.timerReady;
  const counts = getEnergyCounts(room);
  const fatigueThreshold = Math.ceil(activeRoomMeta.studentNames.length / 2);
  const warningPending = Number(room.breakWarningUntil) > Date.now();
  const manualBreakButton = document.getElementById("btn-manual-break");
  const canStartManualBreak =
    canManage &&
    counts.tired > 0 &&
    counts.tired < fatigueThreshold &&
    !breakInProgress &&
    !warningPending;
  manualBreakButton.classList.toggle("hidden", !canStartManualBreak);
  manualBreakButton.disabled = !canStartManualBreak;
  manualBreakButton.textContent = t.breakDecide;
  document
    .querySelectorAll("#energy-buttons button")
    .forEach((button) => (button.disabled = breakInProgress));
  document
    .getElementById("btn-archive-session")
    .classList.toggle("hidden", !canManage);
}

window.closeStudyRoom = function () {
  clearInterval(timerInterval);
  clearInterval(breakCountdownInterval);
  clearTimeout(breakMessageTimeout);
  breakCountdownInterval = null;
  breakMessageTimeout = null;
  isTimerRunning = false;
  activeBreakUntil = null;
  resumeTimerAfterBreak = false;
  activeRoomId = null;
  activeRoomMeta = null;
  document.getElementById("study-room-modal").classList.add("hidden");
  document.getElementById("study-room-modal").classList.remove("flex");
};

function renderStudyRoomContent() {
  if (!activeRoomId || !roomsData[activeRoomId]) return;
  const room = roomsData[activeRoomId];
  renderRoomControls();

  const locEl = document.getElementById("room-location-input");
  if (document.activeElement !== locEl) locEl.value = room.location || "";
  const instrEl = document.getElementById("room-instructions");
  if (document.activeElement !== instrEl)
    instrEl.value = room.instructions || "";

  // Affichage public et temps réel de tous les objectifs pour tous les étudiants
  const objList = document.getElementById("objectives-list");
  objList.innerHTML = "";
  const objectives = room.objectives || [];
  const validatedCount = objectives.filter((o) => o.validated).length;
  document.getElementById("objectives-progress").textContent =
    translate("objectivesProgress", {
      validated: validatedCount,
      total: objectives.length,
    });

  if (objectives.length === 0) {
    objList.innerHTML = `<p class="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">${translate("noObjectives")}</p>`;
  } else {
    objectives.forEach((obj, index) => {
      objList.innerHTML += `
                <div class="p-3.5 rounded-2xl border ${obj.validated ? "bg-emerald-50/70 border-emerald-200" : "bg-white border-slate-200"} space-y-2 transition">
                    <div class="flex items-start justify-between gap-2">
                        <label class="flex items-start gap-2.5 cursor-pointer flex-1">
                            <input type="checkbox" ${obj.validated ? "checked" : ""} ${isRoomManager(room) ? "" : "disabled"} onchange="toggleObjectiveValidation(${index})" class="mt-0.5 rounded text-emerald-600 w-4 h-4">
                            <div>
                                <span class="text-xs font-bold ${obj.validated ? "line-through text-emerald-900" : "text-slate-900"}">${escapeHtml(obj.title)}</span>
                                ${obj.validated ? `<span class="block text-[10px] font-semibold text-emerald-700">${translate("validatedBy", { name: escapeHtml(obj.validatedBy || translate("student")) })}</span>` : `<span class="block text-[10px] text-slate-400">${translate("proposed")}</span>`}
                            </div>
                        </label>
                        ${isRoomManager(room) ? `<button onclick="deleteObjective(${index})" class="text-slate-400 hover:text-red-500 text-xs font-bold px-1.5" title="${translate("remove")}">✕</button>` : ""}
                    </div>
                    <!-- Résumé partagé visible par tout le monde -->
                    <div class="pl-6">
                        <textarea rows="2" ${isRoomManager(room) ? `onblur="updateObjectiveSummary(${index}, this.value)"` : "readonly"} placeholder="${translate("summaryPlaceholder")}" class="w-full text-xs border border-slate-200 rounded-xl p-2 ${isRoomManager(room) ? "bg-slate-50" : "bg-slate-100"} focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500">${escapeHtml(obj.summary || "")}</textarea>
                    </div>
                </div>
            `;
    });
  }

  // Fichiers upload externe
  const filesList = document.getElementById("shared-files-list");
  const concernsList = document.getElementById("concerns-list");
  concernsList.replaceChildren();
  const concerns = Array.isArray(room.concerns) ? room.concerns : [];
  if (concerns.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "text-xs text-slate-400 italic";
    emptyMessage.textContent = translate("noConcerns");
    concernsList.appendChild(emptyMessage);
  } else {
    concerns.forEach((concern) => {
      const card = document.createElement("div");
      card.className =
        "p-3 rounded-xl bg-amber-50 border border-amber-100 space-y-1";
      const meta = document.createElement("div");
      meta.className = "flex justify-between gap-2 text-[10px] font-bold text-amber-900";
      const author = document.createElement("span");
      author.textContent = concern.author || translate("student");
      const createdAt = document.createElement("span");
      createdAt.className = "font-normal text-amber-700";
      createdAt.textContent = Number.isFinite(concern.createdAt)
        ? new Date(concern.createdAt).toLocaleString()
        : "";
      const text = document.createElement("p");
      text.className = "text-xs text-slate-800 whitespace-pre-wrap";
      text.textContent = concern.text || "";
      meta.append(author, createdAt);
      card.append(meta, text);
      concernsList.appendChild(card);
    });
  }
  const canPostConcern = activeRoomMeta.studentNames.includes(currentUserName);
  document.getElementById("concern-input").disabled = !canPostConcern;
  document.getElementById("btn-add-concern").disabled = !canPostConcern;
  document
    .getElementById("concern-identity-hint")
    .classList.toggle("hidden", canPostConcern);

  filesList.innerHTML = "";
  const files = Array.isArray(room.files) ? room.files : [];
  files.forEach((file, idx) => {
    if (!file || typeof file !== "object") return;
    const row = document.createElement("div");
    row.className =
      "flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs";

    const link = document.createElement("a");
    const fileUrl = typeof file.url === "string" ? file.url : "";
    if (file.storagePath) {
      link.href = "#";
      link.addEventListener("click", async (event) => {
        event.preventDefault();
        try {
          const blob = await getBlob(
            ref(storage, file.storagePath),
            25 * 1024 * 1024,
          );
          const objectUrl = URL.createObjectURL(blob);
          const downloadLink = document.createElement("a");
          downloadLink.href = objectUrl;
          downloadLink.download = file.title || "fichier";
          downloadLink.click();
          setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
        } catch (error) {
          alert(translate("errorFileDownload", { error: error.message }));
        }
      });
    } else if (fileUrl.startsWith("data:")) {
      link.href = fileUrl;
      link.download = file.title || "fichier";
    } else {
      try {
        const parsedUrl = new URL(fileUrl);
        if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
          link.href = parsedUrl.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
      } catch {
        // A malformed or legacy file entry is shown without a clickable URL.
      }
    }
    link.className =
      "text-blue-600 hover:underline font-semibold truncate max-w-[85%]";
    link.textContent = `🔗 ${file.title || translate("sharedFile")}`;

    row.appendChild(link);
    if (isRoomManager(room)) {
      const removeButton = document.createElement("button");
      removeButton.className =
        "text-slate-400 hover:text-red-500 text-[11px]";
      removeButton.textContent = "✕";
      removeButton.title = translate("remove");
      removeButton.addEventListener("click", () => removeSharedFile(idx));
      row.appendChild(removeButton);
    }
    filesList.appendChild(row);
  });

  const studentNames = activeRoomMeta.studentNames;
  const { tired, energetic, confused } = getEnergyCounts(room, studentNames);
  document.getElementById("energy-status").textContent = translate(
    "energyStatus",
    { energetic, confused, tired, total: studentNames.length },
  );
  updateSharedBreakStatus(activeRoomId, room);
  startRoomStateTicker(activeRoomId);
}

function formatCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function playRoomSignal(phase) {
  const AudioContextConstructor =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;

  try {
    const context = new AudioContextConstructor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value =
      phase === "break-start" || phase === "resume" ? 660 : 880;
    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => context.close();
    const startTone = () => {
      oscillator.start();
      oscillator.stop(context.currentTime + 0.3);
    };
    if (context.state === "suspended") {
      context.resume().then(startTone).catch((error) => {
        console.warn("Le signal sonore est bloqué par le navigateur.", error);
        context.close();
      });
    } else {
      startTone();
    }
  } catch (error) {
    console.warn("Impossible de jouer le signal sonore.", error);
  }
}

function announceRoomEvent(roomId, phase, timestamp) {
  const key = `${roomId}:${phase}:${timestamp}`;
  if (lastRoomSignalKey === key) return;
  lastRoomSignalKey = key;
  playRoomSignal(phase);
}

function renderEnergySummary(roomId) {
  if (activeRoomId !== roomId || !roomsData[roomId]) return;
  const room = roomsData[roomId];
  const counts = getEnergyCounts(room, activeRoomMeta?.studentNames || []);
  document.getElementById("energy-status").textContent =
    translate("energyStatus", {
      ...counts,
      total: activeRoomMeta.studentNames.length,
    });
}

function startRoomStateTicker(roomId) {
  if (breakCountdownInterval) return;
  breakCountdownInterval = setInterval(() => {
    if (activeRoomId !== roomId) {
      clearInterval(breakCountdownInterval);
      breakCountdownInterval = null;
      return;
    }
    expireEnergyVotes(roomId);
    const room = roomsData[roomId];
    if (!room) return;
    renderEnergySummary(roomId);
    updateSharedBreakStatus(roomId, room);
  }, 1000);
}

function expireEnergyVotes(roomId) {
  const room = roomsData[roomId];
  const votes = room?.energyVotes || {};
  const vote = votes[currentUserName];
  const status = typeof vote === "string" ? vote : vote?.status;
  if (!["🔥", "🤔"].includes(status) || getEnergyVoteStatus(vote) !== null)
    return;

  const key = `${roomId}:${currentUserName}:${vote?.updatedAt || 0}`;
  if (energyExpiryInFlight.has(key)) return;
  energyExpiryInFlight.add(key);

  const roomRef = doc(db, "study_rooms", roomId);
  runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(roomRef);
    if (!snapshot.exists()) return null;
    const latestVotes = { ...(snapshot.data().energyVotes || {}) };
    const latestVote = latestVotes[currentUserName];
    if (
      latestVote &&
      getEnergyVoteStatus(latestVote) === null &&
      (typeof latestVote === "string" ? latestVote : latestVote.status) ===
        status
    ) {
      delete latestVotes[currentUserName];
    }
    transaction.set(roomRef, { energyVotes: latestVotes }, { merge: true });
    return latestVotes;
  })
    .then((latestVotes) => {
      if (!latestVotes) return;
      roomsData[roomId] = { ...roomsData[roomId], energyVotes: latestVotes };
      renderEnergySummary(roomId);
    })
    .catch((error) => {
      alert(translate("errorEnergyReset", { error: error.message }));
    }).finally(() => {
      energyExpiryInFlight.delete(key);
    });
}

function updateSharedBreakStatus(roomId, room) {
  if (activeRoomId !== roomId) return;
  const t = i18n[currentLang];
  const status = document.getElementById("room-break-status");
  const now = Date.now();
  const warningUntil = Number(room.breakWarningUntil) || 0;
  const breakUntil = Number(room.breakUntil) || 0;
  const resumeAt = getBreakResumeAt(room);

  if (breakUntil && resumeAt <= now) {
    status.classList.remove("hidden");
    announceRoomEvent(roomId, "resume", resumeAt);
    status.textContent = t.breakFinished;
    completeSharedBreak(roomId, breakUntil, resumeAt);
    return;
  }

  if (breakUntil && resumeAt > now) {
    if (activeBreakUntil !== breakUntil) {
      activeBreakUntil = breakUntil;
      resumeTimerAfterBreak = isTimerRunning;
      if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
      }
      clearTimeout(breakMessageTimeout);
      document.getElementById("break-alert-banner").classList.add("hidden");
      document.getElementById("btn-start-timer").disabled = true;
      document.getElementById("btn-start-timer").textContent = t.timerPausedBreak;
      document.getElementById("timer-status-badge").textContent =
        t.timerPausedBreak;
      announceRoomEvent(roomId, "break-start", breakUntil);
    }

    status.classList.remove("hidden");
    if (now < breakUntil) {
      status.textContent = translate("breakInProgress", {
        time: formatCountdown(breakUntil - now),
      });
    } else {
      announceRoomEvent(roomId, "resume-warning", resumeAt);
      status.textContent = translate("resumeCountdown", {
        time: formatCountdown(resumeAt - now),
      });
    }
    return;
  }

  if (warningUntil > now) {
    status.classList.remove("hidden");
    announceRoomEvent(roomId, "break-warning", warningUntil);
    status.textContent = translate(
      room.breakTrigger === "manual"
        ? "manualBreakCountdown"
        : "breakCountdown",
      { time: formatCountdown(warningUntil - now) },
    );
    return;
  }

  if (warningUntil && warningUntil <= now) {
    status.classList.remove("hidden");
    status.textContent = t.breakStarting;
    startScheduledBreak(roomId, warningUntil);
    return;
  }

  if (activeBreakUntil !== null) {
    finishSharedBreak(roomId, activeBreakUntil);
  } else if (!breakMessageTimeout) {
    status.classList.add("hidden");
  }
}

function startScheduledBreak(roomId, warningUntil) {
  const key = `${roomId}:start:${warningUntil}`;
  if (breakTransitionInFlight.has(key)) return;
  breakTransitionInFlight.add(key);
  const roomRef = doc(db, "study_rooms", roomId);

  runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(roomRef);
    if (!snapshot.exists()) return null;
    const room = snapshot.data();
    if (
      Number(room.breakWarningUntil) !== warningUntil ||
      warningUntil > Date.now() ||
      isBreakActive(room)
    ) {
      return null;
    }

    if (room.breakTrigger === "majority") {
      const studentCount = Number(room.studentCount) || 0;
      const tiredCount = Object.values(room.energyVotes || {}).filter(
        (vote) => getEnergyVoteStatus(vote) === "☕",
      ).length;
      if (
        !studentCount ||
        tiredCount < Math.ceil(studentCount / 2)
      ) {
        transaction.set(
          roomRef,
          { breakWarningUntil: 0, breakTrigger: "" },
          { merge: true },
        );
        return { cancelled: true };
      }
    }

    const breakUntil = Date.now() + BREAK_DURATION_MS;
    const resumeAt = breakUntil + BREAK_RESUME_WARNING_MS;
    transaction.set(
      roomRef,
      {
        breakWarningUntil: 0,
        breakTrigger: "",
        breakUntil,
        resumeAt,
        energyVotes: {},
      },
      { merge: true },
    );
    return { breakUntil, resumeAt, energyVotes: {} };
  })
    .then((result) => {
      if (!result) return;
      roomsData[roomId] = {
        ...roomsData[roomId],
        ...result,
        ...(result.cancelled
          ? { breakWarningUntil: 0, breakTrigger: "" }
          : {}),
      };
      if (activeRoomId === roomId) renderStudyRoomContent();
    })
    .catch((error) => {
      alert(translate("errorBreakStart", { error: error.message }));
    });
}

function completeSharedBreak(roomId, breakUntil, resumeAt) {
  const key = `${roomId}:complete:${breakUntil}`;
  if (breakTransitionInFlight.has(key)) return;
  breakTransitionInFlight.add(key);
  const roomRef = doc(db, "study_rooms", roomId);

  runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(roomRef);
    if (!snapshot.exists()) return false;
    const room = snapshot.data();
    if (
      Number(room.breakUntil) !== breakUntil ||
      getBreakResumeAt(room) !== resumeAt ||
      Date.now() < resumeAt
    ) {
      return false;
    }
    transaction.set(
      roomRef,
      {
        breakWarningUntil: 0,
        breakTrigger: "",
        breakUntil: 0,
        resumeAt: 0,
        energyVotes: {},
      },
      { merge: true },
    );
    return true;
  })
    .then((completed) => {
      if (completed) {
        roomsData[roomId] = {
          ...roomsData[roomId],
          breakWarningUntil: 0,
          breakTrigger: "",
          breakUntil: 0,
          resumeAt: 0,
          energyVotes: {},
        };
        finishSharedBreak(roomId, breakUntil, resumeAt);
      }
    })
    .catch((error) => {
      alert(translate("errorBreakEnd", { error: error.message }));
    });
}

function finishSharedBreak(
  roomId,
  breakUntil,
  resumeAt = breakUntil + BREAK_RESUME_WARNING_MS,
) {
  const key = `${roomId}:finish:${breakUntil}`;
  if (completedBreakKeys.has(key)) return;
  if (activeBreakUntil !== null && activeBreakUntil !== breakUntil) return;
  completedBreakKeys.add(key);
  announceRoomEvent(roomId, "resume", resumeAt);
  activeBreakUntil = null;
  const shouldResume = resumeTimerAfterBreak;
  resumeTimerAfterBreak = false;

  document.getElementById("room-break-status").classList.remove("hidden");
  document.getElementById("room-break-status").textContent =
    translate("breakFinished");
  document.getElementById("timer-status-badge").textContent =
    shouldResume ? translate("breakResuming") : translate("breakDone");
  document.getElementById("btn-start-timer").textContent =
    shouldResume ? translate("timerPause") : translate("timerResume");
  document.getElementById("btn-start-timer").disabled = !isRoomManager();
  renderRoomControls();
  renderEnergySummary(roomId);
  if (shouldResume) window.toggleSessionTimer();

  clearTimeout(breakMessageTimeout);
  breakMessageTimeout = setTimeout(() => {
    if (activeRoomId === roomId) {
      document.getElementById("room-break-status").classList.add("hidden");
    }
    breakMessageTimeout = null;
  }, 5000);
}

window.setEnergy = async function (status) {
  if (!activeRoomId || !["🔥", "🤔", "☕"].includes(status)) return;
  const roomId = activeRoomId;
  const studentNames = activeRoomMeta?.studentNames || [];
  if (!studentNames.includes(currentUserName)) {
    alert(translate("chooseProfileBeforeVote"));
    return;
  }
  if (isBreakActive(roomsData[roomId])) {
    alert(translate("energyUnavailableBreak"));
    return;
  }

  const roomRef = doc(db, "study_rooms", roomId);
  try {
    const updatedState = await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      const room = snapshot.exists() ? snapshot.data() : roomsData[roomId];
      const now = Date.now();
      if (isBreakActive(room, now)) return { blocked: true };
      const energyVotes = {
        ...(room.energyVotes || {}),
        [currentUserName]: { status, updatedAt: now },
      };
      const tiredCount = studentNames.filter(
        (name) => getEnergyVoteStatus(energyVotes[name], now) === "☕",
      ).length;
      const threshold = Math.ceil(studentNames.length / 2);
      let breakWarningUntil = Number(room.breakWarningUntil) || 0;
      let breakTrigger = room.breakTrigger || "";

      if (!isBreakActive(room, now)) {
        if (
          studentNames.length > 0 &&
          tiredCount >= threshold &&
          breakWarningUntil <= now
        ) {
          breakWarningUntil = now + BREAK_START_WARNING_MS;
          breakTrigger = "majority";
        } else if (
          tiredCount < threshold &&
          breakTrigger === "majority" &&
          breakWarningUntil > 0
        ) {
          breakWarningUntil = 0;
          breakTrigger = "";
        }
      }

      transaction.set(
        roomRef,
        {
          energyVotes,
          studentCount: studentNames.length,
          breakWarningUntil,
          breakTrigger,
        },
        { merge: true },
      );
      return {
        energyVotes,
        studentCount: studentNames.length,
        breakWarningUntil,
        breakTrigger,
      };
    });

    if (updatedState.blocked) {
      alert(translate("energyUnavailableBreak"));
      return;
    }
    roomsData[roomId] = { ...roomsData[roomId], ...updatedState };
    if (activeRoomId === roomId) renderStudyRoomContent();
  } catch (error) {
    alert(translate("errorVoteSave", { error: error.message }));
  }
};

async function scheduleRoomBreak(roomId, reason) {
  const roomRef = doc(db, "study_rooms", roomId);
  const studentCount = activeRoomMeta?.studentNames.length || 0;
  const warningUntil = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(roomRef);
    const room = snapshot.exists() ? snapshot.data() : roomsData[roomId];
    const now = Date.now();
    if (
      isBreakActive(room, now) ||
      Number(room.breakWarningUntil) > now
    ) {
      return false;
    }

    const scheduledWarningUntil = now + BREAK_START_WARNING_MS;
    transaction.set(
      roomRef,
      {
        studentCount,
        breakWarningUntil: scheduledWarningUntil,
        breakTrigger: reason,
      },
      { merge: true },
    );
    return scheduledWarningUntil;
  });

  if (!warningUntil) {
    alert(translate("breakAlreadyScheduled"));
    return false;
  }

  roomsData[roomId] = {
    ...roomsData[roomId],
    studentCount,
    breakWarningUntil: warningUntil,
    breakTrigger: reason,
  };
  if (activeRoomId === roomId) renderStudyRoomContent();
  return true;
}

window.startManualBreak = async function () {
  if (!activeRoomId || !isRoomManager()) return;
  if (getEnergyCounts(roomsData[activeRoomId]).tired === 0) {
    alert(translate("noTiredStudent"));
    return;
  }
  try {
    await scheduleRoomBreak(activeRoomId, "manual");
  } catch (error) {
    alert(translate("errorManualBreak", { error: error.message }));
  }
};

window.addConcern = async function (event) {
  event.preventDefault();
  if (!activeRoomId) return;
  if (!activeRoomMeta?.studentNames.includes(currentUserName)) {
    alert(translate("chooseProfileBeforeConcern"));
    return;
  }

  const input = document.getElementById("concern-input");
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  const roomId = activeRoomId;
  const concern = {
    author: currentUserName,
    text,
    createdAt: Date.now(),
  };
  const roomRef = doc(db, "study_rooms", roomId);
  try {
    const concerns = await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      const room = snapshot.exists() ? snapshot.data() : roomsData[roomId];
      const updatedConcerns = [
        ...(Array.isArray(room.concerns) ? room.concerns : []),
        concern,
      ];
      transaction.set(roomRef, { concerns: updatedConcerns }, { merge: true });
      return updatedConcerns;
    });
    roomsData[roomId] = { ...roomsData[roomId], concerns };
    input.value = "";
    if (activeRoomId === roomId) renderStudyRoomContent();
  } catch (error) {
    alert(translate("errorConcernSave", { error: error.message }));
  }
};

window.saveRoomLocation = async function () {
  if (!activeRoomId || !isRoomManager()) return;
  roomsData[activeRoomId].location = document.getElementById(
    "room-location-input",
  ).value;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

async function saveRoomLeadership(role, selectedName) {
  const roomId = activeRoomId;
  if (!roomId || !canChangeRoomLeadership()) return;
  if (
    (role === "leader" || selectedName) &&
    !activeRoomMeta?.participants.includes(selectedName)
  ) {
    alert(translate("chooseStudentParticipant"));
    renderStudyRoomContent();
    return;
  }

  const roomRef = doc(db, "study_rooms", roomId);
  try {
    const result = await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(roomRef);
      const room = snapshot.exists() ? snapshot.data() : roomsData[roomId];
      if (!room) throw new Error("La salle est indisponible.");
      if (room.sessionStarted && !isRoomManager(room)) return "locked";
      const selectedProfile = donneesMembres.find(
        (member) => member.nom === selectedName,
      );
      const otherRole = role === "leader" ? "deputy" : "leader";
      const otherProfileId = getRoomLeaderProfileId(room, otherRole);
      if (
        selectedProfile?.profileId &&
        selectedProfile.profileId === otherProfileId
      ) {
        return "duplicate";
      }
      transaction.set(
        roomRef,
        {
          [role]: selectedName,
          [`${role}ProfileId`]: selectedProfile?.profileId || "",
        },
        { merge: true },
      );
      return "saved";
    });

    if (result === "locked") {
      alert(translate("roleLocked"));
    } else if (result === "duplicate") {
      alert(translate("invalidRoleSelection"));
    } else {
      roomsData[roomId] = {
        ...roomsData[roomId],
        [role]: selectedName,
        [`${role}ProfileId`]:
          donneesMembres.find((member) => member.nom === selectedName)
            ?.profileId || "",
      };
    }
  } catch (error) {
    alert(translate("errorRoleSave", { error: error.message }));
  }
  if (activeRoomId === roomId) renderStudyRoomContent();
}

window.updateRoomLeader = async function () {
  await saveRoomLeadership(
    "leader",
    document.getElementById("room-leader-select").value,
  );
};

window.updateRoomDeputy = async function () {
  await saveRoomLeadership(
    "deputy",
    document.getElementById("room-deputy-select").value,
  );
};

window.saveRoomInstructions = async function () {
  if (!activeRoomId || !isRoomManager()) return;
  roomsData[activeRoomId].instructions =
    document.getElementById("room-instructions").value;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.addObjective = async function () {
  if (!activeRoomId || !isRoomManager()) return;
  const input = document.getElementById("new-objective-input");
  const title = input.value.trim();
  if (!title) return;
  if (!roomsData[activeRoomId].objectives)
    roomsData[activeRoomId].objectives = [];
  roomsData[activeRoomId].objectives.push({
    title,
    validated: false,
    validatedBy: "",
    summary: "",
  });
  input.value = "";
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.toggleObjectiveValidation = async function (index) {
  if (!activeRoomId || !isRoomManager()) return;
  const obj = roomsData[activeRoomId].objectives[index];
  obj.validated = !obj.validated;
  obj.validatedBy = obj.validated
    ? roomsData[activeRoomId].leader || "un membre du groupe"
    : "";
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.updateObjectiveSummary = async function (index, text) {
  if (!activeRoomId || !isRoomManager()) return;
  roomsData[activeRoomId].objectives[index].summary = text;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.deleteObjective = async function (index) {
  if (!activeRoomId || !isRoomManager()) return;
  roomsData[activeRoomId].objectives.splice(index, 1);
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.addSharedFile = async function () {
  if (!activeRoomId) return;
  if (
    !isRoomManager() &&
    !activeRoomMeta?.studentNames.includes(currentUserName)
  ) {
    alert(translate("chooseProfileToShareFile"));
    return;
  }

  const roomId = activeRoomId;
  const fileInput = document.getElementById("local-file-input");
  const titleInput = document.getElementById("file-title-input");
  const urlInput = document.getElementById("file-url-input");

  let title = titleInput.value.trim();
  let url = urlInput.value.trim();
  const room = roomsData[roomId];
  const files = Array.isArray(room.files) ? [...room.files] : [];

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    title = title || file.name;
    const storagePath = `study_rooms/${roomId}/${Date.now()}-${file.name.replaceAll("/", "_")}`;
    const storageRef = ref(storage, storagePath);
    let uploaded = false;

    try {
      await uploadBytes(storageRef, file);
      uploaded = true;
      files.push({
        title,
        url: "",
        isLocal: true,
        storagePath,
      });

      await setDoc(
        doc(db, "study_rooms", roomId),
        { files },
        { merge: true },
      );
      room.files = files;
      fileInput.value = "";
      titleInput.value = "";
      urlInput.value = "";
      if (activeRoomId === roomId) renderStudyRoomContent();
    } catch (error) {
      if (uploaded) {
        try {
          await deleteObject(storageRef);
        } catch (cleanupError) {
          console.error("Impossible de nettoyer le fichier téléversé.", cleanupError);
        }
      }
      alert(translate("errorFileUpload", { error: error.message }));
    }
    return;
  }

  if (!title || !url) {
    alert(translate("fileInputRequired"));
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    alert(translate("invalidFileUrl"));
    return;
  }
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    alert(translate("httpOnly"));
    return;
  }

  files.push({ title, url: parsedUrl.href, isLocal: false });
  try {
    await setDoc(
      doc(db, "study_rooms", roomId),
      { files },
      { merge: true },
    );
    room.files = files;
    titleInput.value = "";
    urlInput.value = "";
    if (activeRoomId === roomId) renderStudyRoomContent();
  } catch (error) {
    alert(translate("errorLinkSave", { error: error.message }));
  }
};

window.removeSharedFile = async function (index) {
  if (!activeRoomId || !isRoomManager()) return;
  const roomId = activeRoomId;
  const room = roomsData[roomId];
  const files = Array.isArray(room.files) ? [...room.files] : [];
  if (index < 0 || index >= files.length) return;
  const [removedFile] = files.splice(index, 1);

  try {
    await setDoc(doc(db, "study_rooms", roomId), { ...room, files });
    room.files = files;
    if (activeRoomId === roomId) renderStudyRoomContent();
  } catch (error) {
    alert(translate("errorFileRemove", { error: error.message }));
    return;
  }

  if (removedFile.storagePath) {
    try {
      await deleteObject(ref(storage, removedFile.storagePath));
    } catch (error) {
      alert(translate("errorStorageRemove", { error: error.message }));
    }
  }
};

function resetRoomTimer() {
  clearInterval(timerInterval);
  clearInterval(breakCountdownInterval);
  clearTimeout(breakMessageTimeout);
  breakCountdownInterval = null;
  breakMessageTimeout = null;
  activeBreakUntil = null;
  resumeTimerAfterBreak = false;
  isTimerRunning = false;
  remainingSeconds = 7200;
  studiedSeconds = 0;
  breakAlertShownForHour = false;
  document.getElementById("break-alert-banner").classList.add("hidden");
  document.getElementById("btn-start-timer").textContent =
    translate("timerStart");
  document.getElementById("timer-status-badge").textContent =
    translate("timerReady");
  updateTimerDisplay();
}

window.toggleSessionTimer = async function () {
  if (!activeRoomId || !isRoomManager() || activeBreakUntil) return;
  const btn = document.getElementById("btn-start-timer");
  if (isTimerRunning) {
    clearInterval(timerInterval);
    isTimerRunning = false;
    btn.textContent = translate("timerResume");
    document.getElementById("timer-status-badge").textContent =
      translate("timerPausedStatus");
  } else {
    const roomId = activeRoomId;
    if (!roomsData[roomId].sessionStarted) {
      try {
        await runTransaction(db, async (transaction) => {
          const roomRef = doc(db, "study_rooms", roomId);
          await transaction.get(roomRef);
          transaction.set(roomRef, { sessionStarted: true }, { merge: true });
        });
      } catch (error) {
        alert(translate("errorTimerStart", { error: error.message }));
        return;
      }
      if (activeRoomId !== roomId) return;
      roomsData[roomId] = { ...roomsData[roomId], sessionStarted: true };
      renderRoomControls();
    }
    if (activeRoomId !== roomId || activeBreakUntil) return;
    isTimerRunning = true;
    btn.textContent = translate("timerPause");
    document.getElementById("timer-status-badge").textContent =
      translate("breakResuming");
    timerInterval = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        studiedSeconds++;
        if (studiedSeconds >= 3600 && !breakAlertShownForHour) {
          breakAlertShownForHour = true;
          triggerBreakPrompt();
        }
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        isTimerRunning = false;
        alert(translate("timerFinished"));
      }
    }, 1000);
  }
};

window.triggerBreakPrompt = function () {
  if (!isRoomManager()) return;
  document.getElementById("break-alert-banner").classList.remove("hidden");
};
window.acceptBreak = function () {
  if (!isRoomManager()) return;
  document.getElementById("break-alert-banner").classList.add("hidden");
  scheduleRoomBreak(activeRoomId, "manual").catch((error) => {
    alert(translate("errorManualBreak", { error: error.message }));
  });
};
window.declineBreak = function () {
  if (!isRoomManager()) return;
  document.getElementById("break-alert-banner").classList.add("hidden");
};

function updateTimerDisplay() {
  const hrs = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;
  document.getElementById("timer-display").textContent =
    `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

window.finishAndArchiveSession = async function () {
  if (
    archiveInFlight ||
    !activeRoomId ||
    !roomsData[activeRoomId] ||
    !isRoomManager()
  ) {
    return;
  }
  const room = roomsData[activeRoomId];
  const objectives = room.objectives || [];
  if (objectives.length === 0) {
    alert(translate("objectiveRequired"));
    return;
  }

  archiveInFlight = true;
  const archiveButton = document.getElementById("btn-archive-session");
  archiveButton.disabled = true;
  try {
    const validatedObjectives = objectives.filter((o) => o.validated);
    const autoGlobalSummary = buildSessionSummary(
      room,
      validatedObjectives.length,
      objectives.length,
    );
    const archiveEntry = {
      roomId: activeRoomId,
      jour: room.jour,
      slotId: room.slotId,
      horaireLabel: room.horaireLabel,
      leader: getRoomLeaderName(room) || "—",
      location: room.location || "—",
      participants: activeRoomMeta?.participants || [],
      objectives,
      validatedCount: validatedObjectives.length,
      totalCount: objectives.length,
      autoGlobalSummary,
      files: room.files || [],
      concerns: room.concerns || [],
      slackStatus: "pending",
      language: currentLang,
      dateStr: new Date().toLocaleDateString(
        currentLang === "fr" ? "fr-FR" : "en-US",
        {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        },
      ),
      timestamp: Date.now(),
    };

    let archiveRef;
    try {
      archiveRef = await addDoc(collection(db, "sessions_archives"), archiveEntry);
    } catch (error) {
      alert(translate("errorArchive", { error: error.message }));
      return;
    }

    let archiveNotice = translate("archiveSuccess");
    try {
      await sendArchiveRecapToSlack(archiveRef.id);
      archiveNotice += `\n${translate("slackSent")}`;
    } catch (error) {
      archiveNotice += `\n${translate("slackSendFailed", {
        error: localizedSlackError(error),
      })}`;
    }
    alert(archiveNotice);
    closeStudyRoom();
    switchTab(4);
  } finally {
    archiveInFlight = false;
    archiveButton.disabled = false;
  }
};

async function sendArchiveRecapToSlack(archiveId) {
  if (!currentAuthUser) {
    throw new Error(translate("authVerificationRequired"));
  }
  const response = await fetch("/api/slack-recap", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await currentAuthUser.getIdToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ archiveId }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `HTTP ${response.status}`);
  }
  return result;
}

function localizedSlackError(error) {
  const translationKeys = {
    unauthorized: "slackNotAllowed",
    slack_not_configured: "slackNotConfigured",
    delivery_in_progress: "slackAlreadySending",
    not_authorized: "slackNotAllowed",
    archive_not_found: "slackArchiveMissing",
    archive_room_not_found: "slackArchiveMissing",
    slack_delivery_failed: "slackGenericError",
    signup_service_not_configured: "slackGenericError",
  };
  return translate(translationKeys[error.message] || "slackGenericError");
}

function renderArchivesTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("archives-container");
  document.getElementById("archives-count").textContent =
    translate("archivesCount", { count: archivesList.length });
  container.innerHTML = "";
  if (archivesList.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400 italic">${t.noArchives}</p>`;
    return;
  }
  archivesList.forEach((arch) => {
    const day = localizedDay(arch.jour);
    const date = arch.timestamp
      ? new Date(arch.timestamp).toLocaleString(currentLang === "fr" ? "fr-FR" : "en-US")
      : arch.dateStr;
    const summary = buildSessionSummary(
      arch,
      arch.validatedCount || 0,
      arch.totalCount || 0,
    );
    const card = document.createElement("div");
    card.innerHTML = `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="flex justify-between items-center border-b pb-2">
                    <span class="text-xs font-bold text-indigo-600">${escapeHtml(date)}</span>
                    <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">${escapeHtml(arch.validatedCount || 0)}/${escapeHtml(arch.totalCount || 0)} ${t.archiveValidated}</span>
                </div>
                <h4 class="text-sm font-extrabold text-slate-900">${escapeHtml(day)} (${t.archiveSlot} #${escapeHtml(arch.slotId)}) — ${t.reportLocation} : ${escapeHtml(arch.location || t.locationUndefined)}</h4>
                <p class="text-xs text-indigo-950 font-medium bg-indigo-50 p-2.5 rounded-xl">🤖 ${escapeHtml(summary)}</p>
            </div>
        `;
    const exportButton = document.createElement("button");
    exportButton.className =
      "bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold";
    exportButton.textContent = t.exportPdf;
    exportButton.addEventListener("click", () =>
      window.exportArchivedSessionPdf(arch.id),
    );
    card.firstElementChild.append(exportButton);
    if (arch.slackStatus === "pending" || arch.slackStatus === "failed") {
      const slackStatus = document.createElement("p");
      slackStatus.className = "text-xs text-amber-800";
      slackStatus.textContent =
        arch.slackStatus === "failed" ? t.slackFailed : t.slackPending;
      const retryButton = document.createElement("button");
      retryButton.className =
        "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-bold";
      retryButton.textContent = t.slackRetry;
      retryButton.addEventListener("click", async () => {
        retryButton.disabled = true;
        retryButton.textContent = t.slackSending;
        try {
          await sendArchiveRecapToSlack(arch.id);
        } catch (error) {
          alert(
            translate("slackSendFailed", {
              error: localizedSlackError(error),
            }),
          );
        } finally {
          retryButton.disabled = false;
          retryButton.textContent = t.slackRetry;
        }
      });
      card.firstElementChild.append(slackStatus, retryButton);
    } else if (arch.slackStatus === "sent") {
      const slackStatus = document.createElement("p");
      slackStatus.className = "text-xs text-emerald-800";
      slackStatus.textContent = t.slackSent;
      card.firstElementChild.append(slackStatus);
    }
    container.appendChild(card.firstElementChild);
  });
}

function localizedDay(day) {
  const dayIndex = joursSemaineFr.indexOf(day);
  return dayIndex < 0 ? day || "" : i18n[currentLang].daysNames[dayIndex];
}

function buildSessionSummary(session, validatedCount, totalCount) {
  return translate("archiveSummary", {
    leader: canonicalizeDisplayName(session.leader) || translate("noLeader"),
    day: localizedDay(session.jour),
    time: session.horaireLabel || "",
    location: session.location || translate("locationUndefined"),
    validated: validatedCount,
    total: totalCount,
  });
}

window.exportSessionPdf = function () {
  if (!activeRoomId || !roomsData[activeRoomId]) return;
  const room = roomsData[activeRoomId];
  const validatedCount = (room.objectives || []).filter(
    (objective) => objective.validated,
  ).length;
  const totalCount = (room.objectives || []).length;
  printSessionAsPdf({
    ...room,
    participants: activeRoomMeta?.participants || [],
    validatedCount,
    totalCount,
    autoGlobalSummary: buildSessionSummary(room, validatedCount, totalCount),
    dateStr: new Date().toLocaleString(currentLang === "fr" ? "fr-FR" : "en-US"),
  });
};

window.exportArchivedSessionPdf = function (archiveId) {
  const archive = archivesList.find((item) => item.id === archiveId);
  if (!archive) {
    alert(translate("archiveNotFound"));
    return;
  }
  printSessionAsPdf(archive);
};

function printSessionAsPdf(session) {
  const t = i18n[currentLang];
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert(translate("allowPopups"));
    return;
  }

  const objectives = (session.objectives || [])
    .map(
      (objective) => `
        <li>
          <strong>${escapeHtml(objective.title)}</strong>
          <span>${objective.validated ? `— ${t.validated}` : `— ${t.toContinue}`}</span>
          ${objective.summary ? `<p>${escapeHtml(objective.summary)}</p>` : ""}
        </li>
      `,
    )
    .join("");
  const concerns = (session.concerns || [])
    .map(
      (concern) =>
        `<li><strong>${escapeHtml(concern.author || t.student)} :</strong> ${escapeHtml(concern.text)}</li>`,
    )
    .join("");
  const files = (session.files || [])
    .map((file) => {
      if (!file || typeof file !== "object") {
        return `<li>${t.sharedFile}</li>`;
      }
      let href = "";
      if (!file.storagePath) {
        try {
          const url = new URL(file.url);
          if (url.protocol === "http:" || url.protocol === "https:") {
            href = url.href;
          }
        } catch {
          // Keep malformed or legacy file links as plain text in the report.
        }
      }
      return href
        ? `<li><a href="${escapeHtml(href)}">${escapeHtml(file.title || href)}</a></li>`
        : `<li>${escapeHtml(file.title || t.sharedFile)}</li>`;
    })
    .join("");
  const title = `${localizedDay(session.jour) || t.reportTitle} — ${t.archiveSlot} #${session.slotId || ""}`;
  const date = session.timestamp
    ? new Date(session.timestamp).toLocaleString(currentLang === "fr" ? "fr-FR" : "en-US")
    : session.dateStr || "";
  const summary = buildSessionSummary(
    session,
    session.validatedCount || 0,
    session.totalCount || 0,
  );
  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
    <html lang="${currentLang}">
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(title)}</title>
        <style>
          body { font: 14px Arial, sans-serif; color: #1e293b; margin: 32px; }
          h1 { color: #064e3b; border-bottom: 2px solid #10b981; padding-bottom: 10px; }
          h2 { margin-top: 24px; color: #0f172a; }
          .details { line-height: 1.7; }
          li { margin: 8px 0; }
          p { white-space: pre-wrap; }
          @media print { body { margin: 18mm; } a { color: #1d4ed8; } }
        </style>
      </head>
      <body>
        <h1>${t.reportTitle}</h1>
        <p>${escapeHtml(date)}</p>
        <div class="details">
          <strong>${t.reportDaySlot}:</strong> ${escapeHtml(localizedDay(session.jour))} — #${escapeHtml(session.slotId || "")} (${escapeHtml(session.horaireLabel || "")})<br>
          <strong>${t.reportLeader}:</strong> ${escapeHtml(canonicalizeDisplayName(session.leader) || t.noLeader)}<br>
          <strong>${t.reportLocation}:</strong> ${escapeHtml(session.location || t.locationUndefined)}<br>
          <strong>${t.reportParticipants}:</strong> ${escapeHtml((session.participants || []).map(canonicalizeDisplayName).join(", "))}
        </div>
        <p>${escapeHtml(summary)}</p>
        <h2>${translate("objectiveSection", {
          validated: session.validatedCount || 0,
          total: session.totalCount || 0,
        })}</h2>
        <ul>${objectives || `<li>${t.noObjectivesArchive}</li>`}</ul>
        <h2>${t.concernsTitle}</h2>
        <ul>${concerns || `<li>${t.noConcernsArchive}</li>`}</ul>
        <h2>${t.filesAndLinks}</h2>
        <ul>${files || `<li>${t.noFiles}</li>`}</ul>
      </body>
    </html>`);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 250);
}

function renderMembersTab() {
  const container = document.getElementById("members-list-container");
  container.innerHTML = "";
  sortMembersByName(donneesMembres).forEach((m) => {
    container.innerHTML += `<div class="flex justify-between items-center p-3 bg-slate-50 rounded-xl border text-xs font-bold"><span>${escapeHtml(m.nom)}</span><span>${translate("daysCount", { count: m.jours.length })}</span></div>`;
  });
}

function renderMatrixTab() {
  const container = document.getElementById("matrix-container");
  let html = `<table class="w-full text-xs text-left border-collapse"><thead><tr class="border-b bg-slate-50"><th class="p-2">${translate("matrixMember")}</th>`;
  joursSemaineFr.forEach((j, idx) => (html += `<th class="p-2">${i18n[currentLang].daysNames[idx]}</th>`));
  html += `</tr></thead><tbody>`;
  sortMembersByName(donneesMembres).forEach((m) => {
    html += `<tr class="border-b"><td class="p-2 font-bold">${escapeHtml(m.nom)}</td>`;
    joursSemaineFr.forEach(
      (j) =>
        (html += `<td class="p-2 text-center">${m.jours.includes(j) || m.role === "admin" ? "✅" : "—"}</td>`),
    );
    html += `</tr>`;
  });
  container.innerHTML = html + `</tbody></table>`;
}

function setupModalForm() {
  const daysGrid = document.getElementById("modal-days-grid");
  daysGrid.innerHTML = "";
  joursSemaineFr.forEach((day, index) => {
    daysGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-jours" value="${day}" class="rounded text-emerald-600"><span data-day-name="${day}">${i18n[currentLang].daysNames[index]}</span></label>`;
  });

  const slotsGrid = document.getElementById("modal-slots-grid");
  slotsGrid.innerHTML = "";
  horaires.forEach(
    (h) =>
      (slotsGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-heures" value="${h.id}" class="rounded text-emerald-600"><span>#${h.id} (${h.labelFr})</span></label>`),
  );
  populateSignupAvailabilityChoices();

  document.getElementById("student-form").onsubmit = async (e) => {
    e.preventDefault();
    if (!currentProfile) return;
    const name = document.getElementById("profile-name-input").value.trim();
    if (!name) {
      alert(translate("authNameRequired"));
      return;
    }
    if (name.includes("/")) {
      alert(translate("studentNameSlash"));
      return;
    }
    if (
      donneesMembres.some(
        (member) =>
          member.profileId !== currentProfileId &&
          member.nom.trim().localeCompare(name, currentLang, {
            sensitivity: "base",
          }) === 0,
      )
    ) {
      alert(translate("authNameDuplicate"));
      return;
    }
    const joursChoisis = Array.from(
      document.querySelectorAll('input[name="modal-jours"]:checked'),
    ).map((cb) => cb.value);
    const heuresChoisies = Array.from(
      document.querySelectorAll('input[name="modal-heures"]:checked'),
    ).map((cb) => parseInt(cb.value));
    const updatedMember = {
      ...currentProfile,
      nom: name,
      jours: joursChoisis,
      heures: heuresChoisies,
    };
    delete updatedMember.profileId;
    try {
      if (name !== currentProfile.nom) {
        const roomUpdates = Object.entries(roomsData).flatMap(
          ([roomId, room]) => {
            const update = {};
            if (room.leader === currentProfile.nom) {
              update.leader = name;
              update.leaderProfileId = currentProfileId;
            }
            if (room.deputy === currentProfile.nom) {
              update.deputy = name;
              update.deputyProfileId = currentProfileId;
            }
            return Object.keys(update).length
              ? setDoc(doc(db, "study_rooms", roomId), update, {
                  merge: true,
                })
              : [];
          },
        );
        await Promise.all(roomUpdates);
      }
      await setDoc(
        doc(db, "etudiants", currentProfileId),
        updatedMember,
        { merge: true },
      );
    } catch (error) {
      alert(translate("errorAvailabilitySave", { error: error.message }));
      return;
    }
    currentProfile = { ...updatedMember, profileId: currentProfileId };
    currentUserName = name;
    document.getElementById("current-user-label").textContent =
      translate("authSignedInAs", { name });
    if (
      activeRoomMeta &&
      !isEnrolledInSlot(activeRoomMeta.jour, activeRoomMeta.slotId)
    ) {
      closeStudyRoom();
    }
    syncRoomListeners();
    toggleEditModal();
    renderApp();
    alert(translate("availabilitySaved"));
  };

  refreshStudentSelectOptions();
}

function populateSignupAvailabilityChoices() {
  const daysGrid = document.getElementById("signup-days-grid");
  const slotsGrid = document.getElementById("signup-slots-grid");
  if (!daysGrid || !slotsGrid) return;
  const selectedDays = new Set(
    Array.from(daysGrid.querySelectorAll('input[name="signup-jours"]:checked'))
      .map((input) => input.value),
  );
  const selectedSlots = new Set(
    Array.from(
      slotsGrid.querySelectorAll('input[name="signup-heures"]:checked'),
    ).map((input) => input.value),
  );
  daysGrid.innerHTML = joursSemaineFr
    .map(
      (day, index) =>
        `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="signup-jours" value="${day}" class="rounded text-emerald-600"><span>${i18n[currentLang].daysNames[index]}</span></label>`,
    )
    .join("");
  daysGrid
    .querySelectorAll('input[name="signup-jours"]')
    .forEach((input) => (input.checked = selectedDays.has(input.value)));
  slotsGrid.innerHTML = horaires
    .map(
      (slot) =>
        `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="signup-heures" value="${slot.id}" class="rounded text-emerald-600"><span>#${slot.id} (${slot.labelFr})</span></label>`,
    )
    .join("");
  slotsGrid
    .querySelectorAll('input[name="signup-heures"]')
    .forEach((input) => (input.checked = selectedSlots.has(input.value)));
}

function populateOwnProfileForm() {
  if (!currentProfile) return;
  document.getElementById("profile-name-input").value = currentProfile.nom || "";
  document.getElementById("admin-profile-tools").classList.toggle(
    "hidden",
    !currentIsAdmin,
  );
  document
    .querySelectorAll('input[name="modal-jours"]')
    .forEach((checkbox) =>
      (checkbox.checked = (currentProfile.jours || []).includes(checkbox.value)),
    );
  document
    .querySelectorAll('input[name="modal-heures"]')
    .forEach((checkbox) =>
      (checkbox.checked = (currentProfile.heures || []).includes(
        Number(checkbox.value),
      )),
    );
}

function refreshStudentSelectOptions(selectedProfileId) {
  const select = document.getElementById("admin-profile-select");
  if (!select) return;
  const preferredProfileId = selectedProfileId ?? select.value;
  select.replaceChildren(
    ...sortMembersByName(
      donneesMembres.filter((member) => !isDefaultAdminProfile(member)),
    ).map(
      (member) => new Option(member.nom, member.profileId),
    ),
  );
  if (
    donneesMembres.some(
      (member) => member.profileId === preferredProfileId,
    )
  ) {
    select.value = preferredProfileId;
  }
}

function isDefaultAdminProfile(member) {
  const defaultAdminNames = [
    "salomé",
    "saloumeh",
    "thierry (vous)",
    "thierry beugre",
    "peter giubernea",
  ];
  return (
    member.role === "admin" ||
    defaultAdminNames.includes(member.nom.toLocaleLowerCase("fr"))
  );
}

window.addStudent = async function () {
  if (!currentIsAdmin) return;
  const nameInput = document.getElementById("new-student-name");
  const emailInput = document.getElementById("new-student-email");
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  if (!name) {
    alert(translate("authNameRequired"));
    nameInput.focus();
    return;
  }
  if (!email || email.includes("/") || !emailInput.validity.valid) {
    alert(translate("authEmailRequired"));
    emailInput.focus();
    return;
  }
  if (
    donneesMembres.some(
      (member) =>
        member.nom.trim().localeCompare(name, currentLang, {
          sensitivity: "base",
        }) === 0,
    )
  ) {
    alert(translate("authNameDuplicate"));
    return;
  }

  const profileRef = doc(collection(db, "etudiants"));
  const emailRef = doc(db, "student_email_allowlist", email);
  try {
    const existingApproval = await getDoc(emailRef);
    if (
      existingApproval.exists() &&
      existingApproval.data().profileId !== profileRef.id
    ) {
      alert(translate("authEmailAlreadyAssigned"));
      return;
    }
  } catch (error) {
    alert(translate("errorStudentSave", { error: error.message }));
    return;
  }
  const batch = writeBatch(db);
  batch.set(profileRef, {
    nom: name,
    role: "etudiant",
    jours: [],
    heures: [],
  });
  batch.set(emailRef, { email, profileId: profileRef.id });
  try {
    await batch.commit();
  } catch (error) {
    alert(translate("errorStudentSave", { error: error.message }));
    return;
  }
  nameInput.value = "";
  emailInput.value = "";
  renderApp();
  alert(translate("studentAdded"));
};

window.authorizeStudentEmail = async function () {
  if (!currentIsAdmin) return;
  const profileId = document.getElementById("admin-profile-select").value;
  const emailInput = document.getElementById("admin-email-input");
  const email = emailInput.value.trim().toLowerCase();
  if (!email || email.includes("/") || !emailInput.validity.valid) {
    alert(translate("authEmailRequired"));
    emailInput.focus();
    return;
  }
  if (!donneesMembres.some((member) => member.profileId === profileId)) return;
  try {
    const emailRef = doc(db, "student_email_allowlist", email);
    const existingApproval = await getDoc(emailRef);
    if (
      existingApproval.exists() &&
      existingApproval.data().profileId !== profileId
    ) {
      alert(translate("authEmailAlreadyAssigned"));
      return;
    }
    if (isDefaultAdminProfile(donneesMembres.find((member) => member.profileId === profileId))) {
      alert(translate("authAdminEmailSetup"));
      return;
    }
    const priorApprovals = await getDocs(
      query(
        collection(db, "student_email_allowlist"),
        where("profileId", "==", profileId),
      ),
    );
    const batch = writeBatch(db);
    const oldEmails = priorApprovals.docs
      .filter((approval) => approval.id !== email)
      .map((approval) => approval.data().email);
    priorApprovals.docs.forEach((approval) => {
      if (approval.id !== email) batch.delete(approval.ref);
    });
    for (const oldEmail of oldEmails) {
      const oldBindings = await getDocs(
        query(
          collection(db, "user_bindings"),
          where("email", "==", oldEmail),
        ),
      );
      oldBindings.docs.forEach((binding) => batch.delete(binding.ref));
    }
    batch.set(emailRef, {
      email,
      profileId,
    });
    await batch.commit();
  } catch (error) {
    alert(translate("errorStudentSave", { error: error.message }));
    return;
  }
  emailInput.value = "";
  alert(translate("authAllowlistSaved"));
};

window.toggleEditModal = function () {
  populateOwnProfileForm();
  document.getElementById("edit-modal").classList.toggle("hidden");
  document.getElementById("edit-modal").classList.toggle("flex");
};
window.logout = async function () {
  try {
    await signOut(auth);
  } catch (error) {
    document.getElementById("auth-status").textContent =
      translate("authGenericError", { error: error.message });
  }
};
window.openModal = function () {
  toggleEditModal();
};
window.inspectClasses = function () {
  alert(translate("appFireStore"));
};
window.exportSlack = function () {
  alert(translate("slackAutoInfo"));
};
window.resetData = function () {
  renderApp();
  alert(translate("refreshed"));
};
