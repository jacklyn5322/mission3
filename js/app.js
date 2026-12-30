import {
  tasks as initialTasks,
  scheduleDays,
  schedulePlaceholders,
  preMissionPlaceholders
} from "./data.js";
import { firebaseConfig, isFirebaseConfigured, appCheckSiteKey, isAppCheckConfigured } from "./firebase-config.js";
import { subscribePublicData } from "./services/public-data.js?v=15.10";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const TASK_STORAGE_KEY = "apdc-mission03-v10-task-progress-preview";
const VALID_STATUSES = ["todo", "in_progress", "done"];

let tasks = isFirebaseConfigured() ? [] : [...initialTasks];
let selectedFilter = "all";
let selectedTaskView = "all";
let selectedProjectId = "";
let selectedPersonId = "";
let selectedHighlightName = "";
let liveScheduleItems = [];
let liveMembers = [];
let taskStates = Object.fromEntries(tasks.map(task => [task.id, "in_progress"]));
let tasksLoaded = !isFirebaseConfigured();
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
  return status === "done" ? "COMPLETED" : "IN PROGRESS";
}

function getNextAction(status) {
  return status === "done" ? "Mark incomplete" : "Mark complete";
}

function renderTaskStats() {
  const values = Object.values(taskStates);
  const done = values.filter(value => value === "done").length;
  const active = values.filter(value => value !== "done").length;
  const total = tasks.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  $("#taskSummaryDone").textContent = String(done);
  $("#taskSummaryActive").textContent = String(active);
  $("#taskSummaryBar").style.width = `${percent}%`;
  $("#taskSummaryText").textContent = `${percent}% complete`;
  $("#filterAllCount").textContent = String(total);
}

function renderTasks() {
  if (isFirebaseConfigured() && !tasksLoaded) return;
  const root = $("#taskList");
  const viewTasks = tasks.filter(task => {
    const status = taskStates[task.id] === "done" ? "done" : "in_progress";
    return selectedFilter === "all" || status === selectedFilter;
  });
  const renderCard = task => {
    const status = taskStates[task.id] === "done" ? "done" : "in_progress";
    const index = tasks.indexOf(task) + 1;
    const linked = liveScheduleItems.find(item => item.id === task.scheduleId);
    const projectTitle = linked?.title || "General tasks";
    const owners = task.ownerNames?.length ? task.ownerNames : (task.ownerMemberIds || []).map(id => liveMembers.find(m => m.id === id)?.fullName).filter(Boolean);
    return `<article class="task-card ${status === "done" ? "done" : ""}" data-task-card="${escapeHtml(task.id)}">
      <div class="task-card-head"><span class="task-index">${String(index).padStart(2, "0")}</span><span class="task-status ${status}">${getStatusLabel(status)}</span></div>
      <div class="task-copy"><h3>${escapeHtml(task.title || "Untitled task")}</h3><p>${escapeHtml(task.description || "Task details will be added by the organiser.")}</p></div>
      <div class="task-project-label">${escapeHtml(task.projectDate || linked?.date || "Date TBC")} · ${escapeHtml(projectTitle)}</div>
      <div class="task-footer"><div class="task-owner"><small>ASSIGNED LEAD</small><strong>${escapeHtml(owners.join(", ") || task.owner || "To be assigned")}</strong></div><button type="button" class="task-action" data-cycle-task="${escapeHtml(task.id)}">${getNextAction(status)} <span aria-hidden="true">→</span></button></div>
    </article>`;
  };
  let markup = "";
  if (selectedTaskView === "project" || selectedTaskView === "person") {
    const groups = new Map();
    for (const task of viewTasks) {
      let keys;
      if (selectedTaskView === "project") {
        const linked = liveScheduleItems.find(item => item.id === task.scheduleId);
        keys = [linked?.title || "General tasks"];
      } else {
        const names = task.ownerNames?.length ? task.ownerNames : (task.ownerMemberIds || []).map(id => liveMembers.find(m => m.id === id)?.fullName).filter(Boolean);
        keys = names.length ? names : ["Unassigned"];
      }
      for (const name of keys) {
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(task);
      }
    }
    markup = [...groups.entries()].map(([name, items]) => {
      const projectOwners = selectedTaskView === "project"
        ? [...new Set(items.flatMap(task => {
            const owners = task.ownerNames?.length
              ? task.ownerNames
              : (task.ownerMemberIds || []).map(id => liveMembers.find(m => m.id === id)?.fullName).filter(Boolean);
            return owners.length ? owners : (task.owner ? [task.owner] : []);
          }))]
        : [];

      return `
      <article class="task-group-card">
        <header class="task-group-heading">
          <div class="task-group-title">
            <h3>${escapeHtml(name)}</h3>
            ${selectedTaskView === "project" ? `<div class="task-project-owners">${projectOwners.map(owner => `<span>${escapeHtml(owner)}</span>`).join("")}</div>` : ""}
          </div>
          <span>${items.length} TASK${items.length === 1 ? "" : "S"}</span>
        </header>
        <ul class="task-group-list">${items.map(task => {
          const status = taskStates[task.id] === "done" ? "done" : "in_progress";
          const owners = task.ownerNames?.length
            ? task.ownerNames
            : (task.ownerMemberIds || []).map(id => liveMembers.find(m => m.id === id)?.fullName).filter(Boolean);
          const ownerLabel = owners.join(", ") || task.owner || "To be assigned";
          return `<li class="task-list-row"><div><strong>${escapeHtml(task.title || "Untitled task")}</strong><p>${escapeHtml(task.description || "")}</p>${selectedTaskView === "project" ? `<small class="task-row-owner">ASSIGNED LEAD · ${escapeHtml(ownerLabel)}</small><br>` : ""}<span class="task-status ${status}">${getStatusLabel(status)}</span></div><button type="button" class="task-action" data-cycle-task="${escapeHtml(task.id)}">${getNextAction(status)} →</button></li>`;
        }).join("")}</ul>
      </article>`;
    }).join("");
  } else {
    markup = `<div class="task-grid">${viewTasks.map(renderCard).join("")}</div>`;
  }
  root.innerHTML = markup || `<div class="empty-filter">There are no tasks in this progress category yet.</div>`;
  $$("[data-cycle-task]", root).forEach(button => button.addEventListener("click", () => changeTaskStatus(button.dataset.cycleTask)));
  renderTaskStats();
}

