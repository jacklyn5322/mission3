import {
  tasks as initialTasks,
  checklistGroups,
  scheduleDays,
  schedulePlaceholders,
  preMissionPlaceholders
} from "./data.js";
import { firebaseConfig, isFirebaseConfigured, appCheckSiteKey, isAppCheckConfigured } from "./firebase-config.js";
import { subscribePublicData } from "./services/public-data.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const TASK_STORAGE_KEY = "apdc-mission03-v10-task-progress-preview";
const CHECKLIST_STORAGE_KEY = "apdc-mission03-v10-personal-checklist-preview";
const VALID_STATUSES = ["todo", "in_progress", "done"];

let tasks = [...initialTasks];
let selectedFilter = "all";
let selectedTaskView = "all";
let selectedProjectId = "";
let selectedPersonId = "";
let liveScheduleItems = [];
let liveMembers = [];
let taskStates = Object.fromEntries(tasks.map(task => [task.id, "todo"]));
let completedChecklistItems = [];
let firebaseDb = null;
let anonymousUser = null;
let firebaseModules = null;
let firebaseConnected = false;
let toastTimeout = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn(`Unable to read local data for ${key}`, error);
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Unable to save local data for ${key}`, error);
    showToast("This browser could not save the latest change.");
  }
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function setConnectionLabel(text, description = "") {
  const label = $("#connectionLabel");
  if (!label) return;
  label.textContent = text;
  label.parentElement.title = description;
  label.parentElement.classList.toggle("is-connected", text === "FIREBASE SYNC");
}

function getStatusLabel(status) {
  if (status === "done") return "COMPLETED";
  if (status === "in_progress") return "IN PROGRESS";
  return "NOT STARTED";
}

function getNextAction(status) {
  if (status === "todo") return "Start task";
  if (status === "in_progress") return "Mark complete";
  return "Reopen task";
}

function renderTaskStats() {
  const values = Object.values(taskStates);
  const done = values.filter(value => value === "done").length;
  const active = values.filter(value => value === "in_progress").length;
  const total = tasks.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  $("#taskSummaryDone").textContent = String(done);
  $("#taskSummaryActive").textContent = String(active);
  $("#taskSummaryTodo").textContent = String(total - done - active);
  $("#taskSummaryBar").style.width = `${percent}%`;
  $("#taskSummaryText").textContent = `${percent}% complete`;
  $("#filterAllCount").textContent = String(total);
}

function renderTasks() {
  const root = $("#taskList");
  let viewTasks = tasks;
  if(selectedTaskView==="project" && selectedProjectId) viewTasks=viewTasks.filter(task=>task.scheduleId===selectedProjectId);
  if(selectedTaskView==="person" && selectedPersonId) viewTasks=viewTasks.filter(task=>(task.ownerMemberIds||[]).includes(selectedPersonId));
  const filteredTasks = viewTasks.filter(task => {
    const status = taskStates[task.id] || "todo";
    return selectedFilter === "all" || status === selectedFilter;
  });

  const renderCard = task => {
    const status = taskStates[task.id] || "todo";
    const index = tasks.indexOf(task) + 1;
    const linkedProject = liveScheduleItems.find(item=>item.id===task.scheduleId);
    const projectTitle = task.projectTitle || linkedProject?.title || "";
    const projectDate = task.projectDate || linkedProject?.date || "";
    return `<article class="task-card ${status === "done" ? "done" : ""}" data-task-card="${escapeHtml(task.id)}">
      <div class="task-card-head"><span class="task-index">${String(index).padStart(2, "0")}</span><span class="task-status ${status}">${getStatusLabel(status)}</span></div>
      <div class="task-copy"><h3>${escapeHtml(task.title)}</h3><p>${escapeHtml(task.description)}</p></div>
      ${projectTitle?`<div class="task-project-label">${escapeHtml(projectDate)} · ${escapeHtml(projectTitle)}</div>`:""}
      <div class="task-footer"><div class="task-owner"><small>ASSIGNED LEAD</small><strong>${escapeHtml((task.ownerNames||[]).join(", ") || task.owner || "To be assigned")}</strong></div>
      <button type="button" class="task-action" data-cycle-task="${escapeHtml(task.id)}">${getNextAction(status)} <span aria-hidden="true">→</span></button></div>
    </article>`;
  };
  let taskMarkup='';
  if(selectedTaskView==='project' && !selectedProjectId){
    const groups=new Map();
    for(const task of filteredTasks){const linked=liveScheduleItems.find(item=>item.id===task.scheduleId);const label=task.projectTitle||linked?.title||'General tasks';if(!groups.has(label))groups.set(label,[]);groups.get(label).push(task);}
    taskMarkup=[...groups.entries()].map(([label,items])=>`<section class="task-category-group"><h3>${escapeHtml(label)}</h3><div class="task-grid-inner">${items.map(renderCard).join('')}</div></section>`).join('');
  }else if(selectedTaskView==='person' && !selectedPersonId){
    const groups=new Map();
    for(const task of filteredTasks){const names=task.ownerNames?.length?task.ownerNames:['Unassigned'];for(const name of names){if(!groups.has(name))groups.set(name,[]);groups.get(name).push(task);}}
    taskMarkup=[...groups.entries()].map(([label,items])=>`<section class="task-category-group"><h3>${escapeHtml(label)}</h3><div class="task-grid-inner">${items.map(renderCard).join('')}</div></section>`).join('');
  }else taskMarkup=filteredTasks.map(renderCard).join('');
  root.innerHTML=taskMarkup||`<div class="empty-filter">There are no tasks in this progress category yet.</div>`;

  $$('[data-cycle-task]', root).forEach(button => {
    button.addEventListener("click", () => changeTaskStatus(button.dataset.cycleTask));
  });
  renderTaskStats();
}

async function changeTaskStatus(taskId) {
  const task = tasks.find(item => item.id === taskId);
  if (!task) return;

  const previous = taskStates[taskId] || "todo";
  const next = previous === "todo" ? "in_progress" : previous === "in_progress" ? "done" : "todo";
  taskStates[taskId] = next;
  renderTasks();

  if (!firebaseConnected || !firebaseDb || !firebaseModules) {
    if (!isFirebaseConfigured()) { saveLocal(TASK_STORAGE_KEY, taskStates); showToast("Preview only: saved in this browser."); }
    else { taskStates[taskId] = previous; renderTasks(); showToast("Firebase is not connected. This change was not saved."); }
    return;
  }

  try {
    const taskRef = firebaseModules.doc(firebaseDb, "taskProgress", taskId);
    await firebaseModules.setDoc(taskRef, {
      status: next,
      updatedAt: firebaseModules.serverTimestamp()
    }, { merge: true });
    showToast(`Progress updated: ${getStatusLabel(next).toLowerCase()}.`);
  } catch (error) {
    console.error("Task progress update failed:", error);
    taskStates[taskId] = previous;
    renderTasks();
    showToast("The update was not shared. Please check the connection and try again.");
  }
}

function renderSchedule(dayId = "1") {
  const selectedDay = scheduleDays.find(day => day.id === dayId) || scheduleDays[0];
  const isBeforeMission = selectedDay.id === "before";

  $$(".day-tab").forEach(tab => {
    const active = tab.dataset.day === selectedDay.id;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  const rows = isBeforeMission
    ? preMissionPlaceholders.map(item => `
      <tr>
        <td>${escapeHtml(item.date)}</td>
        <td>${escapeHtml(item.checkpoint)}</td>
        <td>${escapeHtml(item.details)}</td>
        <td>${escapeHtml(item.lead)}</td>
      </tr>`).join("")
    : schedulePlaceholders.map(item => `
      <tr>
        <td>${escapeHtml(item.time)}</td>
        <td>${escapeHtml(item.item)}</td>
        <td>${escapeHtml(item.details)}</td>
        <td>${escapeHtml(item.venue)}<br><strong>${escapeHtml(item.lead)}</strong></td>
      </tr>`).join("");

  const mobileScheduleCards = isBeforeMission
    ? preMissionPlaceholders.map(item => `
      <article class="schedule-mobile-card">
        <div class="schedule-mobile-time">${escapeHtml(item.date)}</div>
        <h5>${escapeHtml(item.checkpoint)}</h5>
        <p>${escapeHtml(item.details)}</p>
        <div class="schedule-mobile-meta"><span>RESPONSIBLE LEAD</span><strong>${escapeHtml(item.lead)}</strong></div>
      </article>`).join("")
    : schedulePlaceholders.map(item => `
      <article class="schedule-mobile-card">
        <div class="schedule-mobile-time">${escapeHtml(item.time)}</div>
        <h5>${escapeHtml(item.item)}</h5>
        <p>${escapeHtml(item.details)}</p>
        <div class="schedule-mobile-meta"><span>VENUE</span><strong>${escapeHtml(item.venue)}</strong></div>
        <div class="schedule-mobile-meta"><span>LEAD</span><strong>${escapeHtml(item.lead)}</strong></div>
      </article>`).join("");

  $("#scheduleContent").innerHTML = `
    <div class="programme-day-heading">
      <div>
        <p class="day-overline">${isBeforeMission ? "PRE-DEPARTURE PREPARATION" : `${selectedDay.label.toUpperCase()} · ${selectedDay.weekday}`}</p>
        <h3>${escapeHtml(selectedDay.heading)}</h3>
        <p>${escapeHtml(selectedDay.intro)}</p>
      </div>
      <div class="schedule-stamp"><strong>${escapeHtml(selectedDay.date)}</strong><span>${isBeforeMission ? "PREPARATION" : selectedDay.weekday}</span></div>
    </div>
    <div class="flow-heading">
      <div><h4>${isBeforeMission ? "Readiness checkpoints" : "Detailed programme flow"}</h4><p>${isBeforeMission ? "Dates, actions and people responsible" : "Expand each main activity into its working sequence"}</p></div>
      <span class="flow-state">${isBeforeMission ? "TARGETS TO BE SET" : "DETAILS AWAITING CONFIRMATION"}</span>
    </div>
    <div class="flow-table-wrap">
      <table class="flow-table">
        <thead><tr><th>${isBeforeMission ? "TARGET DATE" : "TIME"}</th><th>${isBeforeMission ? "CHECKPOINT" : "MAIN ITEM"}</th><th>DETAILED STEPS / NOTES</th><th>${isBeforeMission ? "RESPONSIBLE LEAD" : "VENUE / LEAD"}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="schedule-mobile-list">${mobileScheduleCards}</div>
    <p class="flow-note"><span>i</span><span>This is a planning template. Session names, times, venues and assigned leads will be filled in when the mission programme is approved.</span></p>`;
}

function setupScheduleTabs() {
  $$(".day-tab").forEach((tab, index, tabs) => {
    tab.addEventListener("click", () => renderSchedule(tab.dataset.day));
    tab.addEventListener("keydown", event => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let targetIndex = index;
      if (event.key === "ArrowRight") targetIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") targetIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") targetIndex = 0;
      if (event.key === "End") targetIndex = tabs.length - 1;
      tabs[targetIndex].focus();
      renderSchedule(tabs[targetIndex].dataset.day);
    });
  });
  renderSchedule("1");
}

function renderChecklist() {
  const root = $("#checklistGroups");
  let total = 0;
  let complete = 0;

  root.innerHTML = checklistGroups.map(group => {
    const count = group.items.filter(item => completedChecklistItems.includes(item.id)).length;
    const itemMarkup = group.items.map(item => {
      total += 1;
      const checked = completedChecklistItems.includes(item.id);
      if (checked) complete += 1;
      return `<label class="check-item"><input type="checkbox" data-check-item="${escapeHtml(item.id)}" ${checked ? "checked" : ""}><span>${escapeHtml(item.text)}</span></label>`;
    }).join("");
    return `<section class="check-group"><h3>${escapeHtml(group.title)} <span>${count}/${group.items.length}</span></h3>${itemMarkup}</section>`;
  }).join("");

  $$('[data-check-item]', root).forEach(input => {
    input.addEventListener("change", () => updateChecklist(input.dataset.checkItem, input.checked));
  });

  const percent = total ? Math.round((complete / total) * 100) : 0;
  $("#checklistPercent").textContent = `${percent}%`;
  $("#checklistRing").style.background = `conic-gradient(var(--jci-blue) ${percent * 3.6}deg, #e4eaf0 0deg)`;
  $("#checklistProgressTitle").textContent = percent === 100
    ? "Your preparation list is complete."
    : percent >= 60 ? "Good progress. Keep it moving."
      : percent > 0 ? "You're making a start."
        : "Start with the essentials.";
  $("#checklistProgressCopy").textContent = `${complete} of ${total} items checked on this browser.`;
}

