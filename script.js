import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, doc, setDoc, addDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBJFK6aGC8cmSj7VzclR_TCaH-hqw3TGwM",
    authDomain: "study-grouphyf.firebaseapp.com",
    projectId: "study-grouphyf",
    storageBucket: "study-grouphyf.firebasestorage.app",
    messagingSenderId: "608422802607",
    appId: "1:608422802607:web:d485cf2aa5d3fcd9ac105a",
    measurementId: "G-82WT254343"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

class CreneauEtude {
    constructor(jour, heure) {
        this.jour = jour;
        this.heure = heure;
        this.membres = [];
    }
    ajouterMembre(nom, role = 'etudiant') {
        if (!this.membres.some(m => m.nom === nom)) {
            this.membres.push({ nom, role });
        }
    }
}

const membresInitiaux = [
    { nom: "Salomé", role: "admin", jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"], heures: [1,2,3,4,5,6] },
    { nom: "Peter Giubernea", role: "initiateur", jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"], heures: [2, 4] },
    { nom: "Nandini Yadav", role: "etudiant", jours: ["Lundi", "Mercredi", "Vendredi"], heures: [1] },
    { nom: "Aysenur Ardic", role: "etudiant", jours: ["Mardi", "Mercredi", "Jeudi"], heures: [2, 3, 4] },
    { nom: "Narges Amini", role: "etudiant", jours: ["Mercredi", "Jeudi", "Vendredi"], heures: [3, 4, 5] },
    { nom: "Ivan Sediakin", role: "etudiant", jours: ["Vendredi", "Samedi"], heures: [5, 6] },
    { nom: "Stanislav Savuliak", role: "etudiant", jours: ["Jeudi", "Vendredi"], heures: [4, 5] },
    { nom: "Thierry (vous)", role: "etudiant", jours: ["Jeudi", "Vendredi"], heures: [4, 5] },
    { nom: "Kumari", role: "etudiant", jours: ["Lundi", "Mardi", "Mercredi"], heures: [1, 2, 3] },
    { nom: "Amruta Madame", role: "etudiant", jours: ["Lundi", "Jeudi"], heures: [4] },
    { nom: "Muhammad Awais", role: "etudiant", jours: ["Mardi", "Vendredi"], heures: [2, 5] },
    { nom: "Shirin Saha", role: "etudiant", jours: ["Lundi", "Mercredi"], heures: [1, 3] },
    { nom: "Sidra Jamshaid", role: "etudiant", jours: ["Jeudi", "Vendredi"], heures: [4, 6] },
    { nom: "Sonal Joshi", role: "etudiant", jours: ["Mardi", "Jeudi"], heures: [2, 4] },
    { nom: "Thinesh TN", role: "etudiant", jours: ["Mercredi", "Vendredi"], heures: [3, 5] }
];

const joursSemaineFr = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const joursSemaineEn = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const horaires = [
    { id: 1, labelFr: "09:00 - 11:00", labelEn: "09:00 - 11:00" },
    { id: 2, labelFr: "11:00 - 13:00", labelEn: "11:00 - 13:00" },
    { id: 3, labelFr: "13:00 - 15:00", labelEn: "13:00 - 15:00" },
    { id: 4, labelFr: "15:00 - 17:00 (Majorité)", labelEn: "15:00 - 17:00 (Majority)" },
    { id: 5, labelFr: "17:00 - 19:00", labelEn: "17:00 - 19:00" },
    { id: 6, labelFr: "19:00 - 21:00", labelEn: "19:00 - 21:00" }
];

const i18n = {
    fr: {
        appTitle: "Groupe d'Étude", badgeWeb: "Développement Web", badgeMembers: "15 membres", badgeLive: "Salles collaboratives ⚡",
        tab1: "1. Classes d'Étude", tab2: "2. Membres (15)", tab3: "3. Matrice Hebdo", tab4: "<span>📚</span> 4. Archives",
        studyDayBadge: "Jour d'étude", slotWord: "Créneau", noLeader: "Aucun leader", noLoc: "Lieu non défini", openRoomBtn: "🚪 Ouvrir la Salle",
        validatedWord: "validés", locWord: "Lieu", noArchives: "Aucune archive disponible.", footer: "#study-group — Planificateur d'Étude Développement Web"
    },
    en: {
        appTitle: "Study Group", badgeWeb: "Web Development", badgeMembers: "15 members", badgeLive: "Collaborative Rooms ⚡",
        tab1: "1. Study Classes", tab2: "2. Members (15)", tab3: "3. Weekly Matrix", tab4: "<span>📚</span> 4. Archives",
        studyDayBadge: "Study Day", slotWord: "Slot", noLeader: "No leader", noLoc: "Location not set", openRoomBtn: "🚪 Open Room",
        validatedWord: "validated", locWord: "Location", noArchives: "No archived sessions available.", footer: "#study-group — Web Development Study Planner"
    }
};

let currentLang = 'fr';
let currentTab = 1;
let currentDayFilter = 'All';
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

document.addEventListener('DOMContentLoaded', () => { initApp(); });

function initApp() {
    onSnapshot(collection(db, "etudiants"), (snapshot) => {
        if (!snapshot.empty) {
            const remoteData = [];
            snapshot.forEach(docSnap => remoteData.push(docSnap.data()));
            membresInitiaux.forEach(def => {
                if (!remoteData.some(r => r.nom === def.nom)) remoteData.push(def);
            });
            donneesMembres = remoteData;
        } else {
            membresInitiaux.forEach(m => setDoc(doc(db, "etudiants", m.nom), m));
        }
        renderApp();
    });

    onSnapshot(collection(db, "study_rooms"), (snapshot) => {
        snapshot.forEach(docSnap => { roomsData[docSnap.id] = docSnap.data(); });
        if (activeRoomId) renderStudyRoomContent();
        renderApp();
    });

    onSnapshot(collection(db, "sessions_archives"), (snapshot) => {
        archivesList = [];
        snapshot.forEach(docSnap => archivesList.push({ id: docSnap.id, ...docSnap.data() }));
        archivesList.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        if (currentTab === 4) renderArchivesTab();
    });

    setupModalForm();
}

window.changeLang = function(lang) {
    currentLang = lang;
    document.getElementById('btn-fr').className = lang === 'fr' ? 'px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-slate-100 transition' : 'px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white transition';
    document.getElementById('btn-en').className = lang === 'en' ? 'px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-slate-100 transition' : 'px-3 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white transition';
    renderApp();
    if (activeRoomId) renderStudyRoomContent();
}

window.switchTab = function(tab) {
    currentTab = tab;
    for (let i = 1; i <= 4; i++) {
        const btn = document.getElementById(`tab-${i}`);
        const content = document.getElementById(`content-tab-${i}`);
        if (i === tab) {
            btn.className = "p-3 rounded-xl bg-slate-900 text-white transition shadow-sm font-bold text-xs flex items-center justify-center gap-1";
            content.classList.remove('hidden');
        } else {
            btn.className = "p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition text-xs font-bold flex items-center justify-center gap-1";
            content.classList.add('hidden');
        }
    }
    renderApp();
}

function renderApp() {
    renderDayFilters();
    if (currentTab === 1) renderClassesTab();
    if (currentTab === 2) renderMembersTab();
    if (currentTab === 3) renderMatrixTab();
    if (currentTab === 4) renderArchivesTab();
}

function renderDayFilters() {
    const container = document.getElementById('day-filters');
    container.innerHTML = '';
    const allActive = currentDayFilter === 'All';
    container.innerHTML += `<button onclick="setDayFilter('All')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${allActive ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">All days</button>`;

    joursSemaineFr.forEach((jourFr, idx) => {
        const jourNom = currentLang === 'fr' ? jourFr : joursSemaineEn[idx];
        const active = currentDayFilter === jourFr;
        container.innerHTML += `<button onclick="setDayFilter('${jourFr}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition border ${active ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${jourNom}</button>`;
    });
}

window.setDayFilter = function(day) { currentDayFilter = day; renderApp(); }

function renderClassesTab() {
    const t = i18n[currentLang];
    const container = document.getElementById('classes-container');
    container.innerHTML = '';
    const hideEmpty = document.getElementById('filter-empty').checked;
    let totalClassesCount = 0;

    joursSemaineFr.forEach((jourFr, idx) => {
        if (currentDayFilter !== 'All' && currentDayFilter !== jourFr) return;
        const jourNom = currentLang === 'fr' ? jourFr : joursSemaineEn[idx];

        let dayCard = document.createElement('div');
        dayCard.className = "bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4 mb-4";

        let dayHtml = `
            <div class="flex items-center justify-between border-b pb-3">
                <h3 class="text-base font-extrabold text-slate-900 flex items-center gap-2"><span>📅</span> ${jourNom}</h3>
                <span class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">${t.studyDayBadge}</span>
            </div>
            <div class="space-y-3">
        `;

        let slotsInDayCount = 0;
        horaires.forEach(h => {
            const slotLabel = currentLang === 'fr' ? h.labelFr : h.labelEn;
            const creneau = new CreneauEtude(jourFr, slotLabel);
            const membresDuCreneau = donneesMembres.filter(m => (m.jours.includes(jourFr) && m.heures.includes(h.id)) || m.role === 'admin');
            membresDuCreneau.forEach(m => creneau.ajouterMembre(m.nom, m.role));

            if (!hideEmpty || creneau.membres.length > 0) {
                slotsInDayCount++;
                totalClassesCount++;
                const isMajority = h.id === 4 && creneau.membres.length >= 5;
                const roomId = `${jourFr}_slot_${h.id}`;
                const roomInfo = roomsData[roomId];
                const leaderName = roomInfo?.leader ? `👑 ${roomInfo.leader}` : `👑 ${t.noLeader}`;
                const locationText = roomInfo?.location ? `📍 ${roomInfo.location}` : `📍 ${t.noLoc}`;
                const objCount = roomInfo?.objectives?.length || 0;

                dayHtml += `
                    <div class="p-4 rounded-2xl border ${isMajority ? 'bg-gradient-to-br from-emerald-800 to-emerald-950 text-white border-emerald-700' : 'bg-slate-50 border-slate-100 text-slate-800'} space-y-3">
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                            <div>
                                <span class="font-bold uppercase tracking-wider ${isMajority ? 'text-emerald-200' : 'text-blue-600'}">${t.slotWord} #${h.id} : ${slotLabel}</span>
                                <div class="text-[11px] mt-0.5 ${isMajority ? 'text-emerald-100' : 'text-slate-500'}">${leaderName} • ${locationText} • 🎯 ${objCount} obj.</div>
                            </div>
                            <button onclick="openStudyRoom('${jourFr}', ${h.id})" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition shadow-xs flex items-center gap-1.5 ${isMajority ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-900 hover:bg-slate-800 text-white'}">${t.openRoomBtn}</button>
                        </div>
                        <div class="flex flex-wrap gap-1.5 pt-1">
                `;
                creneau.membres.forEach(m => {
                    let badgeStyle = isMajority ? "bg-emerald-900/80 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-200";
                    if (m.role === 'admin') badgeStyle = "bg-purple-100 text-purple-700 border-purple-200 font-bold";
                    dayHtml += `<span class="text-xs px-2.5 py-1 rounded-full border ${badgeStyle}">${m.nom}${m.role === 'admin' ? ' (Admin)' : ''}</span>`;
                });
                dayHtml += `</div></div>`;
            }
        });

        if (slotsInDayCount === 0 && hideEmpty) return;
        dayHtml += `</div>`;
        dayCard.innerHTML = dayHtml;
        container.appendChild(dayCard);
    });
}

window.openStudyRoom = async function(jourFr, slotId) {
    const horaireObj = horaires.find(h => h.id === slotId);
    const slotLabel = currentLang === 'fr' ? horaireObj.labelFr : horaireObj.labelEn;
    const jourDisplay = currentLang === 'fr' ? jourFr : joursSemaineEn[joursSemaineFr.indexOf(jourFr)];
    const membresDuCreneau = donneesMembres.filter(m => (m.jours.includes(jourFr) && m.heures.includes(slotId)) || m.role === 'admin');

    activeRoomId = `${jourFr}_slot_${slotId}`;
    activeRoomMeta = { jour: jourFr, slotId: slotId, horaireLabel: slotLabel, participants: membresDuCreneau.map(m => m.nom) };

    if (!roomsData[activeRoomId]) {
        roomsData[activeRoomId] = {
            jour: jourFr, slotId: slotId, horaireLabel: slotLabel,
            leader: membresDuCreneau[0]?.nom || "Salomé",
            location: "", energy: "🔥 Normal", instructions: "", objectives: [], files: []
        };
        await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    }

    document.getElementById('room-title').textContent = `${jourDisplay} — Créneau #${slotId} (${slotLabel})`;
    document.getElementById('room-participants').textContent = `Participants (${membresDuCreneau.length}) : ${membresDuCreneau.map(m => m.nom).join(', ')}`;

    const leaderSelect = document.getElementById('room-leader-select');
    leaderSelect.innerHTML = '';
    membresDuCreneau.forEach(m => {
        const selected = roomsData[activeRoomId].leader === m.nom ? 'selected' : '';
        leaderSelect.innerHTML += `<option value="${m.nom}" ${selected}>${m.nom} ${m.role === 'admin' ? '(Admin)' : ''}</option>`;
    });

    resetRoomTimer();
    renderStudyRoomContent();
    document.getElementById('study-room-modal').classList.remove('hidden');
    document.getElementById('study-room-modal').classList.add('flex');
}

window.closeStudyRoom = function() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    activeRoomId = null;
    document.getElementById('study-room-modal').classList.add('hidden');
    document.getElementById('study-room-modal').classList.remove('flex');
}

function renderStudyRoomContent() {
    if (!activeRoomId || !roomsData[activeRoomId]) return;
    const room = roomsData[activeRoomId];

    const locEl = document.getElementById('room-location-input');
    if (document.activeElement !== locEl) locEl.value = room.location || "";
    const instrEl = document.getElementById('room-instructions');
    if (document.activeElement !== instrEl) instrEl.value = room.instructions || "";

    if (room.energy) {
        document.getElementById('energy-status').textContent = `Statut actuel : ${room.energy}`;
    }

    // Affichage public et temps réel de tous les objectifs pour tous les étudiants
    const objList = document.getElementById('objectives-list');
    objList.innerHTML = '';
    const objectives = room.objectives || [];
    const validatedCount = objectives.filter(o => o.validated).length;
    document.getElementById('objectives-progress').textContent = `${validatedCount} / ${objectives.length} validés`;

    if (objectives.length === 0) {
        objList.innerHTML = `<p class="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">Aucun objectif partagé pour le moment. Proposez-en un ci-dessus !</p>`;
    } else {
        objectives.forEach((obj, index) => {
            objList.innerHTML += `
                <div class="p-3.5 rounded-2xl border ${obj.validated ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-slate-200'} space-y-2 transition">
                    <div class="flex items-start justify-between gap-2">
                        <label class="flex items-start gap-2.5 cursor-pointer flex-1">
                            <input type="checkbox" ${obj.validated ? 'checked' : ''} onchange="toggleObjectiveValidation(${index})" class="mt-0.5 rounded text-emerald-600 w-4 h-4">
                            <div>
                                <span class="text-xs font-bold ${obj.validated ? 'line-through text-emerald-900' : 'text-slate-900'}">${obj.title}</span>
                                ${obj.validated ? `<span class="block text-[10px] font-semibold text-emerald-700">✅ Validé par ${obj.validatedBy || 'un membre'}</span>` : '<span class="block text-[10px] text-slate-400">Proposé au groupe — En cours</span>'}
                            </div>
                        </label>
                        <button onclick="deleteObjective(${index})" class="text-slate-400 hover:text-red-500 text-xs font-bold px-1.5" title="Supprimer">✕</button>
                    </div>
                    <!-- Résumé partagé visible par tout le monde -->
                    <div class="pl-6">
                        <textarea rows="2" onblur="updateObjectiveSummary(${index}, this.value)" placeholder="Chacun peut ajouter ou compléter un résumé ici..." class="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500">${obj.summary || ''}</textarea>
                    </div>
                </div>
            `;
        });
    }

    // Fichiers upload externe
    const filesList = document.getElementById('shared-files-list');
    filesList.innerHTML = '';
    const files = room.files || [];
    files.forEach((f, idx) => {
        filesList.innerHTML += `
            <div class="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
                <a href="${f.url.startsWith('http') ? f.url : 'https://' + f.url}" target="_blank" class="text-blue-600 hover:underline font-semibold truncate max-w-[85%]">🔗 ${f.title}</a>
                <button onclick="removeSharedFile(${idx})" class="text-slate-400 hover:text-red-500 text-[11px]">✕</button>
            </div>
        `;
    });
}

window.setEnergy = async function(status) {
    if (!activeRoomId) return;
    roomsData[activeRoomId].energy = status;
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
}

window.saveRoomLocation = async function() {
    if (!activeRoomId) return;
    roomsData[activeRoomId].location = document.getElementById('room-location-input').value;
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
}

window.updateRoomLeader = async function() {
    if (!activeRoomId) return;
    roomsData[activeRoomId].leader = document.getElementById('room-leader-select').value;
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
}

window.saveRoomInstructions = async function() {
    if (!activeRoomId) return;
    roomsData[activeRoomId].instructions = document.getElementById('room-instructions').value;
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
}

window.addObjective = async function() {
    if (!activeRoomId) return;
    const input = document.getElementById('new-objective-input');
    const title = input.value.trim();
    if (!title) return;
    if (!roomsData[activeRoomId].objectives) roomsData[activeRoomId].objectives = [];
    roomsData[activeRoomId].objectives.push({ title, validated: false, validatedBy: "", summary: "" });
    input.value = '';
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    renderStudyRoomContent();
}

window.toggleObjectiveValidation = async function(index) {
    if (!activeRoomId) return;
    const obj = roomsData[activeRoomId].objectives[index];
    obj.validated = !obj.validated;
    obj.validatedBy = obj.validated ? (roomsData[activeRoomId].leader || "un membre du groupe") : "";
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    renderStudyRoomContent();
}

window.updateObjectiveSummary = async function(index, text) {
    if (!activeRoomId) return;
    roomsData[activeRoomId].objectives[index].summary = text;
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
}

window.deleteObjective = async function(index) {
    if (!activeRoomId) return;
    roomsData[activeRoomId].objectives.splice(index, 1);
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    renderStudyRoomContent();
}

window.addSharedFile = async function() {
    if (!activeRoomId) return;
    const titleInput = document.getElementById('file-title-input');
    const urlInput = document.getElementById('file-url-input');
    const title = titleInput.value.trim();
    const url = urlInput.value.trim();
    if (!title || !url) return;
    if (!roomsData[activeRoomId].files) roomsData[activeRoomId].files = [];
    roomsData[activeRoomId].files.push({ title, url });
    titleInput.value = '';
    urlInput.value = '';
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    renderStudyRoomContent();
}

window.removeSharedFile = async function(index) {
    if (!activeRoomId) return;
    roomsData[activeRoomId].files.splice(index, 1);
    await setDoc(doc(db, "study_rooms", activeRoomId), roomsData[activeRoomId]);
    renderStudyRoomContent();
}

function resetRoomTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    isBreakMode = false;
    remainingSeconds = 7200;
    studiedSeconds = 0;
    breakAlertShownForHour = false;
    document.getElementById('break-alert-banner').classList.add('hidden');
    document.getElementById('btn-start-timer').textContent = "▶ Démarrer";
    document.getElementById('timer-status-badge').textContent = "Prêt (2h00)";
    updateTimerDisplay();
}

