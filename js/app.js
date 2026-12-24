import { tasks, checklistGroups, scheduleDays, schedulePlaceholders, preMissionPlaceholders } from "./data.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const TASK_STORAGE = "apdc-mission03-task-progress-v1";
const CHECK_STORAGE = "apdc-mission03-personal-checklist-v1";
let taskFilter = "all";
let taskStates = Object.fromEntries(tasks.map(task => [task.id, "todo"]));
let completedItems = [];
let db = null;
let authUser = null;
let firebaseMode = false;
let toastTimer = null;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key}`, error);
    return fallback;
  }
}

function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { console.warn(`Could not save ${key}`, error); }
}

function setConnectionLabel(mode, title) {
  const label = $("#connectionLabel");
  const pill = $(".status-pill");
  label.textContent = mode;
  pill.title = title;
  pill.classList.toggle("is-shared", mode === "FIREBASE SYNC");
}

function statusLabel(status) {
  return status === "done" ? "COMPLETED" : status === "in_progress" ? "UNDERWAY" : "NOT STARTED";
}

function nextStatusLabel(status) {
  return status === "todo" ? "Start task" : status === "in_progress" ? "Mark complete" : "Reopen task";
}

function renderTasks() {
  const list = $("#taskList");
  const filtered = tasks.filter(task => taskFilter === "all" || (taskStates[task.id] || "todo") === taskFilter);
  list.innerHTML = filtered.map((task, index) => {
    const status = taskStates[task.id] || "todo";
    const done = status === "done";
    return `<article class="task-card ${done ? "done" : ""}" data-task="${task.id}">
      <div class="task-card-head">
        <span class="task-index">${String(tasks.indexOf(task) + 1).padStart(2, "0")}</span>
        <span class="task-group-chip">${escapeHtml(task.group)}</span>
        <span class="task-status ${status}">${statusLabel(status)}</span>
      </div>
      <div class="task-copy">
        <h3 class="task-name">${escapeHtml(task.title)}</h3>
        <p class="task-description">${escapeHtml(task.description)}</p>
      </div>
      <div class="task-card-footer">
        <div class="task-owner"><small>LEAD</small><strong>${escapeHtml(task.owner)}</strong></div>
        <button class="task-progress-button" data-cycle-task="${task.id}" aria-label="${nextStatusLabel(status)}: ${escapeHtml(task.title)}">${nextStatusLabel(status)} <span>↗</span></button>
      </div>
    </article>`;
  }).join("") || `<div class="empty-filter">No actions match this filter.</div>`;
  $$('[data-cycle-task]', list).forEach(button => button.addEventListener("click", () => cycleTask(button.dataset.cycleTask)));
  renderTaskStats();
}

function renderTaskStats() {
  const done = Object.values(taskStates).filter(status => status === "done").length;
  const active = Object.values(taskStates).filter(status => status === "in_progress").length;
  const total = tasks.length;
  const percent = Math.round((done / total) * 100);
  const overallProgress = $("#overallProgress");
  const overallProgressBar = $("#overallProgressBar");
  const taskCountLabel = $("#taskCountLabel");
  if (overallProgress) overallProgress.innerHTML = `${percent}<span>%</span>`;
  if (overallProgressBar) overallProgressBar.style.width = `${percent}%`;
  if (taskCountLabel) taskCountLabel.textContent = `${done} / ${total} actions completed`;
  $("#taskSummaryDone").textContent = done;
  $("#taskSummaryActive").textContent = active;
  $("#taskSummaryTodo").textContent = total - done - active;
  $("#taskSummaryBar").style.width = `${percent}%`;
  $("#taskSummaryText").textContent = `${percent}% finished`;
  $("#filterAllCount").textContent = total;
}

async function cycleTask(taskId) {
  const current = taskStates[taskId] || "todo";
  const next = current === "todo" ? "in_progress" : current === "in_progress" ? "done" : "todo";
  taskStates[taskId] = next;
  renderTasks();
  if (firebaseMode && db) {
    try {
      const { doc, setDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");
      await setDoc(doc(db, "taskProgress", taskId), { status: next, updatedAt: serverTimestamp() }, { merge: true });
      showToast(`Progress changed to ${statusLabel(next).toLowerCase()} · visible to the team`);
    } catch (error) {
      console.error("Could not sync task progress", error);
      taskStates[taskId] = current;
      renderTasks();
      showToast("Update was not saved. Check the Firebase connection and rules.");
    }
  } else {
    writeLocal(TASK_STORAGE, taskStates);
    showToast("Saved on this browser only · team sync is not connected yet");
  }
}

function renderChecklist() {
  const root = $("#checklistGroups");
  let total = 0;
  let done = 0;
  root.innerHTML = checklistGroups.map(group => {
    const items = group.items.map(item => {
      total++;
      const checked = completedItems.includes(item.id);
      if (checked) done++;
      return `<label class="check-item"><input type="checkbox" data-check-item="${item.id}" ${checked ? "checked" : ""}><span>${escapeHtml(item.text)}</span></label>`;
    }).join("");
    const count = group.items.filter(item => completedItems.includes(item.id)).length;
    return `<section class="check-group"><h3>${escapeHtml(group.title)} <span>${count}/${group.items.length}</span></h3>${items}</section>`;
  }).join("");
  $$('[data-check-item]', root).forEach(input => input.addEventListener("change", () => toggleChecklistItem(input.dataset.checkItem, input.checked)));
  const percent = Math.round((done / total) * 100);
  $("#checklistPercent").textContent = `${percent}%`;
  $("#checklistRing").style.background = `conic-gradient(var(--lime) ${percent * 3.6}deg, rgba(255,255,255,.14) 0deg)`;
  $("#checklistProgressTitle").textContent = percent === 100 ? "All set for departure." : percent >= 50 ? "More than halfway there." : percent > 0 ? "A good start." : "Start with one item.";
  $("#checklistProgressCopy").textContent = `${done} of ${total} preparation points checked off on this browser.`;
}

async function toggleChecklistItem(itemId, checked) {
  const before = [...completedItems];
  completedItems = checked ? [...new Set([...completedItems, itemId])] : completedItems.filter(id => id !== itemId);
  renderChecklist();
  if (firebaseMode && db && authUser) {
    try {
      const { doc, setDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");
      await setDoc(doc(db, "personalChecklists", authUser.uid), { completed: completedItems, updatedAt: serverTimestamp() }, { merge: true });
    } catch (error) {
      console.error("Could not sync personal checklist", error);
      completedItems = before;
      renderChecklist();
      showToast("Checklist update was not saved. Please retry.");
    }
  } else {
    writeLocal(CHECK_STORAGE, completedItems);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character]);
}


function updateMissionCountdown() {
  const target = new Date("2027-03-12T00:00:00");
  const now = new Date();
  const days = Math.ceil((target.getTime() - now.getTime()) / 86400000);
  const label = $("#missionCountdown");
  if (!label) return;
  label.textContent = days > 1 ? `${days} days` : days === 1 ? "1 day" : days === 0 ? "Today" : "Mission underway";
}

function setupTaskFilters() {
  $$(".filter-tab").forEach(button => button.addEventListener("click", () => {
    taskFilter = button.dataset.filter;
    $$(".filter-tab").forEach(tab => tab.classList.toggle("active", tab === button));
    renderTasks();
  }));
}

function renderSchedule(dayId = "1") {
  const selected = scheduleDays.find(day => day.id === dayId) || scheduleDays[0];
  $$(".day-tab").forEach(tab => {
    const active = tab.dataset.day === selected.id;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const before = selected.id === "before";
  const rows = before
    ? preMissionPlaceholders.map(item => `<tr><td class="schedule-time">${escapeHtml(item.date)}</td><td><strong>${escapeHtml(item.checkpoint)}</strong></td><td>${escapeHtml(item.details)}</td><td>${escapeHtml(item.lead)}</td></tr>`).join("")
    : schedulePlaceholders.map(item => `<tr><td class="schedule-time">${escapeHtml(item.time)}</td><td><strong>${escapeHtml(item.item)}</strong></td><td>${escapeHtml(item.details)}</td><td>${escapeHtml(item.lead)}</td></tr>`).join("");

  const root = $("#scheduleContent");
  root.innerHTML = `
    <div class="schedule-day-heading">
      <div class="schedule-day-heading-copy">
        <span class="micro-label">${before ? "BEFORE THE MISSION" : `SELECTED DATE · ${selected.weekday}`}</span>
        <h3>${escapeHtml(selected.heading)}</h3>
        <p>${escapeHtml(selected.intro)}</p>
      </div>
      <div class="schedule-date-stamp"><strong>${escapeHtml(selected.date)}</strong><span>${before ? "READINESS" : selected.weekday}</span></div>
    </div>
    <div class="schedule-flow-heading">
      <div><span class="micro-label">DETAILED RUNNING ORDER</span><h4>${before ? "Preparation checkpoints" : "Daily flow & session details"}</h4></div>
      <span class="schedule-pending">${before ? "DEADLINES TO BE SET" : "AWAITING CONFIRMED PROGRAMME"}</span>
    </div>
    <div class="schedule-table-scroll">
      <table class="schedule-flow-table">
        <thead><tr><th>${before ? "TARGET DATE" : "TIME"}</th><th>${before ? "PREPARATION STEP" : "PROGRAMME ITEM"}</th><th>DETAILS & RUNNING NOTES</th><th>VENUE / LEAD</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="schedule-editor-note"><span>i</span><p>These are planning placeholders, not confirmed sessions. Replace them with the final timings, sequence, location and person responsible when the programme is approved.</p></div>
  `;
}

function setupScheduleTabs() {
  $$(".day-tab").forEach(button => button.addEventListener("click", () => renderSchedule(button.dataset.day)));
  renderSchedule("1");
}

function setupNavigation() {
  // The reference-style layout uses a simple top header rather than a sidebar.
  // Keep navigation wiring optional so the same app can support anchor menus later.
  const sidebar = $("#sidebar");
  const menu = $("#mobileMenu");
  if (sidebar && menu) {
    menu.addEventListener("click", () => {
      const opened = sidebar.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(opened));
      menu.textContent = opened ? "×" : "☰";
    });
    $$(".nav-link").forEach(link => link.addEventListener("click", () => {
      $$(".nav-link").forEach(item => item.classList.toggle("active", item === link));
      sidebar.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.textContent = "☰";
    }));
  }
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  if (navLinks.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const activeLink = $(`.nav-link[href="#${visible.target.id}"]`);
      if (activeLink) navLinks.forEach(item => item.classList.toggle("active", item === activeLink));
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, .15, .35] });
    sections.forEach(section => observer.observe(section));
  }
}

function setupChecklistReset() {
  $("#resetChecklist").addEventListener("click", async () => {
    if (!confirm("Clear the checklist saved in this browser?")) return;
    const previous = [...completedItems];
    completedItems = [];
    renderChecklist();
    if (firebaseMode && db && authUser) {
      try {
        const { doc, setDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");
        await setDoc(doc(db, "personalChecklists", authUser.uid), { completed: [], updatedAt: serverTimestamp() }, { merge: true });
      } catch (error) {
        completedItems = previous;
        renderChecklist();
        showToast("Could not reset. Please check the connection.");
        return;
      }
    } else writeLocal(CHECK_STORAGE, []);
    showToast("Your checklist has been cleared.");
  });
}

async function startFirebase() {
  if (!isFirebaseConfigured()) {
    setConnectionLabel("LOCAL PREVIEW", "Firebase is not configured. Changes on this preview stay in this browser.");
    return;
  }
  try {
    const [{ initializeApp }, authModule, firestoreModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js")
    ]);
    const app = initializeApp(firebaseConfig);
    const auth = authModule.getAuth(app);
    const credential = auth.currentUser ? { user: auth.currentUser } : await authModule.signInAnonymously(auth);
    authUser = credential.user;
    db = firestoreModule.getFirestore(app);
    firebaseMode = true;
    setConnectionLabel("FIREBASE SYNC", "Connected. Team task progress and each browser checklist are synchronised.");

    firestoreModule.onSnapshot(firestoreModule.collection(db, "taskProgress"), snapshot => {
      snapshot.forEach(docSnapshot => {
        const data = docSnapshot.data();
        if (tasks.some(task => task.id === docSnapshot.id) && ["todo", "in_progress", "done"].includes(data.status)) {
          taskStates[docSnapshot.id] = data.status;
        }
      });
      renderTasks();
    }, error => {
      console.error("Task progress listener error", error);
      showToast("Unable to read shared task progress. Check Firestore rules.");
    });

    firestoreModule.onSnapshot(firestoreModule.doc(db, "personalChecklists", authUser.uid), snapshot => {
      const data = snapshot.exists() ? snapshot.data() : {};
      completedItems = Array.isArray(data.completed) ? data.completed.filter(id => checklistGroups.some(group => group.items.some(item => item.id === id))) : [];
      renderChecklist();
    }, error => {
      console.error("Personal checklist listener error", error);
      showToast("Unable to read your checklist. Check Firestore rules.");
    });
  } catch (error) {
    console.error("Firebase setup failed", error);
    firebaseMode = false;
    db = null;
    setConnectionLabel("LOCAL ONLY", "Firebase could not connect. This browser is using local-only storage.");
    showToast("Firebase is not configured yet. You can continue reviewing the local preview.");
  }
}

function init() {
  taskStates = { ...taskStates, ...readLocal(TASK_STORAGE, {}) };
  completedItems = readLocal(CHECK_STORAGE, []);
  setupTaskFilters();
  setupScheduleTabs();
  setupNavigation();
  setupChecklistReset();
  updateMissionCountdown();
  renderTasks();
  renderChecklist();
  startFirebase();
}

init();