async function updateChecklist(itemId, isChecked) {
  const isKnown = checklistGroups.some(group => group.items.some(item => item.id === itemId));
  if (!isKnown) return;

  const previous = [...completedChecklistItems];
  completedChecklistItems = isChecked
    ? [...new Set([...completedChecklistItems, itemId])]
    : completedChecklistItems.filter(item => item !== itemId);
  renderChecklist();

  if (firebaseConnected && firebaseDb && anonymousUser && firebaseModules) {
    try {
      await firebaseModules.setDoc(firebaseModules.doc(firebaseDb, "personalChecklists", anonymousUser.uid), {
        completed: completedChecklistItems,
        updatedAt: firebaseModules.serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error("Checklist sync failed:", error);
      completedChecklistItems = previous;
      renderChecklist();
      showToast("Your checklist could not be synced. Please try again.");
    }
  } else if (!isFirebaseConfigured()) {
    saveLocal(CHECKLIST_STORAGE_KEY, completedChecklistItems);
  } else {
    completedChecklistItems = previous; renderChecklist(); showToast("Firebase is not connected. This change was not saved.");
  }
}

function refreshTaskViewOptions(){
  const project=$('#taskProjectFilter'),person=$('#taskPersonFilter');
  if(project){const keep=selectedProjectId;project.innerHTML='<option value="">All projects</option>'+liveScheduleItems.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.date||'')} · ${escapeHtml(item.title||'Untitled project')}</option>`).join('');project.value=keep;}
  if(person){const keep=selectedPersonId;person.innerHTML='<option value="">All team members</option>'+liveMembers.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.fullName||item.id)}</option>`).join('');person.value=keep;}
}
function setupTaskViews(){
  $$('[data-task-view]').forEach(button=>button.addEventListener('click',()=>{
    selectedTaskView=button.dataset.taskView;
    $$('[data-task-view]').forEach(tab=>tab.classList.toggle('active',tab===button));
    $('#taskProjectSelector').hidden=selectedTaskView!=='project';
    $('#taskPersonSelector').hidden=selectedTaskView!=='person';
    renderTasks();
  }));
  $('#taskProjectFilter')?.addEventListener('change',event=>{selectedProjectId=event.target.value;renderTasks();});
  $('#taskPersonFilter')?.addEventListener('change',event=>{selectedPersonId=event.target.value;renderTasks();});
  refreshTaskViewOptions();
}
function setupFilters() {
  $$(".filter-tab").forEach(button => {
    button.addEventListener("click", () => {
      selectedFilter = button.dataset.filter;
      $$(".filter-tab").forEach(tab => tab.classList.toggle("active", tab === button));
      renderTasks();
    });
  });
}

