import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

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

const membresInitiaux = [
  {
    nom: "Salomé",
    role: "admin",
    jours: [
      "Lundi",
      "Mardi",
      "Mercredi",
      "Jeudi",
      "Vendredi",
      "Samedi",
      "Dimanche",
    ],
    heures: [1, 2, 3, 4, 5, 6],
  },
  {
    nom: "Peter Giubernea",
    role: "initiateur",
    jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"],
    heures: [2, 4],
  },
  {
    nom: "Nandini Yadav",
    role: "etudiant",
    jours: ["Lundi", "Mercredi", "Vendredi"],
    heures: [1],
  },
  {
    nom: "Aysenur Ardic",
    role: "etudiant",
    jours: ["Mardi", "Mercredi", "Jeudi"],
    heures: [2, 3, 4],
  },
  {
    nom: "Narges Amini",
    role: "etudiant",
    jours: ["Mercredi", "Jeudi", "Vendredi"],
    heures: [3, 4, 5],
  },
  {
    nom: "Ivan Sediakin",
    role: "etudiant",
    jours: ["Vendredi", "Samedi"],
    heures: [5, 6],
  },
  {
    nom: "Stanislav Savuliak",
    role: "etudiant",
    jours: ["Jeudi", "Vendredi"],
    heures: [4, 5],
  },
  {
    nom: "Thierry (vous)",
    role: "etudiant",
    jours: ["Jeudi", "Vendredi"],
    heures: [4, 5],
  },
  {
    nom: "Kumari",
    role: "etudiant",
    jours: ["Lundi", "Mardi", "Mercredi"],
    heures: [1, 2, 3],
  },
  {
    nom: "Amruta Madame",
    role: "etudiant",
    jours: ["Lundi", "Jeudi"],
    heures: [4],
  },
  {
    nom: "Muhammad Awais",
    role: "etudiant",
    jours: ["Mardi", "Vendredi"],
    heures: [2, 5],
  },
  {
    nom: "Shirin Saha",
    role: "etudiant",
    jours: ["Lundi", "Mercredi"],
    heures: [1, 3],
  },
  {
    nom: "Sidra Jamshaid",
    role: "etudiant",
    jours: ["Jeudi", "Vendredi"],
    heures: [4, 6],
  },
  {
    nom: "Sonal Joshi",
    role: "etudiant",
    jours: ["Mardi", "Jeudi"],
    heures: [2, 4],
  },
  {
    nom: "Thinesh TN",
    role: "etudiant",
    jours: ["Mercredi", "Vendredi"],
    heures: [3, 5],
  },
];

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
    labelFr: "15:00 - 17:00 (Majorité)",
    labelEn: "15:00 - 17:00 (Majority)",
  },
  { id: 5, labelFr: "17:00 - 19:00", labelEn: "17:00 - 19:00" },
  { id: 6, labelFr: "19:00 - 21:00", labelEn: "19:00 - 21:00" },
];

