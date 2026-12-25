import { firebaseConfig, isFirebaseConfigured, appCheckSiteKey, isAppCheckConfigured } from "../../js/firebase-config.js";

const COLLECTIONS = [
  ["mission","Mission 基本資料 / Mission Settings","管理 Mission 名稱、日期、目的地與公開介紹。 / Manage the mission name, dates, destination and public introduction."],
  ["schedule","每日行程 / Schedule","管理正式行程與行前準備時程。 / Manage the programme and preparation schedule."],
  ["tasks","任務設定 / Tasks","管理任務內容、負責人、期限與排序。 / Manage task details, owners, deadlines and order."],
  ["taskProgress","任務進度 / Task Progress","查看團隊共同更新的任務進度。 / View shared task progress updated by visitors."],
  ["personalChecklists","個人清單 / Personal Checklists","個人準備清單由使用者自行管理。 / Personal checklists are managed by each visitor."],
  ["members","團隊成員 / Team Members","管理公開成員姓名、國家、組織及照片。 / Manage public member names, countries, organisations and photos."],
  ["flights","航班資訊 / Flights","管理公開航班代號、抵達與離開時間。 / Manage public flight codes, arrival and departure times."],
  ["accommodation","住宿資訊 / Accommodation","管理公開飯店資料，不含房間分配。 / Manage public hotel details, excluding room assignments."],
  ["transportation","交通安排 / Transportation","管理接送時間、地點、車輛及公開備註。 / Manage pickup times, locations, vehicles and public notes."],
  ["logistics","後勤事項 / Logistics","管理場地、餐飲、通訊與現場安排。 / Manage venue, catering, communications and onsite arrangements."],
  ["dressCode","服裝規定 / Dress Code","管理每日服裝及活動場合說明。 / Manage daily attire and event dress guidance."],
  ["contingencies","緊急應變 / Contingencies","管理風險、處理方式與負責窗口。 / Manage risks, response plans and responsible contacts."],
  ["announcements","公告管理 / Announcements","管理公開公告、發布及到期設定。 / Manage public announcements and publication dates."],
  ["activityLogs","操作紀錄 / Activity Logs","查看管理者及系統重要操作紀錄。 / Review important administrator and system activity."],
  ["systemSettings","系統設定 / System Settings","管理系統公開設定。 / Manage public system settings."]
];

