import { firebaseConfig, isFirebaseConfigured, appCheckSiteKey, isAppCheckConfigured } from "../../js/firebase-config.js";

const COLLECTIONS = [
  ["mission","Mission 基本資料","日期、目的地、Mission 名稱與公開介紹。"],
  ["schedule","每日行程","正式行程與行前準備時程。"],
  ["tasks","任務設定","任務內容、負責人、期限與排序；進度另存。"],
  ["taskProgress","任務進度","公開訪客共同更新的任務狀態。"],
  ["personalChecklists","個人 Checklist","每個匿名使用者自己的準備清單。"],
  ["members","團隊成員","公開成員姓名、國家、組織及照片。"],
  ["flights","航班資訊","僅公開航班代號、抵達時間及離開時間。"],
  ["accommodation","住宿資訊","公開飯店資料，不含房間分配。"],
  ["transportation","交通安排","接送時間、地點、車輛及公開備註。"],
  ["logistics","後勤事項","場地、餐飲、通訊與現場安排。"],
  ["dressCode","服裝規定","每日服裝及活動場合說明。"],
  ["contingencies","緊急應變","風險、處理方式與負責窗口。"],
  ["announcements","公告管理","公開公告、發布及到期設定。"],
  ["activityLogs","操作紀錄","管理者及系統重要操作稽核紀錄。"],
  ["systemSettings","系統設定","公開設定與私人設定分開保存。"]
];
const TEMPLATES = {
  mission: { missionId:"mission-03", name:"APDC Mission 03", organization:"2026–2027 APDC Team Laos", slogan:"Stronger Together", startDate:"2027-03-12", endDate:"2027-03-15", timezone:"Asia/Vientiane", destination:"Vientiane, Laos", description:"", status:"planning", isPublished:true },
  schedule: { kind:"programme", dayNumber:1, date:"2027-03-12", startTime:"09:00", endTime:"10:00", title:"", description:"", venue:"", address:"", lead:"", sortOrder:0, status:"planned", isPublished:true },
  tasks: { group:"", title:"", description:"", owner:"", dueDate:"", priority:"normal", sortOrder:0, isActive:true, allowMemberUpdate:true, isPublished:true },
  members: { fullName:"", country:"", organization:"", position:"", photoURL:"", sortOrder:0, isPublished:true },
  flights: { flightCode:"", arrivalAt:"", departureAt:"", sortOrder:0, isPublished:true },
  accommodation: { hotelName:"", description:"", address:"", phone:"", websiteURL:"", mapURL:"", imageURL:"", checkInTime:"15:00", checkOutTime:"12:00", airportTransferEstimate:"", status:"confirmed", isPublished:true },
  transportation: { date:"2027-03-12", pickupTime:"", pickupLocation:"", dropoffLocation:"", vehicleType:"", capacity:0, assignedMemberIds:[], notes:"", status:"planned", sortOrder:0, isPublished:true },
  logistics: { category:"", title:"", description:"", date:"", location:"", responsibleLead:"", status:"planned", sortOrder:0, isPublished:true },
  dressCode: { dayNumber:1, date:"2027-03-12", title:"", subtitle:"", description:"", styleTag:"", sortOrder:0, isPublished:true },
  contingencies: { title:"", description:"", responsePlan:"", responseLead:"", priority:"normal", status:"planned", sortOrder:0, isPublished:true },
  announcements: { title:"", content:"", category:"general", priority:"normal", isPublished:true, publishedAt:"", expiresAt:"" },
  systemSettings: { isPublic:true, updatedBy:"admin" }
};
const $ = s => document.querySelector(s);
let app, auth, db, sdk, activeCollection = "mission", editingId = null, isAdmin = false;

function setStatus(message, error = false) { const el = $("#statusMessage"); el.textContent = message; el.style.color = error ? "#b42318" : "#23734d"; }
function safeText(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function titleFor(data, id) { return data.title || data.name || data.hotelName || data.fullName || data.flightCode || data.action || id; }
function toEditable(value) {
  if (value instanceof sdk.Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toEditable);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, toEditable(child)]));
  return value;
}