// DICTIONNAIRE DE TRADUCTION INTÉGRAL (FR / EN)
const i18n = {
  fr: {
    appTitle: "Groupe d'Étude",
    badgeWeb: "Développement Web",
    badgeMembers: "15 membres",
    badgeLive: "Salles en direct ⚡",
    headerDesc:
      'Regroupement automatique via <code class="bg-slate-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono">class CreneauEtude</code> • Superviseuse : <strong class="text-slate-700">Salomé (Admin)</strong>',
    btnSlackInput: "<span>+</span> Saisie Rapide",
    btnJsClass: "&lt;/&gt; Classe JS",
    btnExportSlack: "📤 Exporter Slack",
    tab1: "1. Classes d'Étude",
    tab2: "2. Membres (15)",
    tab3: "3. Matrice Hebdo",
    tab4: "<span>📚</span> 4. Archives",
    bannerTitle:
      "<span>⚡</span> Salles d'Étude, Adresses de Rencontre & Objectifs",
    bannerDesc:
      "Cliquez sur <strong>« Ouvrir la Salle »</strong> pour définir le lieu physique ou en ligne, nommer un chef d'étude, lancer le minuteur, partager des instructions et valider les objectifs.",
    btnEditAvail: "Modifier / Ajouter mes disponibilités →",
    hideEmpty: "Masquer les créneaux sans étudiants",
    scheduleTitle: "Planning d'Étude par Jour",
    allDays: "Tous les jours",
    studyDayBadge: "Jour d'étude",
    slotWord: "Créneau",
    noLeader: "Aucun leader",
    noLoc: "Lieu non défini",
    openRoomBtn: "🚪 Ouvrir la Salle",
    activeSlots: "créneaux actifs",
    membersTitle: "Membres du Groupe (15)",
    daysWord: "jours",
    slotsWord: "créneaux",
    matrixTitle: "Matrice de Disponibilité Globale",
    memberCol: "Membre",
    archivesTitle: "📚 Base de Données des Sessions & Résumés",
    archivesDesc:
      "Historique des objectifs validés et synthèses globales pour tous les membres.",
    noArchives: "Aucune archive disponible pour le moment.",
    validatedWord: "validés",
    locWord: "Lieu",
    roomBadge: "Salle d'étude en direct",
    roomLocLabel: "📍 Adresse de rencontre (Physique ou Visioconférence)",
    roomLocPlaceholder: "Ex: Salle 3B (Campus) ou lien Google Meet / Zoom...",
    roomLocHint:
      "Permet à la classe de savoir où se retrouver (modifiable par tous en temps réel).",
    roomLeaderLabel: "👑 Chef d'étude (Session Leader)",
    roomLeaderHint: "Oriente la session et valide l'avancement.",
    timerReady: "Prêt (2h00)",
    timerStart: "▶ Démarrer",
    timerResume: "▶ Reprendre",
    timerPause: "⏸ Pause",
    btnTestBreak: "⏰ Test Pause 1h",
    breakTitle: "1 heure d'étude écoulée ! Pause recommandée (15 min)",
    breakDesc:
      "Souhaitez-vous valider une pause de 15 min ou continuer directement ?",
    btnDeclineBreak: "Refuser",
    btnAcceptBreak: "Valider la pause (15 min)",
    objSectionTitle: "<span>🎯</span> Objectifs d'étude & Résumés",
    objPlaceholder: "Ex: Maîtriser l'asynchronisme en JS...",
    btnAddObj: "+ Ajouter",
    noObj: "Aucun objectif défini.",
    objValidatedBy: "✅ Validé par",
    objInProgress: "En cours",
    objSummaryPlaceholder: "Résumé / notes sous cet objectif...",
    instrLabel: "📋 Instructions / Notes partagées",
    instrPlaceholder: "Consignes, exercices...",
    filesLabel: "📁 Fichiers & Liens",
    fileTitlePlaceholder: "Titre",
    fileUrlPlaceholder: "Lien (Drive, PDF...)",
    archiveHint:
      "<strong>Fin de session ?</strong> Génère automatiquement le résumé global des objectifs validés.",
    btnFinishSession: "✅ Clôturer & Archiver le Résumé",
    modalTitle: "Modifier mes disponibilités",
    modalProfile: "Profil",
    modalDays: "Jours d'étude",
    modalSlots: "Créneaux horaires",
    btnCancel: "Annuler",
    btnSave: "Enregistrer",
    footer:
      "#study-group — Planificateur d'Étude Développement Web (FR / EN) • 15 membres • Supervision : Salomé (Admin)",
  },
  en: {
    appTitle: "Study Group",
    badgeWeb: "Web Development",
    badgeMembers: "15 members",
    badgeLive: "Live Study Rooms ⚡",
    headerDesc:
      'Automatic grouping via <code class="bg-slate-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono">class CreneauEtude</code> • Supervisor: <strong class="text-slate-700">Salomé (Admin)</strong>',
    btnSlackInput: "<span>+</span> Quick Input",
    btnJsClass: "&lt;/&gt; JS Class",
    btnExportSlack: "📤 Export Slack",
    tab1: "1. Study Classes",
    tab2: "2. Members (15)",
    tab3: "3. Weekly Matrix",
    tab4: "<span>📚</span> 4. Archives",
    bannerTitle: "<span>⚡</span> Study Rooms, Meeting Locations & Goals",
    bannerDesc:
      "Click <strong>« Open Room »</strong> to set a physical or online meeting address, assign a study leader, run the timer, share instructions and validate goals.",
    btnEditAvail: "Edit / Add My Availability →",
    hideEmpty: "Hide slots with 0 students",
    scheduleTitle: "Study Schedule by Day",
    allDays: "All days",
    studyDayBadge: "Study Day",
    slotWord: "Slot",
    noLeader: "No leader",
    noLoc: "Location not set",
    openRoomBtn: "🚪 Open Room",
    activeSlots: "active slots",
    membersTitle: "Group Members (15)",
    daysWord: "days",
    slotsWord: "slots",
    matrixTitle: "Global Availability Matrix",
    memberCol: "Member",
    archivesTitle: "📚 Session Database & Summaries",
    archivesDesc:
      "History of validated study goals and global summaries accessible to all members.",
    noArchives: "No archived sessions available yet.",
    validatedWord: "validated",
    locWord: "Location",
    roomBadge: "Live Study Room",
    roomLocLabel: "📍 Meeting Address (Physical or Video Call)",
    roomLocPlaceholder: "Ex: Room 3B (Campus) or Google Meet / Zoom link...",
    roomLocHint:
      "Helps the class know where to meet (editable by everyone in real-time).",
    roomLeaderLabel: "👑 Session Leader",
    roomLeaderHint: "Guides the session and validates progress.",
    timerReady: "Ready (2h00)",
    timerStart: "▶ Start",
    timerResume: "▶ Resume",
    timerPause: "⏸ Pause",
    btnTestBreak: "⏰ Test 1h Break",
    breakTitle: "1 hour of study completed! Recommended break (15 min)",
    breakDesc:
      "Would you like to take a 15-minute break or continue the session?",
    btnDeclineBreak: "Decline",
    btnAcceptBreak: "Accept Break (15 min)",
    objSectionTitle: "<span>🎯</span> Study Goals & Summaries",
    objPlaceholder: "Ex: Master async/await in JS...",
    btnAddObj: "+ Add",
    noObj: "No study goals defined yet.",
    objValidatedBy: "✅ Validated by",
    objInProgress: "In progress",
    objSummaryPlaceholder: "Summary / notes under this goal...",
    instrLabel: "📋 Shared Instructions / Notes",
    instrPlaceholder: "Guidelines, exercises...",
    filesLabel: "📁 Files & Links",
    fileTitlePlaceholder: "Title",
    fileUrlPlaceholder: "Link (Drive, PDF...)",
    archiveHint:
      "<strong>End of session?</strong> Automatically generates the global summary of validated goals.",
    btnFinishSession: "✅ Close & Archive Summary",
    modalTitle: "Edit My Availability",
    modalProfile: "Profile",
    modalDays: "Study Days",
    modalSlots: "Time Slots",
    btnCancel: "Cancel",
    btnSave: "Save",
    footer:
      "#study-group — Web Development Study Planner (FR / EN) • 15 members • Supervision: Salomé (Admin)",
  },
};