function setupMobileNavigation() {
  const toggle = $("#mobileNavToggle");
  const nav = $("#primaryNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.innerHTML = isOpen ? 'Close <span aria-hidden="true">×</span>' : 'Menu <span aria-hidden="true">☰</span>';
  });
  $$('a[href^="#"]', nav).forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = 'Menu <span aria-hidden="true">☰</span>';
  }));
}

function setupChecklistReset() {
  $("#resetChecklist").addEventListener("click", async () => {
    if (!window.confirm("Clear the personal checklist on this browser?")) return;
    const previous = [...completedChecklistItems];
    completedChecklistItems = [];
    renderChecklist();

    if (firebaseConnected && firebaseDb && anonymousUser && firebaseModules) {
      try {
        await firebaseModules.setDoc(firebaseModules.doc(firebaseDb, "personalChecklists", anonymousUser.uid), {
          completed: [],
          updatedAt: firebaseModules.serverTimestamp()
        }, { merge: true });
      } catch (error) {
        console.error("Checklist reset failed:", error);
        completedChecklistItems = previous;
        renderChecklist();
        showToast("The checklist could not be reset. Please try again.");
        return;
      }
    } else if (!isFirebaseConfigured()) {
      saveLocal(CHECKLIST_STORAGE_KEY, []);
    } else {
      completedChecklistItems = previous; renderChecklist(); showToast("Firebase is not connected. The checklist was not reset."); return;
    }
    showToast("Your checklist has been reset.");
  });
}