async function initialise() {
  $("#loginForm button").disabled = true;
  if (!isFirebaseConfigured()) { $("#loginError").textContent = "尚未設定 Firebase Web App Config。請先完成 Firebase 專案設定。"; $("#loginForm button").disabled = true; return; }
  try {
    const [appMod, authMod, fsMod, appCheckMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js")
    ]);
    sdk = { ...authMod, ...fsMod }; app = appMod.initializeApp(firebaseConfig);
    $("#loginForm button").disabled = false;
    if (isAppCheckConfigured()) appCheckMod.initializeAppCheck(app, { provider: new appCheckMod.ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    auth = authMod.getAuth(app); db = fsMod.getFirestore(app);
    authMod.onAuthStateChanged(auth, async user => {
      if (!user) { showLogin(); return; }
      try { const token = await user.getIdTokenResult(true); isAdmin = token.claims.admin === true; }
      catch { isAdmin = false; }
      if (!isAdmin) { await authMod.signOut(auth); $("#loginError").textContent = "此帳號尚未獲授予管理者權限。"; showLogin(); return; }
      $("#loginPanel").classList.add("hidden"); $("#adminPanel").classList.remove("hidden"); $("#logoutButton").classList.remove("hidden"); $("#sessionLabel").textContent = user.email || "管理者";
      renderNavigation(); await loadCollection(activeCollection);
    });
  } catch (error) { console.error(error); $("#loginError").textContent = "Firebase 初始化失敗，請檢查設定及網路。"; }
}
function showLogin() { $("#loginPanel").classList.remove("hidden"); $("#adminPanel").classList.add("hidden"); $("#logoutButton").classList.add("hidden"); $("#sessionLabel").textContent = "尚未登入"; }
function renderNavigation() {
  $("#collectionCount").textContent = String(COLLECTIONS.length);
  $("#collectionNav").innerHTML = COLLECTIONS.filter(([id]) => !["personalChecklists","activityLogs"].includes(id)).map(([id,title]) => `<button class="nav-item ${id===activeCollection?"active":""}" data-collection="${id}">${safeText(title)}</button>`).join("");
  document.querySelectorAll("[data-collection]").forEach(button => button.addEventListener("click", () => { activeCollection = button.dataset.collection; renderNavigation(); loadCollection(activeCollection); }));
  const logsButton = $("[data-system=logs]");
  logsButton.classList.toggle("active", activeCollection === "activityLogs");
  logsButton.onclick = () => { activeCollection = "activityLogs"; renderNavigation(); loadCollection(activeCollection); };
}
async function loadCollection(collection) {
  const meta = COLLECTIONS.find(x => x[0] === collection) || [collection,collection,""];
  $("#collectionEyebrow").textContent = collection.toUpperCase(); $("#collectionTitle").textContent = meta[1]; $("#collectionDescription").textContent = meta[2];
  $("#createButton").classList.toggle("hidden", ["activityLogs","personalChecklists","taskProgress"].includes(collection));
  $("#recordList").innerHTML = '<p class="muted">載入中…</p>'; setStatus("");
  try {
    const snapshot = await sdk.getDocs(sdk.collection(db, collection));
    const records = snapshot.docs.map(d => ({id:d.id,data:d.data()}));
    $("#recordCount").textContent = String(records.length);
    $("#recordList").innerHTML = records.length ? records.map(({id,data}) => `<article class="record"><div class="record-main"><strong>${safeText(titleFor(data,id))}</strong><small>${safeText(id)} · ${safeText(Object.keys(data).join(", ").slice(0,150))}</small></div><div class="record-actions">${["activityLogs","taskProgress"].includes(collection) ? "" : `<button data-edit="${safeText(id)}">編輯</button><button class="delete" data-delete="${safeText(id)}">刪除</button>`}</div></article>`).join("") : '<p class="empty">目前沒有資料。可使用「新增資料」建立第一筆。</p>';
    document.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => openEditor(b.dataset.edit, records.find(r=>r.id===b.dataset.edit)?.data || {})));
    document.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => deleteRecord(b.dataset.delete)));
  } catch (error) { console.error(error); $("#recordList").innerHTML = '<p class="empty">讀取失敗，請確認 Firestore Rules 及管理者權限。</p>'; setStatus(error.message, true); }
}
function openEditor(id = "", data = null) { editingId = id || null; const initialData = data || TEMPLATES[activeCollection] || {}; $("#dialogTitle").textContent = editingId ? "編輯資料" : "新增資料"; $("#documentId").value = id || (activeCollection === "mission" ? "mission-03" : activeCollection === "systemSettings" ? "public" : ""); $("#documentId").disabled = Boolean(id); $("#jsonInput").value = JSON.stringify(toEditable(initialData), null, 2); $("#dialogError").textContent = ""; $("#recordDialog").showModal(); }
async function saveRecord(event) {
  event.preventDefault(); if (!isAdmin) return;
  let data; try { data = JSON.parse($("#jsonInput").value); if (!data || Array.isArray(data) || typeof data !== "object") throw new Error("資料必須是 JSON 物件"); }
  catch (error) { $("#dialogError").textContent = `JSON 格式錯誤：${error.message}`; return; }
  const id = $("#documentId").value.trim();
  try {
    for (const [key, value] of Object.entries(data)) {
      if (key.endsWith('At') && typeof value === 'string' && value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) throw new Error(`${key} 必須是有效日期時間`);
        data[key] = sdk.Timestamp.fromDate(date);
      }
    }
    if (editingId) await sdk.updateDoc(sdk.doc(db, activeCollection, editingId), {...data, updatedAt:sdk.serverTimestamp()});
    else if (id) await sdk.setDoc(sdk.doc(db, activeCollection, id), {...data, createdAt:sdk.serverTimestamp(), updatedAt:sdk.serverTimestamp()});
    else await sdk.addDoc(sdk.collection(db, activeCollection), {...data, createdAt:sdk.serverTimestamp(), updatedAt:sdk.serverTimestamp()});
    $("#recordDialog").close(); setStatus("資料已儲存。"); await loadCollection(activeCollection);
  } catch (error) { console.error(error); $("#dialogError").textContent = `儲存失敗：${error.message}`; }
}
async function deleteRecord(id) { if (!isAdmin || !confirm(`確定刪除 ${id}？此操作無法復原。`)) return; try { await sdk.deleteDoc(sdk.doc(db,activeCollection,id)); setStatus("資料已刪除。"); await loadCollection(activeCollection); } catch(error) { setStatus(`刪除失敗：${error.message}`,true); } }
$("#loginForm").addEventListener("submit", async event => { event.preventDefault(); $("#loginError").textContent=""; try { await sdk.signInWithEmailAndPassword(auth,$("#emailInput").value.trim(),$("#passwordInput").value); } catch(error) { $("#loginError").textContent = "登入失敗，請檢查 Email、密碼及帳號狀態。"; } });
$("#logoutButton").addEventListener("click", () => sdk.signOut(auth));
$("#createButton").addEventListener("click", () => openEditor());
$("#recordForm").addEventListener("submit", saveRecord);
initialise();