let currentLang = "fr";
let currentTab = 1;
let currentDayFilter = "All";
let donneesMembres = [...membresInitiaux];
let roomsData = {};
let archivesList = [];

let activeRoomId = null;
let activeRoomMeta = null;
let timerInterval = null;
let remainingSeconds = 7200;
let studiedSeconds = 0;
let isTimerRunning = false;
let isBreakMode = false;
let breakAlertShownForHour = false;

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  onSnapshot(collection(db, "etudiants"), (snapshot) => {
    if (!snapshot.empty) {
      const remoteData = [];
      snapshot.forEach((docSnap) => remoteData.push(docSnap.data()));
      membresInitiaux.forEach((def) => {
        if (!remoteData.some((r) => r.nom === def.nom)) remoteData.push(def);
      });
      donneesMembres = remoteData;
    } else {
      membresInitiaux.forEach((m) => setDoc(doc(db, "etudiants", m.nom), m));
    }
    renderApp();
  });

  onSnapshot(collection(db, "study_rooms"), (snapshot) => {
    snapshot.forEach((docSnap) => {
      roomsData[docSnap.id] = docSnap.data();
    });
    if (activeRoomId) renderStudyRoomContent();
    renderApp();
  });

  onSnapshot(collection(db, "sessions_archives"), (snapshot) => {
    archivesList = [];
    snapshot.forEach((docSnap) =>
      archivesList.push({ id: docSnap.id, ...docSnap.data() }),
    );
    archivesList.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    if (currentTab === 4) renderArchivesTab();
  });

  applyTranslations();
  setupModalForm();
}

window.changeLang = function (lang) {
  currentLang = lang;
  document.getElementById("btn-fr").className =
    lang === "fr"
      ? "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-slate-100 transition"
      : "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white transition";
  document.getElementById("btn-en").className =
    lang === "en"
      ? "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-slate-100 transition"
      : "px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white transition";
  applyTranslations();
  setupModalForm();
  renderApp();
  if (activeRoomId) renderStudyRoomContent();
};

