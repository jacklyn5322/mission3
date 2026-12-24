import { tasks, checklistGroups, scheduleDays } from "./data.js";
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
  return status === "done" ? "DONE" : status === "in_progress" ? "IN PROGRESS" : "TO DO";
}

function renderTasks() {
  const list = $("#taskList");
  const filtered = tasks.filter(task => taskFilter === "all" || (taskStates[task.id] || "todo") === taskFilter);
  list.innerHTML = filtered.map(task => {
    const status = taskStates[task.id] || "todo";
    const done = status === "done";
    return `<article class="task-card ${done ? "done" : ""}" data-task="${task.id}">
      <button class="task-check" data-cycle-task="${task.id}" aria-label="Change progress for ${escapeHtml(task.title)}" title="Click to cycle: To do → In progress → Done">${done ? "✓" : status === "in_progress" ? "↗" : ""}</button>
      <div class="task-copy"><div class="task-name">${escapeHtml(task.title)}</div><div class="task-description">${escapeHtml(task.description)}</div></div>
      <div class="task-owner"><small>WORKSTREAM / ${escapeHtml(task.group.toUpperCase())}</small>${escapeHtml(task.owner)}</div>
      <span class="task-status ${status}">${statusLabel(status)}</span>
    </article>`;
  }).join("") || `<div class="empty-filter">No tasks in this view.</div>`;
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
  if (taskCountLabel) taskCountLabel.textContent = `${done} of ${total} tasks complete`;
  $("#taskSummaryDone").textContent = done;
  $("#taskSummaryActive").textContent = active;
  $("#taskSummaryTodo").textContent = total - done - active;
  $("#taskSummaryBar").style.width = `${percent}%`;
  $("#taskSummaryText").textContent = `${percent}% complete`;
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
      showToast(`Task marked ${statusLabel(next).toLowerCase()} · shared with the team`);
    } catch (error) {
      console.error("Could not sync task progress", error);
      taskStates[taskId] = current;
      renderTasks();
      showToast("Update was not saved. Check the Firebase connection and rules.");
    }
  } else {
    writeLocal(TASK_STORAGE, taskStates);
    showToast("Saved on this browser only · connect Firebase for team sharing");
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
  $("#checklistProgressTitle").textContent = percent === 100 ? "Ready to go." : percent >= 50 ? "Good progress." : percent > 0 ? "Keep it moving." : "A clear start.";
  $("#checklistProgressCopy").textContent = `${done} of ${total} personal preparation items complete. Your ticks are private to this browser.`;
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

function setupScheduleTabs() {
  $$(".day-tab").forEach(button => button.addEventListener("click", () => {
    $$(".day-tab").forEach(tab => tab.classList.toggle("active", tab === button));
    const day = button.dataset.day;
    const message = day === "all" ? "All mission days are awaiting programme confirmation." : `${scheduleDays.find(item => item.id === day)?.label || "MISSION DAY"}: ${scheduleDays.find(item => item.id === day)?.title || "Programme"} · details to be confirmed.`;
    $(".schedule-empty h3").textContent = day === "all" ? "The schedule starts here." : message.split(" · ")[0];
    $(".schedule-empty p").textContent = day === "all" ? "Once the host confirms the programme, each session, meeting and transfer will appear in this timeline." : "This day is reserved in the planning template. Sessions, timing and venue will be added after host confirmation.";
  }));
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
    if (!confirm("Reset your personal checklist on this browser?")) return;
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
    showToast("Your checklist has been reset.");
  });
}

async function startFirebase() {
  if (!isFirebaseConfigured()) {
    setConnectionLabel("LOCAL PREVIEW", "Firebase is not configured. Changes are saved only in this browser.");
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
    setConnectionLabel("FIREBASE SYNC", "Connected. Shared task progress and private checklist are synchronised.");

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
    showToast("Firebase is not ready. Preview mode is still available on this browser.");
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