function updateCountdown() {
  const target = new Date("2027-03-12T00:00:00");
  const now = new Date();
  const days = Math.ceil((target.getTime() - now.getTime()) / 86400000);
  const label = $("#missionCountdown");
  if (!label) return;
  if (days > 1) label.textContent = `${days} days to go`;
  else if (days === 1) label.textContent = "1 day to go";
  else if (days === 0) label.textContent = "Starts today";
  else if (days >= -3) label.textContent = "Mission in progress";
  else label.textContent = "Mission dates passed";
}

async function connectFirebase() {
  if (!isFirebaseConfigured()) {
    setConnectionLabel("LOCAL PREVIEW", "Firebase has not been configured. Changes stay in this browser.");
    return;
  }

  try {
    const [appModule, authModule, firestoreModule, appCheckModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js")
    ]);
    // Keep the public anonymous session separate from the admin Email/Password session.
    const app = appModule.initializeApp(firebaseConfig, "mission3-public");
    if (isAppCheckConfigured()) {
      appCheckModule.initializeAppCheck(app, { provider: new appCheckModule.ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    }
    const auth = authModule.getAuth(app);
    const credential = auth.currentUser
      ? { user: auth.currentUser }
      : await authModule.signInAnonymously(auth);

    anonymousUser = credential.user;
    firebaseDb = firestoreModule.getFirestore(app);
    firebaseModules = firestoreModule;
    firebaseConnected = true;
    subscribePublicData(firebaseDb, firestoreModule);
    firestoreModule.onSnapshot(firestoreModule.query(firestoreModule.collection(firebaseDb,"schedule"),firestoreModule.where("isPublished","==",true)),snapshot=>{
      liveScheduleItems=snapshot.docs.map(d=>({id:d.id,...d.data()}));
      refreshTaskViewOptions();
      renderTasks();
    },error=>console.warn("Schedule task links unavailable",error));
    firestoreModule.onSnapshot(firestoreModule.query(firestoreModule.collection(firebaseDb,"members"),firestoreModule.where("isPublished","==",true)),snapshot=>{
      liveMembers=snapshot.docs.map(d=>({id:d.id,...d.data()}));
      refreshTaskViewOptions();
    },error=>console.warn("Member task links unavailable",error));
    firestoreModule.onSnapshot(
      firestoreModule.query(firestoreModule.collection(firebaseDb, "tasks"), firestoreModule.where("isActive", "==", true)),
      snapshot => {
        const liveTasks = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        if (liveTasks.length) {
          tasks = liveTasks.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          for (const task of tasks) if (!VALID_STATUSES.includes(taskStates[task.id])) taskStates[task.id] = "todo";
          taskStates = Object.fromEntries(tasks.map(task => [task.id, taskStates[task.id] || "todo"]));
          renderTasks();
        }
      },
      error => console.error("Task definitions listener failed:", error)
    );
    setConnectionLabel("FIREBASE SYNC", "Connected. Shared task progress and personal checklist sync through Firebase.");

    firestoreModule.onSnapshot(firestoreModule.collection(firebaseDb, "taskProgress"), snapshot => {
      taskStates = Object.fromEntries(tasks.map(task => [task.id, "todo"]));
      snapshot.forEach(documentSnapshot => {
        const record = documentSnapshot.data();
        if (tasks.some(task => task.id === documentSnapshot.id) && VALID_STATUSES.includes(record.status)) {
          taskStates[documentSnapshot.id] = record.status;
        }
      });
      renderTasks();
    }, error => {
      console.error("Task progress listener failed:", error);
      showToast("Shared task progress could not be loaded. Check Firestore rules.");
    });

    firestoreModule.onSnapshot(firestoreModule.doc(firebaseDb, "personalChecklists", anonymousUser.uid), snapshot => {
      const record = snapshot.exists() ? snapshot.data() : {};
      const validIds = new Set(checklistGroups.flatMap(group => group.items.map(item => item.id)));
      completedChecklistItems = Array.isArray(record.completed)
        ? record.completed.filter(itemId => validIds.has(itemId))
        : [];
      renderChecklist();
    }, error => {
      console.error("Personal checklist listener failed:", error);
      showToast("Your personal checklist could not be loaded.");
    });
  } catch (error) {
    console.error("Firebase connection failed:", error);
    firebaseDb = null;
    anonymousUser = null;
    firebaseModules = null;
    firebaseConnected = false;
    setConnectionLabel("OFFLINE", "Firebase is configured but could not connect. Changes will not be saved locally.");
    showToast("Firebase is unavailable. Changes are temporarily disabled to protect shared data.");
  }
}

function initialise() {
  // Local preview data is used only when Firebase is not configured. It is never pushed to Firestore.
  const savedTasks = isFirebaseConfigured() ? {} : readLocal(TASK_STORAGE_KEY, {});
  taskStates = Object.fromEntries(tasks.map(task => [
    task.id,
    VALID_STATUSES.includes(savedTasks[task.id]) ? savedTasks[task.id] : "todo"
  ]));
  completedChecklistItems = isFirebaseConfigured() ? [] : readLocal(CHECKLIST_STORAGE_KEY, []);

  setupScheduleTabs();
  setupFilters();
  setupTaskViews();
  setupMobileNavigation();
  setupChecklistReset();
  renderTasks();
  renderChecklist();
  updateCountdown();
  connectFirebase();
}

initialise();