async function changeTaskStatus(taskId) {
  const task = tasks.find(item => item.id === taskId);
  if (!task) return;

  const previous = taskStates[taskId] === "done" ? "done" : "in_progress";
  const next = previous === "done" ? "in_progress" : "done";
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

  if (isFirebaseConfigured()) {
    document.dispatchEvent(new CustomEvent("programme-day-change", {
      detail: { dayId: selectedDay.id }
    }));
    return;
  }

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
  $("#programmePersonSelect")?.addEventListener("change", event => { selectedHighlightName=event.target.value; document.documentElement.dataset.programmePerson=selectedHighlightName; document.dispatchEvent(new CustomEvent("programme-person-change",{detail:{personId:selectedHighlightName}})); });
}

function refreshTaskViewOptions(){
  const project=$('#taskProjectFilter'),person=$('#taskPersonFilter'),highlight=$('#programmePersonSelect');
  if(project){const keep=selectedProjectId;project.innerHTML='<option value="">All projects</option>'+liveScheduleItems.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.date||'')} · ${escapeHtml(item.title||'Untitled project')}</option>`).join('');project.value=keep;}
  if(person){const keep=selectedPersonId;person.innerHTML='<option value="">All team members</option>'+liveMembers.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.fullName||item.id)}</option>`).join('');person.value=keep;}
  if(highlight){const keep=selectedHighlightName;highlight.innerHTML='<option value="">Select your name</option>'+liveMembers.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.fullName||item.id)}</option>`).join('');highlight.value=keep;}
}
function setupTaskViews(){
  $$('[data-task-view]').forEach(button=>{button.classList.toggle('active',button.dataset.taskView===selectedTaskView);button.setAttribute('aria-pressed',String(button.dataset.taskView===selectedTaskView));button.addEventListener('click',()=>{selectedTaskView=button.dataset.taskView;$$('[data-task-view]').forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));});renderTasks();});});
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


function setupPageNavigation() {
  const nav = $("#primaryNav");
  if (!nav) return;
  const links = $$('a[data-page-view]', nav);
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const mobileQuery = window.matchMedia('(max-width: 620px)');
  let activeMobileView = 'schedule';

  const activate = id => {
    activeMobileView = id;
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      link.setAttribute('aria-current', link.getAttribute('href') === `#${id}` ? 'page' : 'false');
    });
  };

  const showMobileView = id => {
    if (!sections.some(section => section.id === id)) return;
    activeMobileView = id;
    document.body.classList.add('mobile-page-tabs');
    sections.forEach(section => {
      section.hidden = section.id !== id;
    });
    activate(id);
  };

  const syncViewportMode = () => {
    if (mobileQuery.matches) {
      const hashId = window.location.hash.slice(1);
      const initialId = sections.some(section => section.id === hashId) ? hashId : activeMobileView;
      showMobileView(initialId);
    } else {
      document.body.classList.remove('mobile-page-tabs');
      sections.forEach(section => { section.hidden = false; });
      activate(activeMobileView);
    }
  };

  links.forEach(link => link.addEventListener('click', event => {
    if (!mobileQuery.matches) {
      activate(link.dataset.pageView);
      return;
    }
    event.preventDefault();
    const currentScrollY = window.scrollY;
    showMobileView(link.dataset.pageView);
    requestAnimationFrame(() => window.scrollTo(0, currentScrollY));
  }));

  // Keep existing in-page calls to a section working on mobile, but switch the
  // visible panel instead of allowing the browser to jump to an anchor.
  document.addEventListener('click', event => {
    if (!mobileQuery.matches) return;
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || nav.contains(anchor)) return;
    const targetId = anchor.getAttribute('href').slice(1);
    if (!sections.some(section => section.id === targetId)) return;
    event.preventDefault();
    const currentScrollY = window.scrollY;
    showMobileView(targetId);
    requestAnimationFrame(() => window.scrollTo(0, currentScrollY));
  });

  syncViewportMode();
  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', syncViewportMode);
  else mobileQuery.addListener(syncViewportMode);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (mobileQuery.matches) return;
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (visible) activate(visible.target.id);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, .15, .35, .6] });
    sections.forEach(section => observer.observe(section));
  }
}