function applyTranslations() {
  const t = i18n[currentLang];
  document.getElementById("txt-app-title").textContent = t.appTitle;
  document.getElementById("txt-badge-web").textContent = t.badgeWeb;
  document.getElementById("txt-badge-members").textContent = t.badgeMembers;
  document.getElementById("txt-badge-live").textContent = t.badgeLive;
  document.getElementById("txt-header-desc").innerHTML = t.headerDesc;
  document.getElementById("btn-slack-input").innerHTML = t.btnSlackInput;
  document.getElementById("btn-js-class").innerHTML = t.btnJsClass;
  document.getElementById("btn-export-slack").innerHTML = t.btnExportSlack;
  document.getElementById("tab-1").innerHTML = t.tab1;
  document.getElementById("tab-2").innerHTML = t.tab2;
  document.getElementById("tab-3").innerHTML = t.tab3;
  document.getElementById("tab-4").innerHTML = t.tab4;
  document.getElementById("txt-banner-title").innerHTML = t.bannerTitle;
  document.getElementById("txt-banner-desc").innerHTML = t.bannerDesc;
  document.getElementById("btn-edit-avail").textContent = t.btnEditAvail;
  document.getElementById("txt-hide-empty").textContent = t.hideEmpty;
  document.getElementById("txt-schedule-title").textContent = t.scheduleTitle;
  document.getElementById("txt-members-title").textContent = t.membersTitle;
  document.getElementById("txt-matrix-title").textContent = t.matrixTitle;
  document.getElementById("txt-archives-title").textContent = t.archivesTitle;
  document.getElementById("txt-archives-desc").textContent = t.archivesDesc;
  document.getElementById("txt-room-badge").textContent = t.roomBadge;
  document.getElementById("txt-room-loc-label").textContent = t.roomLocLabel;
  document.getElementById("room-location-input").placeholder =
    t.roomLocPlaceholder;
  document.getElementById("txt-room-loc-hint").textContent = t.roomLocHint;
  document.getElementById("txt-room-leader-label").textContent =
    t.roomLeaderLabel;
  document.getElementById("txt-room-leader-hint").textContent =
    t.roomLeaderHint;
  document.getElementById("btn-test-break").textContent = t.btnTestBreak;
  document.getElementById("txt-break-title").textContent = t.breakTitle;
  document.getElementById("txt-break-desc").textContent = t.breakDesc;
  document.getElementById("btn-decline-break").textContent = t.btnDeclineBreak;
  document.getElementById("btn-accept-break").textContent = t.btnAcceptBreak;
  document.getElementById("txt-obj-section-title").innerHTML =
    t.objSectionTitle;
  document.getElementById("new-objective-input").placeholder = t.objPlaceholder;
  document.getElementById("btn-add-obj").textContent = t.btnAddObj;
  document.getElementById("txt-instr-label").textContent = t.instrLabel;
  document.getElementById("room-instructions").placeholder = t.instrPlaceholder;
  document.getElementById("txt-files-label").textContent = t.filesLabel;
  document.getElementById("file-title-input").placeholder =
    t.fileTitlePlaceholder;
  document.getElementById("file-url-input").placeholder = t.fileUrlPlaceholder;
  document.getElementById("txt-archive-hint").innerHTML = t.archiveHint;
  document.getElementById("btn-finish-session").textContent =
    t.btnFinishSession;
  document.getElementById("txt-modal-title").textContent = t.modalTitle;
  document.getElementById("txt-modal-profile").textContent = t.modalProfile;
  document.getElementById("txt-modal-days").textContent = t.modalDays;
  document.getElementById("txt-modal-slots").textContent = t.modalSlots;
  document.getElementById("btn-modal-cancel").textContent = t.btnCancel;
  document.getElementById("btn-modal-save").textContent = t.btnSave;
  document.getElementById("txt-footer").textContent = t.footer;
  if (!isTimerRunning) {
    document.getElementById("timer-status-badge").textContent = t.timerReady;
    document.getElementById("btn-start-timer").textContent = t.timerStart;
  }
}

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
  renderDayFilters();
  if (currentTab === 1) renderClassesTab();
  if (currentTab === 2) renderMembersTab();
  if (currentTab === 3) renderMatrixTab();
  if (currentTab === 4) renderArchivesTab();
}

function renderDayFilters() {
  const t = i18n[currentLang];
  const container = document.getElementById("day-filters");
  container.innerHTML = "";
  const allActive = currentDayFilter === "All";
  container.innerHTML += `<button onclick="setDayFilter('All')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${allActive ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">${t.allDays}</button>`;

  joursSemaineFr.forEach((jourFr, idx) => {
    const jourNom = currentLang === "fr" ? jourFr : joursSemaineEn[idx];
    const active = currentDayFilter === jourFr;
    container.innerHTML += `<button onclick="setDayFilter('${jourFr}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${active ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">${jourNom}</button>`;
  });
}

window.setDayFilter = function (day) {
  currentDayFilter = day;
  renderApp();
};

function renderClassesTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("classes-container");
  container.innerHTML = "";
  const hideEmpty = document.getElementById("filter-empty").checked;
  let totalClassesCount = 0;

  joursSemaineFr.forEach((jourFr, idx) => {
    if (currentDayFilter !== "All" && currentDayFilter !== jourFr) return;
    const jourNom = currentLang === "fr" ? jourFr : joursSemaineEn[idx];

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
      const membresDuCreneau = donneesMembres.filter(
        (m) =>
          (m.jours.includes(jourFr) && m.heures.includes(h.id)) ||
          m.role === "admin",
      );
      membresDuCreneau.forEach((m) => creneau.ajouterMembre(m.nom, m.role));

      if (!hideEmpty || creneau.membres.length > 0) {
        slotsInDayCount++;
        totalClassesCount++;
        const isMajority = h.id === 4 && creneau.membres.length >= 5;
        const roomId = `${jourFr}_slot_${h.id}`;
        const roomInfo = roomsData[roomId];
        const leaderName = roomInfo?.leader
          ? `👑 ${roomInfo.leader}`
          : `👑 ${t.noLeader}`;
        const locationText = roomInfo?.location
          ? `📍 ${roomInfo.location}`
          : `📍 ${t.noLoc}`;
        const objCount = roomInfo?.objectives?.length || 0;

        dayHtml += `
                    <div class="p-4 rounded-2xl border ${isMajority ? "bg-gradient-to-br from-emerald-800 to-emerald-950 text-white border-emerald-700" : "bg-slate-50 border-slate-100 text-slate-800"} space-y-3">
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                            <div>
                                <span class="font-bold uppercase tracking-wider ${isMajority ? "text-emerald-200" : "text-blue-600"}">${t.slotWord} #${h.id} : ${slotLabel}</span>
                                <div class="text-[11px] mt-0.5 ${isMajority ? "text-emerald-100" : "text-slate-500"}">
                                    ${leaderName} • ${locationText} • 🎯 ${objCount} obj.
                                </div>
                            </div>
                            <button onclick="openStudyRoom('${jourFr}', ${h.id})" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition shadow-xs flex items-center gap-1.5 ${isMajority ? "bg-amber-400 hover:bg-amber-300 text-slate-950" : "bg-slate-900 hover:bg-slate-800 text-white"}">
                                ${t.openRoomBtn}
                            </button>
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
          if (m.role === "initiateur")
            badgeStyle =
              "bg-amber-50 text-amber-800 border-amber-200 font-medium";
          dayHtml += `<span class="text-xs px-2.5 py-1 rounded-full border ${badgeStyle}">${m.nom}${m.role === "admin" ? " (Admin)" : ""}</span>`;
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
    `${totalClassesCount} ${t.activeSlots}`;
}

window.openStudyRoom = async function (jourFr, slotId) {
  const horaireObj = horaires.find((h) => h.id === slotId);
  const slotLabel =
    currentLang === "fr" ? horaireObj.labelFr : horaireObj.labelEn;
  const jourIdx = joursSemaineFr.indexOf(jourFr);
  const jourDisplay = currentLang === "fr" ? jourFr : joursSemaineEn[jourIdx];

  const membresDuCreneau = donneesMembres.filter(
    (m) =>
      (m.jours.includes(jourFr) && m.heures.includes(slotId)) ||
      m.role === "admin",
  );

  activeRoomId = `${jourFr}_slot_${slotId}`;
  activeRoomMeta = {
    jour: jourFr,
    slotId: slotId,
    horaireLabel: slotLabel,
    participants: membresDuCreneau.map((m) => m.nom),
  };

  if (!roomsData[activeRoomId]) {
    roomsData[activeRoomId] = {
      jour: jourFr,
      slotId: slotId,
      horaireLabel: slotLabel,
      leader: membresDuCreneau[0]?.nom || "Salomé",
      location: "",
      instructions: "",
      objectives: [],
      files: [],
    };
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  }

  const t = i18n[currentLang];
  document.getElementById("room-title").textContent =
    `${jourDisplay} — ${t.slotWord} #${slotId} (${slotLabel})`;
  document.getElementById("room-participants").textContent =
    `Participants (${membresDuCreneau.length}) : ${membresDuCreneau.map((m) => m.nom).join(", ")}`;

  const leaderSelect = document.getElementById("room-leader-select");
  leaderSelect.innerHTML = "";
  membresDuCreneau.forEach((m) => {
    const selected = roomsData[activeRoomId].leader === m.nom ? "selected" : "";
    leaderSelect.innerHTML += `<option value="${m.nom}" ${selected}>${m.nom} ${m.role === "admin" ? "(Admin)" : ""}</option>`;
  });

  resetRoomTimer();
  renderStudyRoomContent();

  const modal = document.getElementById("study-room-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
};

window.closeStudyRoom = function () {
  clearInterval(timerInterval);
  isTimerRunning = false;
  activeRoomId = null;
  const modal = document.getElementById("study-room-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
};

function renderStudyRoomContent() {
  if (!activeRoomId || !roomsData[activeRoomId]) return;
  const t = i18n[currentLang];
  const room = roomsData[activeRoomId];

  const locEl = document.getElementById("room-location-input");
  if (document.activeElement !== locEl) locEl.value = room.location || "";

  const instrEl = document.getElementById("room-instructions");
  if (document.activeElement !== instrEl)
    instrEl.value = room.instructions || "";

  const objList = document.getElementById("objectives-list");
  objList.innerHTML = "";
  const objectives = room.objectives || [];
  const validatedCount = objectives.filter((o) => o.validated).length;
  document.getElementById("objectives-progress").textContent =
    `${validatedCount} / ${objectives.length} ${t.validatedWord}`;

  if (objectives.length === 0) {
    objList.innerHTML = `<p class="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">${t.noObj}</p>`;
  } else {
    objectives.forEach((obj, index) => {
      objList.innerHTML += `
                <div class="p-3.5 rounded-2xl border ${obj.validated ? "bg-emerald-50/70 border-emerald-200" : "bg-white border-slate-200"} space-y-2 transition">
                    <div class="flex items-start justify-between gap-2">
                        <label class="flex items-start gap-2.5 cursor-pointer flex-1">
                            <input type="checkbox" ${obj.validated ? "checked" : ""} onchange="toggleObjectiveValidation(${index})" class="mt-0.5 rounded text-emerald-600 w-4 h-4">
                            <div>
                                <span class="text-xs font-bold ${obj.validated ? "line-through text-emerald-900" : "text-slate-900"}">${obj.title}</span>
                                ${obj.validated ? `<span class="block text-[10px] font-semibold text-emerald-700">${t.objValidatedBy} ${obj.validatedBy || ""}</span>` : `<span class="block text-[10px] text-slate-400">${t.objInProgress}</span>`}
                            </div>
                        </label>
                        <button onclick="deleteObjective(${index})" class="text-slate-400 hover:text-red-500 text-xs font-bold px-1.5">✕</button>
                    </div>
                    <div class="pl-6">
                        <textarea rows="2" onblur="updateObjectiveSummary(${index}, this.value)" placeholder="${t.objSummaryPlaceholder}" class="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500">${obj.summary || ""}</textarea>
                    </div>
                </div>
            `;
    });
  }

  const filesList = document.getElementById("shared-files-list");
  filesList.innerHTML = "";
  const files = room.files || [];
  files.forEach((f, idx) => {
    filesList.innerHTML += `
            <div class="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
                <a href="${f.url.startsWith("http") ? f.url : "https://" + f.url}" target="_blank" class="text-blue-600 hover:underline font-semibold truncate max-w-[85%]">📄 ${f.title}</a>
                <button onclick="removeSharedFile(${idx})" class="text-slate-400 hover:text-red-500 text-[11px]">✕</button>
            </div>
        `;
  });
}

window.saveRoomLocation = async function () {
  if (!activeRoomId) return;
  roomsData[activeRoomId].location = document.getElementById(
    "room-location-input",
  ).value;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.updateRoomLeader = async function () {
  if (!activeRoomId) return;
  roomsData[activeRoomId].leader =
    document.getElementById("room-leader-select").value;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.saveRoomInstructions = async function () {
  if (!activeRoomId) return;
  roomsData[activeRoomId].instructions =
    document.getElementById("room-instructions").value;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.addObjective = async function () {
  if (!activeRoomId) return;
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
  if (!activeRoomId) return;
  const obj = roomsData[activeRoomId].objectives[index];
  obj.validated = !obj.validated;
  const leader = roomsData[activeRoomId].leader || "Leader";
  obj.validatedBy = obj.validated ? leader : "";
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.updateObjectiveSummary = async function (index, text) {
  if (!activeRoomId) return;
  roomsData[activeRoomId].objectives[index].summary = text;
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
};

window.deleteObjective = async function (index) {
  if (!activeRoomId) return;
  roomsData[activeRoomId].objectives.splice(index, 1);
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.addSharedFile = async function () {
  if (!activeRoomId) return;
  const titleInput = document.getElementById("file-title-input");
  const urlInput = document.getElementById("file-url-input");
  const title = titleInput.value.trim();
  const url = urlInput.value.trim();
  if (!title || !url) return;
  if (!roomsData[activeRoomId].files) roomsData[activeRoomId].files = [];
  roomsData[activeRoomId].files.push({ title, url });
  titleInput.value = "";
  urlInput.value = "";
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

window.removeSharedFile = async function (index) {
  if (!activeRoomId) return;
  roomsData[activeRoomId].files.splice(index, 1);
  await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
  renderStudyRoomContent();
};

function resetRoomTimer() {
  const t = i18n[currentLang];
  clearInterval(timerInterval);
  isTimerRunning = false;
  isBreakMode = false;
  remainingSeconds = 7200;
  studiedSeconds = 0;
  breakAlertShownForHour = false;
  document.getElementById("break-alert-banner").classList.add("hidden");
  document.getElementById("btn-start-timer").textContent = t.timerStart;
  document.getElementById("timer-status-badge").textContent = t.timerReady;
  updateTimerDisplay();
}

window.toggleSessionTimer = function () {
  const t = i18n[currentLang];
  const btn = document.getElementById("btn-start-timer");
  if (isTimerRunning) {
    clearInterval(timerInterval);
    isTimerRunning = false;
    btn.textContent = t.timerResume;
  } else {
    isTimerRunning = true;
    btn.textContent = t.timerPause;
    timerInterval = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        if (!isBreakMode) {
          studiedSeconds++;
          if (studiedSeconds >= 3600 && !breakAlertShownForHour) {
            breakAlertShownForHour = true;
            triggerBreakPrompt();
          }
        }
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        isTimerRunning = false;
        alert(currentLang === "fr" ? "Temps écoulé !" : "Time is up!");
      }
    }, 1000);
  }
};

window.triggerBreakPrompt = function () {
  document.getElementById("break-alert-banner").classList.remove("hidden");
};

window.acceptBreak = function () {
  document.getElementById("break-alert-banner").classList.add("hidden");
  isBreakMode = true;
  remainingSeconds = 900;
  if (!isTimerRunning) toggleSessionTimer();
};

window.declineBreak = function () {
  document.getElementById("break-alert-banner").classList.add("hidden");
  isBreakMode = false;
};

function updateTimerDisplay() {
  const hrs = Math.floor(remainingSeconds / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;
  document.getElementById("timer-display").textContent =
    `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

window.finishAndArchiveSession = async function () {
  if (!activeRoomId || !roomsData[activeRoomId]) return;
  const room = roomsData[activeRoomId];
  const objectives = room.objectives || [];
  if (objectives.length === 0) {
    alert(
      currentLang === "fr"
        ? "Ajoutez au moins un objectif avant de clôturer."
        : "Please add at least one study goal before closing.",
    );
    return;
  }

  const validatedObjectives = objectives.filter((o) => o.validated);
  let autoGlobalSummary =
    currentLang === "fr"
      ? `Session dirigée par ${room.leader || "le groupe"} (${room.jour} • ${room.horaireLabel}). Lieu : ${room.location || "Non défini"}. ${validatedObjectives.length}/${objectives.length} objectifs validés.`
      : `Session led by ${room.leader || "the group"} (${room.jour} • ${room.horaireLabel}). Location: ${room.location || "Not set"}. ${validatedObjectives.length}/${objectives.length} goals validated.`;

  const archiveEntry = {
    jour: room.jour,
    slotId: room.slotId,
    horaireLabel: room.horaireLabel,
    leader: room.leader || "—",
    location: room.location || "—",
    participants: activeRoomMeta?.participants || [],
    objectives: objectives,
    validatedCount: validatedObjectives.length,
    totalCount: objectives.length,
    autoGlobalSummary,
    files: room.files || [],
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

  await addDoc(collection(db, "sessions_archives"), archiveEntry);
  alert(
    currentLang === "fr"
      ? "✅ Session archivée avec succès !"
      : "✅ Session successfully archived!",
  );
  closeStudyRoom();
  switchTab(4);
};

function renderArchivesTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("archives-container");
  document.getElementById("archives-count").textContent =
    `${archivesList.length} session(s)`;
  container.innerHTML = "";
  if (archivesList.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400 italic">${t.noArchives}</p>`;
    return;
  }
  archivesList.forEach((arch) => {
    const jourIdx = joursSemaineFr.indexOf(arch.jour);
    const jourDisplay =
      jourIdx >= 0
        ? currentLang === "fr"
          ? joursSemaineFr[jourIdx]
          : joursSemaineEn[jourIdx]
        : arch.jour;

    container.innerHTML += `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="flex justify-between items-center border-b pb-2">
                    <span class="text-xs font-bold text-indigo-600">${arch.dateStr}</span>
                    <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">${arch.validatedCount}/${arch.totalCount} ${t.validatedWord}</span>
                </div>
                <h4 class="text-sm font-extrabold text-slate-900">${jourDisplay} (${t.slotWord} #${arch.slotId}) — ${t.locWord} : ${arch.location}</h4>
                <p class="text-xs text-indigo-950 font-medium bg-indigo-50 p-2.5 rounded-xl">🤖 ${arch.autoGlobalSummary}</p>
            </div>
        `;
  });
}

function renderMembersTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("members-list-container");
  container.innerHTML = "";
  donneesMembres.forEach((m) => {
    container.innerHTML += `<div class="flex justify-between items-center p-3 bg-slate-50 rounded-xl border text-xs font-bold"><span>${m.nom}</span><span>${m.jours.length} ${t.daysWord} • ${m.heures.length} ${t.slotsWord}</span></div>`;
  });
}

function renderMatrixTab() {
  const t = i18n[currentLang];
  const container = document.getElementById("matrix-container");
  const joursAffich = currentLang === "fr" ? joursSemaineFr : joursSemaineEn;
  let html = `<table class="w-full text-xs text-left border-collapse"><thead><tr class="border-b bg-slate-50"><th class="p-2">${t.memberCol}</th>`;
  joursAffich.forEach((j) => (html += `<th class="p-2">${j}</th>`));
  html += `</tr></thead><tbody>`;
  donneesMembres.forEach((m) => {
    html += `<tr class="border-b"><td class="p-2 font-bold">${m.nom}</td>`;
    joursSemaineFr.forEach(
      (j) =>
        (html += `<td class="p-2 text-center">${m.jours.includes(j) || m.role === "admin" ? "✅" : "—"}</td>`),
    );
    html += `</tr>`;
  });
  container.innerHTML = html + `</tbody></table>`;
}

function setupModalForm() {
  const select = document.getElementById("modal-student-select");
  const prevVal = select.value;
  select.innerHTML = "";
  donneesMembres.forEach(
    (m) => (select.innerHTML += `<option value="${m.nom}">${m.nom}</option>`),
  );
  if (prevVal) select.value = prevVal;

  const daysGrid = document.getElementById("modal-days-grid");
  daysGrid.innerHTML = "";
  joursSemaineFr.forEach((jFr, idx) => {
    const jDisplay = currentLang === "fr" ? jFr : joursSemaineEn[idx];
    daysGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-jours" value="${jFr}" class="rounded text-emerald-600"><span>${jDisplay}</span></label>`;
  });

  const slotsGrid = document.getElementById("modal-slots-grid");
  slotsGrid.innerHTML = "";
  horaires.forEach((h) => {
    const sLabel = currentLang === "fr" ? h.labelFr : h.labelEn;
    slotsGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-heures" value="${h.id}" class="rounded text-emerald-600"><span>#${h.id} (${sLabel})</span></label>`;
  });

  loadStudentChoices();

  const form = document.getElementById("student-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const nom = select.value;
    const joursChoisis = Array.from(
      document.querySelectorAll('input[name="modal-jours"]:checked'),
    ).map((cb) => cb.value);
    const heuresChoisies = Array.from(
      document.querySelectorAll('input[name="modal-heures"]:checked'),
    ).map((cb) => parseInt(cb.value));
    const membre = donneesMembres.find((m) => m.nom === nom);
    if (membre) {
      membre.jours = joursChoisis;
      membre.heures = heuresChoisies;
      await setDoc(doc(db, "etudiants", nom), membre);
      toggleEditModal();
      renderApp();
      alert(
        currentLang === "fr"
          ? "Disponibilités mises à jour !"
          : "Availability updated!",
      );
    }
  };
}

window.loadStudentChoices = function () {
  const nom = document.getElementById("modal-student-select").value;
  const membre = donneesMembres.find((m) => m.nom === nom);
  if (membre) {
    document
      .querySelectorAll('input[name="modal-jours"]')
      .forEach((cb) => (cb.checked = membre.jours.includes(cb.value)));
    document
      .querySelectorAll('input[name="modal-heures"]')
      .forEach(
        (cb) => (cb.checked = membre.heures.includes(parseInt(cb.value))),
      );
  }
};

window.toggleEditModal = function () {
  document.getElementById("edit-modal").classList.toggle("hidden");
  document.getElementById("edit-modal").classList.toggle("flex");
};
window.openModal = function () {
  toggleEditModal();
};
window.inspectClasses = function () {
  alert(
    currentLang === "fr"
      ? "Application bilingue connectée à Firestore !"
      : "Bilingual app connected to Firestore!",
  );
};
window.exportSlack = function () {
  alert(
    currentLang === "fr"
      ? "Résumé exporté pour Slack !"
      : "Summary exported for Slack!",
  );
};
window.resetData = function () {
  renderApp();
  alert(currentLang === "fr" ? "Actualisé." : "Refreshed.");
};
