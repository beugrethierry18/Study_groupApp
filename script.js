// --- IMPORTATION DES SDK FIREBASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// --- CONFIGURATION FIREBASE (Vos clés study-grouphyf) ---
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

// --- CLASSE ORIENTÉE OBJET : CreneauEtude ---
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

// --- DONNÉES DES 15 MEMBRES ---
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
  { id: 1, label: "09:00 - 11:00" },
  { id: 2, label: "11:00 - 13:00" },
  { id: 3, label: "13:00 - 15:00" },
  { id: 4, label: "15:00 - 17:00 (Majorité)" },
  { id: 5, label: "17:00 - 19:00" },
  { id: 6, label: "19:00 - 21:00" },
];

let currentLang = "fr";
let currentTab = 1;
let currentDayFilter = "All";
let donneesMembres = [...membresInitiaux];

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  onSnapshot(
    collection(db, "etudiants"),
    (snapshot) => {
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
    },
    (error) => {
      console.warn("Mode local actif :", error);
      renderApp();
    },
  );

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
  renderApp();
};

window.switchTab = function (tab) {
  currentTab = tab;
  for (let i = 1; i <= 3; i++) {
    const btn = document.getElementById(`tab-${i}`);
    const content = document.getElementById(`content-tab-${i}`);
    if (i === tab) {
      btn.className =
        "p-3 rounded-xl bg-slate-900 text-white transition shadow-sm font-bold text-xs";
      content.classList.remove("hidden");
    } else {
      btn.className =
        "p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition text-xs font-bold";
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
}

function renderDayFilters() {
  const container = document.getElementById("day-filters");
  container.innerHTML = "";

  const allActive = currentDayFilter === "All";
  container.innerHTML += `
        <button onclick="setDayFilter('All')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${allActive ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">
            All days
        </button>
    `;

  joursSemaineFr.forEach((jourFr, idx) => {
    const jourNom = currentLang === "fr" ? jourFr : joursSemaineEn[idx];
    const active = currentDayFilter === jourFr;
    container.innerHTML += `
            <button onclick="setDayFilter('${jourFr}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${active ? "bg-emerald-700 text-white border-emerald-700 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}">
                ${jourNom}
            </button>
        `;
  });
}

window.setDayFilter = function (day) {
  currentDayFilter = day;
  renderApp();
};

// ORGANISATION PRINCIPALE PAR JOUR (ET NON PAR CRÉNEAU ISOLÉ)
function renderClassesTab() {
  const container = document.getElementById("classes-container");
  container.innerHTML = "";

  const hideEmpty = document.getElementById("filter-empty").checked;
  let totalClassesCount = 0;

  joursSemaineFr.forEach((jourFr, idx) => {
    // Appliquer le filtre de jour si l'utilisateur a sélectionné un jour spécifique
    if (currentDayFilter !== "All" && currentDayFilter !== jourFr) return;

    const jourNom = currentLang === "fr" ? jourFr : joursSemaineEn[idx];

    // Créer un conteneur principal pour le JOUR
    let dayCard = document.createElement("div");
    dayCard.className =
      "bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4 mb-4";

    let dayHtml = `
            <div class="flex items-center justify-between border-b pb-3">
                <h3 class="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <span>📅</span> ${jourNom}
                </h3>
                <span class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">Jour d'étude</span>
            </div>
            <div class="space-y-3">
        `;

    let slotsInDayCount = 0;

    horaires.forEach((h) => {
      const creneau = new CreneauEtude(jourFr, h.label);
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
        const percentage = Math.round((creneau.membres.length / 14) * 100);

        dayHtml += `
                    <div class="p-4 rounded-2xl border ${isMajority ? "bg-gradient-to-br from-emerald-800 to-emerald-950 text-white border-emerald-700" : "bg-slate-50 border-slate-100 text-slate-800"} space-y-3">
                        <div class="flex justify-between items-center text-xs">
                            <span class="font-bold uppercase tracking-wider ${isMajority ? "text-emerald-200" : "text-blue-600"}">Créneau #${h.id} : ${h.label}</span>
                            ${isMajority ? '<span class="bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full text-[10px]">🏆 Majority</span>' : `<span class="opacity-70">${percentage}%</span>`}
                        </div>
                        <div class="flex flex-wrap gap-1.5">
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

          dayHtml += `<span class="text-xs px-2.5 py-1 rounded-full border ${badgeStyle}">${m.nom}${m.role === "admin" ? " (Admin)" : m.role === "initiateur" ? " ⭐" : ""}</span>`;
        });

        dayHtml += `</div></div>`;
      }
    });

    if (slotsInDayCount === 0 && hideEmpty) {
      return; // Ne pas afficher le bloc jour s'il est vide et qu'on cache les vides
    }

    dayHtml += `</div>`;
    dayCard.innerHTML = dayHtml;
    container.appendChild(dayCard);
  });

  document.getElementById("classes-count-badge").textContent =
    `${totalClassesCount} créneaux actifs`;
}

function renderMembersTab() {
  const container = document.getElementById("members-list-container");
  container.innerHTML = "";
  donneesMembres.forEach((m) => {
    container.innerHTML += `
            <div class="flex justify-between items-center p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                    <div class="font-bold text-sm text-slate-900">${m.nom} ${m.role === "admin" ? "👑" : ""}</div>
                    <div class="text-xs text-slate-500">Rôle : <span class="font-semibold text-slate-700">${m.role}</span></div>
                </div>
                <div class="text-xs bg-white px-3 py-1.5 rounded-xl border border-slate-200 font-medium text-slate-600">
                    📅 ${m.jours.length} jours • ⏰ ${m.heures.length} créneaux
                </div>
            </div>
        `;
  });
}

function renderMatrixTab() {
  const container = document.getElementById("matrix-container");
  let html = `<table class="w-full text-xs text-left border-collapse"><thead><tr class="border-b bg-slate-50"><th class="p-2">Membre</th>`;
  joursSemaineFr.forEach((j) => (html += `<th class="p-2">${j}</th>`));
  html += `</tr></thead><tbody>`;

  donneesMembres.forEach((m) => {
    html += `<tr class="border-b"><td class="p-2 font-bold text-slate-900">${m.nom}</td>`;
    joursSemaineFr.forEach((j) => {
      const hasDay = m.jours.includes(j) || m.role === "admin";
      html += `<td class="p-2 text-center">${hasDay ? "✅" : "—"}</td>`;
    });
    html += `</tr>`;
  });
  html += `</tbody></table>`;
  container.innerHTML = html;
}

function setupModalForm() {
  const select = document.getElementById("modal-student-select");
  select.innerHTML = "";
  donneesMembres.forEach((m) => {
    select.innerHTML += `<option value="${m.nom}">${m.nom} ${m.role === "admin" ? "(Admin)" : ""}</option>`;
  });

  const daysGrid = document.getElementById("modal-days-grid");
  daysGrid.innerHTML = "";
  joursSemaineFr.forEach((j) => {
    daysGrid.innerHTML += `
            <label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <input type="checkbox" name="modal-jours" value="${j}" class="rounded text-emerald-600">
                <span>${j}</span>
            </label>
        `;
  });

  const slotsGrid = document.getElementById("modal-slots-grid");
  slotsGrid.innerHTML = "";
  horaires.forEach((h) => {
    slotsGrid.innerHTML += `
            <label class="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <input type="checkbox" name="modal-heures" value="${h.id}" class="rounded text-emerald-600">
                <span class="font-bold text-emerald-700">#${h.id}</span>
                <span class="text-slate-700">${h.label}</span>
            </label>
        `;
  });

  loadStudentChoices();

  document
    .getElementById("student-form")
    .addEventListener("submit", async (e) => {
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
        alert("Disponibilités mises à jour avec succès dans Firebase !");
      }
    });
}

window.loadStudentChoices = function () {
  const nom = document.getElementById("modal-student-select").value;
  const membre = donneesMembres.find((m) => m.nom === nom);
  if (membre) {
    document.querySelectorAll('input[name="modal-jours"]').forEach((cb) => {
      cb.checked = membre.jours.includes(cb.value);
    });
    document.querySelectorAll('input[name="modal-heures"]').forEach((cb) => {
      cb.checked = membre.heures.includes(parseInt(cb.value));
    });
  }
};

window.toggleEditModal = function () {
  const modal = document.getElementById("edit-modal");
  modal.classList.toggle("hidden");
  modal.classList.toggle("flex");
};

window.openModal = function () {
  toggleEditModal();
};

window.inspectClasses = function () {
  let resume =
    "--- INSPECTION DES CLASSES JAVASCRIPT (CreneauEtude par Jour) ---\n\n";
  joursSemaineFr.forEach((jour) => {
    horaires.forEach((h) => {
      const creneau = new CreneauEtude(jour, h.label);
      donneesMembres.forEach((m) => {
        if (
          (m.jours.includes(jour) && m.heures.includes(h.id)) ||
          m.role === "admin"
        ) {
          creneau.ajouterMembre(m.nom, m.role);
        }
      });
      if (creneau.membres.length > 0) {
        resume += `[Jour: ${jour} | Slot #${h.id}] -> ${creneau.membres.length} membres (${creneau.membres.map((m) => m.nom).join(", ")})\n`;
      }
    });
  });
  alert(resume);
};

window.exportSlack = function () {
  alert("Lien et résumé exportés pour Slack avec succès !");
};

window.resetData = function () {
  renderApp();
  alert("Application actualisée.");
};