function updateCountdown() {
  const label = $("#missionCountdown"); if (!label) return;
  // Mission time zone: Asia/Vientiane (UTC+7). Countdown targets 00:00 on 12 March 2027.
  const start = new Date('2027-03-12T00:00:00+07:00');
  const end = new Date('2027-03-16T00:00:00+07:00');
  const now = new Date();
  const remaining = start.getTime() - now.getTime();
  if (remaining > 0) {
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    label.innerHTML = `<span class="countdown-caption">MISSION 3 BEGINS IN</span><span class="countdown-units"><strong>${days}<small>DAYS</small></strong><strong>${String(hours).padStart(2,'0')}<small>HRS</small></strong><strong>${String(minutes).padStart(2,'0')}<small>MIN</small></strong><strong>${String(seconds).padStart(2,'0')}<small>SEC</small></strong></span>`;
  } else if (now < end) {
    label.textContent = 'MISSION 3 IS NOW IN PROGRESS';
  } else {
    label.textContent = 'MISSION 3 HAS CONCLUDED';
  }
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
    // Local preview is isolated from production: it uses a demo project plus local Auth/Firestore emulators.
    const localPreview = (['localhost','127.0.0.1'].includes(location.hostname) || location.hostname.endsWith('.cloudshell.dev'));
    const activeConfig = localPreview ? {...firebaseConfig,projectId:'demo-mission3',authDomain:'demo-mission3.firebaseapp.com'} : firebaseConfig;
    const app = appModule.initializeApp(activeConfig, "mission3-public");
    if (isAppCheckConfigured()) {
      appCheckModule.initializeAppCheck(app, { provider: new appCheckModule.ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    }
    const auth = authModule.getAuth(app);
    if(localPreview) authModule.connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings:true});
    const credential = auth.currentUser
      ? { user: auth.currentUser }
      : await authModule.signInAnonymously(auth);

    anonymousUser = credential.user;
    firebaseDb = firestoreModule.getFirestore(app);
    if(localPreview) firestoreModule.connectFirestoreEmulator(firebaseDb, '127.0.0.1', 8080);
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
        tasksLoaded = true;
        const liveTasks = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        tasks = liveTasks.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        taskStates = Object.fromEntries(tasks.map(task => [task.id, taskStates[task.id] === "done" ? "done" : "in_progress"]));
        renderTasks();
      },
      error => console.error("Task definitions listener failed:", error)
    );
    setConnectionLabel("FIREBASE SYNC", "Connected. Shared team task progress syncs through Firebase.");

    firestoreModule.onSnapshot(firestoreModule.collection(firebaseDb, "taskProgress"), snapshot => {
      taskStates = Object.fromEntries(tasks.map(task => [task.id, "in_progress"]));
      snapshot.forEach(documentSnapshot => {
        const record = documentSnapshot.data();
        if (tasks.some(task => task.id === documentSnapshot.id) && VALID_STATUSES.includes(record.status)) {
          taskStates[documentSnapshot.id] = record.status === "done" ? "done" : "in_progress";
        }
      });
      renderTasks();
    }, error => {
      console.error("Task progress listener failed:", error);
      showToast("Shared task progress could not be loaded. Check Firestore rules.");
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
    savedTasks[task.id] === "done" ? "done" : "in_progress"
  ]));

  setupScheduleTabs();
  setupFilters();
  setupTaskViews();
  setupMobileNavigation();
  setupPageNavigation();
  renderTasks();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  connectFirebase();
}

initialise();