window.toggleSessionTimer = function() {
    const btn = document.getElementById('btn-start-timer');
    if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        btn.textContent = "▶ Reprendre";
    } else {
        isTimerRunning = true;
        btn.textContent = "⏸ Pause";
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
                alert("Temps écoulé !");
            }
        }, 1000);
    }
}

window.triggerBreakPrompt = function() { document.getElementById('break-alert-banner').classList.remove('hidden'); }
window.acceptBreak = function() { document.getElementById('break-alert-banner').classList.add('hidden'); isBreakMode = true; remainingSeconds = 900; if (!isTimerRunning) toggleSessionTimer(); }
window.declineBreak = function() { document.getElementById('break-alert-banner').classList.add('hidden'); isBreakMode = false; }

function updateTimerDisplay() {
    const hrs = Math.floor(remainingSeconds / 3600);
    const mins = Math.floor((remainingSeconds % 3600) / 60);
    const secs = remainingSeconds % 60;
    document.getElementById('timer-display').textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

window.finishAndArchiveSession = async function() {
    if (!activeRoomId || !roomsData[activeRoomId]) return;
    const room = roomsData[activeRoomId];
    const objectives = room.objectives || [];
    if (objectives.length === 0) {
        alert("Ajoutez au moins un objectif avant de clôturer.");
        return;
    }

    const validatedObjectives = objectives.filter(o => o.validated);
    let autoGlobalSummary = `Session dirigée par ${room.leader || 'le groupe'} (${room.jour} • ${room.horaireLabel}). Lieu : ${room.location || 'Non défini'}. ${validatedObjectives.length}/${objectives.length} objectifs validés.`;

    const archiveEntry = {
        jour: room.jour, slotId: room.slotId, horaireLabel: room.horaireLabel,
        leader: room.leader || "—", location: room.location || "—",
        participants: activeRoomMeta?.participants || [],
        objectives: objectives, validatedCount: validatedObjectives.length,
        totalCount: objectives.length, autoGlobalSummary, files: room.files || [],
        dateStr: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now()
    };

    await addDoc(collection(db, "sessions_archives"), archiveEntry);
    alert("✅ Session archivée avec succès pour toute la classe !");
    closeStudyRoom();
    switchTab(4);
}

function renderArchivesTab() {
    const container = document.getElementById('archives-container');
    document.getElementById('archives-count').textContent = `${archivesList.length} session(s)`;
    container.innerHTML = '';
    if (archivesList.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 italic">Aucune archive disponible.</p>`;
        return;
    }
    archivesList.forEach(arch => {
        container.innerHTML += `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="flex justify-between items-center border-b pb-2">
                    <span class="text-xs font-bold text-indigo-600">${arch.dateStr}</span>
                    <span class="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">${arch.validatedCount}/${arch.totalCount} validés</span>
                </div>
                <h4 class="text-sm font-extrabold text-slate-900">${arch.jour} (Slot #${arch.slotId}) — Lieu : ${arch.location}</h4>
                <p class="text-xs text-indigo-950 font-medium bg-indigo-50 p-2.5 rounded-xl">🤖 ${arch.autoGlobalSummary}</p>
            </div>
        `;
    });
}

function renderMembersTab() {
    const container = document.getElementById('members-list-container');
    container.innerHTML = '';
    donneesMembres.forEach(m => {
        container.innerHTML += `<div class="flex justify-between items-center p-3 bg-slate-50 rounded-xl border text-xs font-bold"><span>${m.nom}</span><span>${m.jours.length} jours</span></div>`;
    });
}

function renderMatrixTab() {
    const container = document.getElementById('matrix-container');
    let html = `<table class="w-full text-xs text-left border-collapse"><thead><tr class="border-b bg-slate-50"><th class="p-2">Membre</th>`;
    joursSemaineFr.forEach(j => html += `<th class="p-2">${j}</th>`);
    html += `</tr></thead><tbody>`;
    donneesMembres.forEach(m => {
        html += `<tr class="border-b"><td class="p-2 font-bold">${m.nom}</td>`;
        joursSemaineFr.forEach(j => html += `<td class="p-2 text-center">${m.jours.includes(j) || m.role === 'admin' ? '✅' : '—'}</td>`);
        html += `</tr>`;
    });
    container.innerHTML = html + `</tbody></table>`;
}

function setupModalForm() {
    const select = document.getElementById('modal-student-select');
    if (!select) return;
    select.innerHTML = '';
    donneesMembres.forEach(m => select.innerHTML += `<option value="${m.nom}">${m.nom}</option>`);

    const daysGrid = document.getElementById('modal-days-grid');
    daysGrid.innerHTML = '';
    joursSemaineFr.forEach(j => daysGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-jours" value="${j}" class="rounded text-emerald-600"><span>${j}</span></label>`);

    const slotsGrid = document.getElementById('modal-slots-grid');
    slotsGrid.innerHTML = '';
    horaires.forEach(h => slotsGrid.innerHTML += `<label class="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border"><input type="checkbox" name="modal-heures" value="${h.id}" class="rounded text-emerald-600"><span>#${h.id} (${h.labelFr})</span></label>`);

    loadStudentChoices();

    document.getElementById('student-form').onsubmit = async (e) => {
        e.preventDefault();
        const nom = select.value;
        const joursChoisis = Array.from(document.querySelectorAll('input[name="modal-jours"]:checked')).map(cb => cb.value);
        const heuresChoisies = Array.from(document.querySelectorAll('input[name="modal-heures"]:checked')).map(cb => parseInt(cb.value));
        const membre = donneesMembres.find(m => m.nom === nom);
        if (membre) {
            membre.jours = joursChoisis;
            membre.heures = heuresChoisies;
            await setDoc(doc(db, "etudiants", nom), membre);
            toggleEditModal();
            renderApp();
            alert("Disponibilités mises à jour !");
        }
    };
}

window.loadStudentChoices = function() {
    const select = document.getElementById('modal-student-select');
    if (!select) return;
    const nom = select.value;
    const membre = donneesMembres.find(m => m.nom === nom);
    if (membre) {
        document.querySelectorAll('input[name="modal-jours"]').forEach(cb => cb.checked = membre.jours.includes(cb.value));
        document.querySelectorAll('input[name="modal-heures"]').forEach(cb => cb.checked = membre.heures.includes(parseInt(cb.value)));
    }
}

window.toggleEditModal = function() { document.getElementById('edit-modal').classList.toggle('hidden'); document.getElementById('edit-modal').classList.toggle('flex'); }
window.openModal = function() { toggleEditModal(); }
window.inspectClasses = function() { alert("Application collaborative connectée à Firestore !"); }
window.exportSlack = function() { alert("Résumé exporté !"); }
window.resetData = function() { renderApp(); alert("Actualisé."); }