// Every editable collection uses a guided form. Labels and help text are bilingual;
// values entered into public-content fields should be English.
const F = (key, zh, en, type="text", extra={}) => ({key, label:`${zh} / ${en}`, type, ...extra});
const SCHEMAS = {
  mission: [
    F("missionId","Mission 編號","Mission ID"), F("name","Mission 名稱","Mission Name"),
    F("organization","主辦團隊","Host Organisation"), F("slogan","活動標語","Slogan"),
    F("startDate","開始日期","Start Date","date"), F("endDate","結束日期","End Date","date"),
    F("timezone","時區","Time Zone","select",{options:[["Asia/Vientiane","Asia/Vientiane (Laos Time)"],["Asia/Taipei","Asia/Taipei (Taiwan Time)"],["UTC","UTC"]]}),
    F("destination","目的地","Destination"), F("description","活動介紹","Description","textarea"),
    F("status","Mission 狀態","Mission Status","select",{options:[["planning","Planning / 籌備中"],["confirmed","Confirmed / 已確認"],["completed","Completed / 已完成"],["cancelled","Cancelled / 已取消"]]}),
    F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  schedule: [
    F("kind","行程類型","Schedule Type","select",{options:[["programme","Programme / 正式行程"],["preparation","Preparation / 行前準備"]]}),
    F("dayNumber","第幾天","Mission Day","number"), F("date","日期","Date","date"),
    F("startTime","開始時間","Start Time","time"), F("endTime","結束時間","End Time","time"),
    F("title","活動名稱","Event Title"), F("description","活動說明","Description","textarea"),
    F("venue","活動地點","Venue"), F("address","詳細地址","Address"), F("lead","負責人","Person in Charge"),
    F("sortOrder","顯示順序","Display Order","number"),
    F("status","活動狀態","Status","select",{options:[["planned","Planned / 預定"],["confirmed","Confirmed / 已確認"],["completed","Completed / 已完成"],["cancelled","Cancelled / 已取消"]]}),
    F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  tasks: [
    F("group","任務分類","Task Group"), F("title","任務名稱","Task Title"), F("description","任務說明","Description","textarea"),
    F("owner","負責人","Owner"), F("dueDate","截止日期","Due Date","date"),
    F("priority","優先程度","Priority","select",{options:[["low","Low / 低"],["normal","Normal / 一般"],["high","High / 高"],["urgent","Urgent / 緊急"]]}),
    F("sortOrder","顯示順序","Display Order","number"), F("isActive","啟用任務","Active Task","checkbox"),
    F("allowMemberUpdate","允許團隊更新進度","Allow Member Progress Updates","checkbox"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  members: [
    F("fullName","姓名","Full Name"), F("country","國家／地區","Country / Region"), F("organization","所屬組織","Organisation"),
    F("position","職稱／職務","Position / Role"), F("photoURL","照片網址","Photo URL","url"),
    F("sortOrder","顯示順序","Display Order","number"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  flights: [
    F("flightCode","航班代號","Flight Code"), F("arrivalAt","抵達時間","Arrival Date & Time","datetime"),
    F("departureAt","離開時間","Departure Date & Time","datetime"), F("sortOrder","顯示順序","Display Order","number"),
    F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  accommodation: [
    F("hotelName","飯店名稱","Hotel Name"), F("description","飯店介紹","Description","textarea"), F("address","飯店地址","Hotel Address","textarea"),
    F("phone","飯店電話","Hotel Phone","tel"), F("websiteURL","飯店網站","Hotel Website","url"),
    F("mapURL","地圖連結","Map URL","url"), F("imageURL","飯店照片網址","Hotel Image URL","url"),
    F("checkInTime","入住時間","Check-in Time","time"), F("checkOutTime","退房時間","Check-out Time","time"),
    F("airportTransferEstimate","機場交通時間","Airport Transfer Estimate"),
    F("status","確認狀態","Status","select",{options:[["confirmed","Confirmed / 已確認"],["planned","Planned / 規劃中"],["tbc","To Be Confirmed / 待確認"]]}),
    F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  transportation: [
    F("date","日期","Date","date"), F("pickupTime","接送時間","Pickup Time","time"), F("pickupLocation","上車地點","Pickup Location"),
    F("dropoffLocation","下車地點","Drop-off Location"), F("vehicleType","車輛類型","Vehicle Type"),
    F("capacity","乘客容量","Passenger Capacity","number"), F("assignedMemberIds","相關成員 ID（每行一筆）","Assigned Member IDs (one per line)","list"),
    F("notes","備註","Notes","textarea"), F("status","安排狀態","Status","select",{options:[["planned","Planned / 預定"],["confirmed","Confirmed / 已確認"],["completed","Completed / 已完成"],["cancelled","Cancelled / 已取消"]]}),
    F("sortOrder","顯示順序","Display Order","number"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  logistics: [
    F("category","事項分類","Category","select",{options:[["venue","Venue / 場地"],["catering","Catering / 餐飲"],["communications","Communications / 通訊"],["equipment","Equipment / 設備"],["registration","Registration / 報到"],["other","Other / 其他"]]}),
    F("title","事項名稱","Item Title"), F("description","事項說明","Description","textarea"), F("date","日期","Date","date"),
    F("location","地點","Location"), F("responsibleLead","負責窗口","Person in Charge"),
    F("status","處理狀態","Status","select",{options:[["planned","Planned / 預定"],["in_progress","In Progress / 進行中"],["completed","Completed / 已完成"],["pending","Pending / 待處理"]]}),
    F("sortOrder","顯示順序","Display Order","number"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  dressCode: [
    F("dayNumber","第幾天","Mission Day","number"), F("date","日期","Date","date"), F("title","服裝主題","Dress Code Title"),
    F("subtitle","副標題","Subtitle"), F("description","服裝說明","Description","textarea"), F("styleTag","服裝類型標籤","Style Tag"),
    F("sortOrder","顯示順序","Display Order","number"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  contingencies: [
    F("title","風險／事件名稱","Risk / Incident Title"), F("description","情況說明","Description","textarea"),
    F("responsePlan","應變處理方式","Response Plan","textarea"), F("responseLead","應變負責人","Response Lead"),
    F("priority","優先程度","Priority","select",{options:[["low","Low / 低"],["normal","Normal / 一般"],["high","High / 高"],["urgent","Urgent / 緊急"]]}),
    F("status","處理狀態","Status","select",{options:[["planned","Planned / 預定"],["ready","Ready / 已備妥"],["in_progress","In Progress / 處理中"],["resolved","Resolved / 已解決"]]}),
    F("sortOrder","顯示順序","Display Order","number"), F("isPublished","公開顯示","Publish on Website","checkbox")
  ],
  announcements: [
    F("title","公告標題","Announcement Title"), F("content","公告內容","Announcement Content","textarea"),
    F("category","公告分類","Category","select",{options:[["general","General / 一般"],["urgent","Urgent / 緊急"],["travel","Travel / 交通"],["programme","Programme / 行程"],["other","Other / 其他"]]}),
    F("priority","優先程度","Priority","select",{options:[["normal","Normal / 一般"],["high","High / 高"],["urgent","Urgent / 緊急"]]}),
    F("isPublished","立即公開","Publish Announcement","checkbox"), F("publishedAt","發布時間","Publish Date & Time","datetime"), F("expiresAt","到期時間","Expiry Date & Time","datetime")
  ],
  systemSettings: [F("isPublic","允許公開讀取","Allow Public Read Access","checkbox"), F("updatedBy","最後更新者","Last Updated By")]
};

const TEMPLATES = {
  mission: { missionId:"mission-03", name:"APDC Mission 03", organization:"2026–2027 APDC Team Laos", slogan:"Stronger Together", startDate:"2027-03-12", endDate:"2027-03-15", timezone:"Asia/Vientiane", destination:"Vientiane, Laos", description:"", status:"planning", isPublished:true },
  schedule: { kind:"programme", dayNumber:1, date:"2027-03-12", startTime:"09:00", endTime:"10:00", title:"", description:"", venue:"", address:"", lead:"", sortOrder:0, status:"planned", isPublished:true },
  tasks: { group:"", title:"", description:"", owner:"", dueDate:"", priority:"normal", sortOrder:0, isActive:true, allowMemberUpdate:true, isPublished:true },
  members: { fullName:"", country:"", organization:"", position:"", photoURL:"", sortOrder:0, isPublished:true },
  flights: { flightCode:"", arrivalAt:"", departureAt:"", sortOrder:0, isPublished:true },
  accommodation: { hotelName:"", description:"", address:"", phone:"", websiteURL:"", mapURL:"", imageURL:"", checkInTime:"15:00", checkOutTime:"12:00", airportTransferEstimate:"", status:"confirmed", isPublished:true },
  transportation: { date:"2027-03-12", pickupTime:"", pickupLocation:"", dropoffLocation:"", vehicleType:"", capacity:0, assignedMemberIds:[], notes:"", status:"planned", sortOrder:0, isPublished:true },
  logistics: { category:"other", title:"", description:"", date:"", location:"", responsibleLead:"", status:"planned", sortOrder:0, isPublished:true },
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
function asDate(value) { if (!value) return null; if (value instanceof sdk.Timestamp) return value.toDate(); if (value?.toDate) return value.toDate(); const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d; }
function localDateTime(value) { const d=asDate(value); if(!d)return ""; const pad=n=>String(n).padStart(2,"0"); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function valueForInput(value, field) {
  if (value == null) return field.type === "checkbox" ? false : "";
  if (field.type === "datetime") return localDateTime(value);
  if (field.type === "date" && value?.toDate) return value.toDate().toISOString().slice(0,10);
  if (field.type === "list") return Array.isArray(value) ? value.join("\n") : String(value);
  return value;
}
function renderField(field, value) {
  const id = `field-${field.key}`; const label = safeText(field.label); const help = field.help ? `<small class="field-help">${safeText(field.help)}</small>` : `<small class="field-help">請以英文填寫 / Please enter in English.</small>`;
  if (field.type === "checkbox") return `<div class="form-field checkbox-field"><label for="${id}"><input id="${id}" name="${safeText(field.key)}" type="checkbox" ${value ? "checked" : ""}> <span>${label}</span></label>${help}</div>`;
  let control = "";
  if (field.type === "select") control = `<select id="${id}" name="${safeText(field.key)}">${(field.options||[]).map(([v,t])=>`<option value="${safeText(v)}" ${String(value)===String(v)?"selected":""}>${safeText(t)}</option>`).join("")}</select>`;
  else if (field.type === "textarea" || field.type === "list") control = `<textarea id="${id}" name="${safeText(field.key)}" rows="${field.type === "list" ? 3 : 4}" placeholder="${field.type === "list" ? "One item per line / 每行一筆" : "Enter in English / 請輸入英文"}">${safeText(value ?? "")}</textarea>`;
  else control = `<input id="${id}" name="${safeText(field.key)}" type="${field.type||"text"}" value="${safeText(value ?? "")}" ${field.type === "number" ? "step=\"1\"" : ""} placeholder="${field.type === "url" ? "https://" : "Enter in English / 請輸入英文"}">`;
  return `<div class="form-field"><label for="${id}">${label}</label>${control}${help}</div>`;
}
function openEditor(id = "", data = null) {
  editingId = id || null; const initial = data || TEMPLATES[activeCollection] || {};
  $("#dialogTitle").textContent = editingId ? "編輯資料 / Edit Record" : "新增資料 / Add New Record";
  $("#documentId").value = id || (activeCollection === "mission" ? "mission-03" : activeCollection === "systemSettings" ? "public" : "");
  $("#documentId").disabled = Boolean(id);
  const schema = SCHEMAS[activeCollection] || [];
  $("#formFields").innerHTML = schema.map(field => renderField(field, valueForInput(initial[field.key], field))).join("");
  $("#dialogError").textContent = ""; $("#recordDialog").showModal();
}
function readFormData() {
  const data = {};
  for (const field of (SCHEMAS[activeCollection] || [])) {
    const el = document.getElementById(`field-${field.key}`); if (!el) continue;
    if (field.type === "checkbox") data[field.key] = el.checked;
    else if (field.type === "number") data[field.key] = el.value.trim() === "" ? 0 : Number(el.value);
    else if (field.type === "list") data[field.key] = el.value.split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean);
    else if (field.type === "datetime") data[field.key] = el.value ? sdk.Timestamp.fromDate(new Date(el.value)) : "";
    else data[field.key] = el.value.trim();
  }
  return data;
}
async function initialise() {
  $("#loginForm button").disabled = true;
  if (!isFirebaseConfigured()) { $("#loginError").textContent = "尚未設定 Firebase Web App Config。請先完成 Firebase 專案設定。"; return; }
  try {
    const [appMod, authMod, fsMod, appCheckMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"), import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"), import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js")
    ]);
    sdk = { ...authMod, ...fsMod }; app = appMod.initializeApp(firebaseConfig); $("#loginForm button").disabled = false;
    if (isAppCheckConfigured()) appCheckMod.initializeAppCheck(app, { provider: new appCheckMod.ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    auth = authMod.getAuth(app); db = fsMod.getFirestore(app);
    authMod.onAuthStateChanged(auth, async user => {
      if (!user) { showLogin(); return; }
      try { const token = await user.getIdTokenResult(true); isAdmin = token.claims.admin === true; } catch { isAdmin = false; }
      if (!isAdmin) { await authMod.signOut(auth); $("#loginError").textContent = "此帳號尚未獲授予管理者權限。 / This account is not authorised as an administrator."; showLogin(); return; }
      $("#loginPanel").classList.add("hidden"); $("#adminPanel").classList.remove("hidden"); $("#logoutButton").classList.remove("hidden"); $("#sessionLabel").textContent = user.email || "管理者";
      renderNavigation(); await loadCollection(activeCollection);
    });
  } catch (error) { console.error(error); $("#loginError").textContent = "Firebase 初始化失敗，請檢查設定及網路。 / Firebase initialisation failed."; }
}
function showLogin() { $("#loginPanel").classList.remove("hidden"); $("#adminPanel").classList.add("hidden"); $("#logoutButton").classList.add("hidden"); $("#sessionLabel").textContent = "尚未登入"; }
function renderNavigation() {
  $("#collectionCount").textContent = String(COLLECTIONS.length);
  $("#collectionNav").innerHTML = COLLECTIONS.filter(([id]) => !["personalChecklists","activityLogs"].includes(id)).map(([id,title]) => `<button class="nav-item ${id===activeCollection?"active":""}" data-collection="${id}">${safeText(title)}</button>`).join("");
  document.querySelectorAll("[data-collection]").forEach(button => button.addEventListener("click", () => { activeCollection = button.dataset.collection; renderNavigation(); loadCollection(activeCollection); }));
  const logsButton = $("[data-system=logs]"); logsButton.classList.toggle("active", activeCollection === "activityLogs"); logsButton.onclick = () => { activeCollection = "activityLogs"; renderNavigation(); loadCollection(activeCollection); };
}
async function loadCollection(collection) {
  const meta = COLLECTIONS.find(x => x[0] === collection) || [collection,collection,""];
  $("#collectionEyebrow").textContent = collection.toUpperCase(); $("#collectionTitle").textContent = meta[1]; $("#collectionDescription").textContent = meta[2];
  $("#createButton").classList.toggle("hidden", ["activityLogs","personalChecklists","taskProgress"].includes(collection));
  $("#recordList").innerHTML = '<p class="muted">載入中… / Loading…</p>'; setStatus("");
  try {
    const snapshot = await sdk.getDocs(sdk.collection(db, collection)); const records = snapshot.docs.map(d => ({id:d.id,data:d.data()}));
    $("#recordCount").textContent = String(records.length);
    $("#recordList").innerHTML = records.length ? records.map(({id,data}) => `<article class="record"><div class="record-main"><strong>${safeText(titleFor(data,id))}</strong><small>${safeText(id)} · ${safeText(Object.keys(data).filter(k=>!['createdAt','updatedAt'].includes(k)).join(", ").slice(0,150))}</small></div><div class="record-actions">${["activityLogs","taskProgress","personalChecklists"].includes(collection) ? "" : `<button data-edit="${safeText(id)}">編輯 / Edit</button><button class="delete" data-delete="${safeText(id)}">刪除 / Delete</button>`}</div></article>`).join("") : '<p class="empty">目前沒有資料。可使用「新增資料」建立第一筆。 / No records yet. Select “Add New Record” to create one.</p>';
    document.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => openEditor(b.dataset.edit, records.find(r=>r.id===b.dataset.edit)?.data || {})));
    document.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => deleteRecord(b.dataset.delete)));
  } catch (error) { console.error(error); $("#recordList").innerHTML = '<p class="empty">讀取失敗，請確認 Firestore Rules 及管理者權限。 / Failed to load records. Check Firestore Rules and admin permissions.</p>'; setStatus(error.message, true); }
}
async function saveRecord(event) {
  event.preventDefault(); if (!isAdmin) return;
  const data = readFormData(); const id = $("#documentId").value.trim();
  try {
    if (activeCollection === "mission" && !data.missionId) throw new Error("請填寫 Mission ID / Please enter a Mission ID.");
    if (activeCollection === "schedule" && (!data.title || !data.date)) throw new Error("請填寫活動名稱及日期 / Event Title and Date are required.");
    if (activeCollection === "flights" && !data.flightCode) throw new Error("請填寫航班代號 / Flight Code is required.");
    if (activeCollection === "members" && !data.fullName) throw new Error("請填寫姓名 / Full Name is required.");
    if (editingId) await sdk.updateDoc(sdk.doc(db, activeCollection, editingId), {...data, updatedAt:sdk.serverTimestamp()});
    else if (id) await sdk.setDoc(sdk.doc(db, activeCollection, id), {...data, createdAt:sdk.serverTimestamp(), updatedAt:sdk.serverTimestamp()});
    else await sdk.addDoc(sdk.collection(db, activeCollection), {...data, createdAt:sdk.serverTimestamp(), updatedAt:sdk.serverTimestamp()});
    $("#recordDialog").close(); setStatus("資料已儲存。 / Record saved."); await loadCollection(activeCollection);
  } catch (error) { console.error(error); $("#dialogError").textContent = `儲存失敗 / Save failed: ${error.message}`; }
}
async function deleteRecord(id) { if (!isAdmin || !confirm(`確定刪除 ${id}？此操作無法復原。 / Delete ${id}? This cannot be undone.`)) return; try { await sdk.deleteDoc(sdk.doc(db,activeCollection,id)); setStatus("資料已刪除。 / Record deleted."); await loadCollection(activeCollection); } catch(error) { setStatus(`刪除失敗 / Delete failed: ${error.message}`,true); } }
$("#loginForm").addEventListener("submit", async event => { event.preventDefault(); $("#loginError").textContent=""; try { await sdk.signInWithEmailAndPassword(auth,$("#emailInput").value.trim(),$("#passwordInput").value); } catch(error) { $("#loginError").textContent = "登入失敗，請檢查 Email、密碼及帳號狀態。 / Sign-in failed. Check your email, password and account status."; } });
$("#logoutButton").addEventListener("click", () => sdk.signOut(auth));
$("#createButton").addEventListener("click", () => openEditor());
$("#recordForm").addEventListener("submit", saveRecord);
initialise();
