import { firebaseConfig, isFirebaseConfigured, appCheckSiteKey, isAppCheckConfigured } from '../../js/firebase-config.js';

const COLLECTIONS = [
  {id:'mission',title:'Mission 基本資料',desc:'管理 Mission 名稱、日期、目的地與公開介紹。',icon:'◆'},
  {id:'schedule',title:'每日行程',desc:'管理每日大行程與其小行程。',icon:'▤'},
  {id:'tasks',title:'任務管理',desc:'設定任務內容、負責人、截止日期與公開更新權限。',icon:'✓'},
  {id:'taskProgress',title:'任務進度',desc:'檢視及調整公開任務目前的完成狀態。',icon:'◷'},
  {id:'members',title:'團隊成員',desc:'管理公開成員姓名、國家、組織、職稱與照片。',icon:'♙'},
  {id:'flights',title:'團隊航班安排',desc:'依團隊成員管理抵達與離開時間。',icon:'✈'},
  {id:'accommodation',title:'房間分配',desc:'依房間安排入住成員與房型人數。',icon:'⌂'},
  {id:'logistics',title:'後勤事項',desc:'管理場地、餐飲、通訊及現場執行安排。',icon:'▧'},
  {id:'systemSettings',title:'系統設定',desc:'管理公開網站使用的系統設定。',icon:'⚙'}
];
const F = (key,label,type='text',opts={}) => ({key,label,type,...opts});
const SCHEMAS = {
  mission:[F('name','Mission 名稱','text',{required:true}),F('organization','主辦團隊'),F('slogan','活動標語'),F('startDate','開始日期','date'),F('endDate','結束日期','date'),F('timezone','時區','text',{default:'Asia/Vientiane'}),F('destination','目的地'),F('description','公開介紹','textarea',{full:true}),F('status','Mission 狀態','select',{options:['planning','confirmed','completed']})],
  schedule:[F('date','日期／第幾天','missionDate',{required:true}),F('startTime','開始時間','time12',{required:true}),F('endTime','結束時間','time12',{required:true}),F('title','活動名稱','text',{required:true}),F('description','活動說明','textarea',{full:true}),F('venue','地點'),F('address','地址'),F('leadMemberIds','負責窗口','members',{full:true}),F('status','狀態','select',{options:['planned','confirmed','cancelled']})],
  tasks:[F('title','任務名稱','text',{required:true}),F('description','任務說明','textarea',{full:true}),F('scheduleId','所屬專案／每日行程','scheduleItems',{full:true}),F('ownerMemberIds','負責人','members',{full:true}),F('dueDate','截止日期','date'),F('priority','優先程度','select',{options:['low','normal','high','urgent'],default:'normal'}),F('sortOrder','顯示排序','number',{default:0}),F('isActive','啟用任務','checkbox',{default:true}),F('allowMemberUpdate','允許公開訪客更新進度','checkbox',{default:true})],
  scheduleSubItems:[F('parentScheduleId','所屬大行程','scheduleItems',{required:true,full:true}),F('time','時間','text',{required:true}),F('activityName','活動名稱','text',{required:true}),F('description','詳細內容','textarea',{full:true}),F('location','地點'),F('responsibleMemberId','負責人','memberSingle',{required:true,full:true}),F('responsibleName','負責人姓名'),F('sortOrder','排序','number',{default:0})],
  taskProgress:[F('status','任務進度','select',{options:['todo','in_progress','done'],required:true})],
  members:[F('fullName','姓名','text',{required:true}),F('country','國家'),F('organization','所屬組織'),F('position','職稱'),F('photoURL','照片網址','url'),F('sortOrder','顯示排序','number',{default:0})],
  flights:[F('memberIds','團隊成員','members',{full:true,required:true}),F('arrivalAt','抵達時間','datetime12'),F('departureAt','離開時間','datetime12')],
  accommodation:[F('roomName','房間名稱／房號','text',{required:true}),F('roomCapacity','房間人數','select',{options:['1','2','3'],default:'1'}),F('memberIds','入住成員','members',{full:true}),F('notes','備註','textarea',{full:true})],
  logistics:[F('category','分類','select',{options:['venue','catering','communications','equipment','other']}),F('title','事項名稱','text',{required:true}),F('description','事項說明','textarea',{full:true}),F('date','日期','date'),F('location','地點'),F('responsibleLead','負責窗口'),F('status','狀態','select',{options:['planned','in_progress','completed','cancelled']}),F('sortOrder','顯示排序','number',{default:0})],
  systemSettings:[F('updatedBy','更新者','text',{default:'admin'})]
};
const $ = selector => document.querySelector(selector);
let auth, db, sdk, activePage='dashboard', activeCollection='mission', editingId=null, originalRecord={}, cachedRecords=[], toastTimer;
let memberOptions=[], scheduleOptions=[], missionDateRange={start:'2027-03-12',end:'2027-03-15'}, taskAdminView='all';

function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toDateInput(value){if(!value)return '';const date=value?.toDate?value.toDate():new Date(value);if(Number.isNaN(date.getTime()))return '';const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Vientiane',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);const get=t=>parts.find(p=>p.type===t)?.value||'00';return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;}
function displayValue(value){if(value==null)return '';if(value?.toDate)return value.toDate().toLocaleString('zh-TW',{hour12:false});if(typeof value==='object')return JSON.stringify(value);return String(value);}
function docTitle(data,id){return data.title||data.name||data.hotelName||data.roomName||data.fullName||data.memberNames?.join(', ')||data.flightCode||data.action||data.missionId||id;}
function showToast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
function setLoginError(message){$('#loginError').textContent=message;}
function collectionMeta(id){return COLLECTIONS.find(x=>x.id===id)||{id,title:id,desc:'',icon:'•'};}

async function initialise(){
  $('#loginButton').disabled=true;
  if(!isFirebaseConfigured()){setLoginError('Firebase Web App 設定尚未完成，請檢查 js/firebase-config.js。');return;}
  try{
    const [appMod,authMod,fsMod,appCheckMod]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js')
    ]);
    sdk={...authMod,...fsMod};
    const app=appMod.initializeApp(firebaseConfig);
    if(isAppCheckConfigured())appCheckMod.initializeAppCheck(app,{provider:new appCheckMod.ReCaptchaV3Provider(appCheckSiteKey),isTokenAutoRefreshEnabled:true});
    auth=authMod.getAuth(app);db=fsMod.getFirestore(app);$('#loginButton').disabled=false;
    authMod.onAuthStateChanged(auth,async user=>{
      if(!user){showLogin();return;}
      try{const token=await user.getIdTokenResult(true);if(token.claims.admin!==true){await authMod.signOut(auth);showLogin();setLoginError('此帳號尚未獲授予管理者權限。');return;}}
      catch(error){console.error(error);await authMod.signOut(auth);showLogin();setLoginError('無法確認管理者權限，請重新登入。');return;}
      $('#loginView').classList.add('hidden');$('#adminView').classList.remove('hidden');$('#sessionLabel').textContent=user.email||'管理者';
      buildNavigation();await loadDashboard();
    });
  }catch(error){console.error(error);setLoginError('Firebase 初始化失敗，請檢查網路及 Firebase 設定。');}
}
function showLogin(){$('#loginView').classList.remove('hidden');$('#adminView').classList.add('hidden');}
function buildNavigation(){
  $('#collectionNav').innerHTML=COLLECTIONS.map(item=>`<button class="nav-item" data-page="${item.id}"><span class="nav-icon">${item.icon}</span>${escapeHTML(item.title)}</button>`).join('');
  $('#dashboardCollections').innerHTML=COLLECTIONS.map(item=>`<button class="collection-tile" data-page="${item.id}"><span class="tile-icon">${item.icon}</span><strong>${escapeHTML(item.title)}</strong></button>`).join('');
  document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.page)));
  document.querySelectorAll('[data-quick]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.quick)));
}
function navigate(page){
  activePage=page;$('#dashboardPage').classList.toggle('hidden',page!=='dashboard');$('#collectionPage').classList.toggle('hidden',page==='dashboard');
  document.querySelectorAll('.nav-item').forEach(button=>button.classList.toggle('active',button.dataset.page===page));
  const meta=collectionMeta(page);$('#pageCrumb').textContent=page==='dashboard'?'管理總覽':page==='activityLogs'?'操作紀錄':meta.title;
  if(page!=='dashboard')loadCollection(page);else loadDashboard();
  $('#sidebar').classList.remove('open');
}
async function safeCount(collection){try{return (await sdk.getDocs(sdk.collection(db,collection))).size;}catch(error){console.warn('Count unavailable:',collection,error);return null;}}
async function loadDashboard(){
  const [schedule,tasks,members,flights]=await Promise.all(['schedule','tasks','members','flights'].map(safeCount));
  $('#metricSchedule').textContent=schedule??'—';$('#metricTasks').textContent=tasks??'—';$('#metricMembers').textContent=members??'—';$('#metricFlights').textContent=flights??'—';
}

function timeSortValue(value){const p=timeParts(value);let h=Number(p.hour)%12;if(p.ampm==='PM')h+=12;return h*60+Number(p.minute);}
function renderScheduleAdmin(records){
  const groups=new Map();
  for(const item of records){const key=item.data.date||'未設定日期';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
  return [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,items])=>{
    items.sort((a,b)=>timeSortValue(a.data.startTime)-timeSortValue(b.data.startTime));
    const day=items[0]?.data.dayNumber?`Day ${items[0].data.dayNumber} · `:'';
    return `<section class="admin-record-group"><h3>${escapeHTML(day+date)}</h3>${items.map(({id,data})=>recordRowMarkup(id,data,'schedule')).join('')}</section>`;
  }).join('');
}
function recordRowMarkup(id,data,collection){
  const subtitle=Object.entries(data).filter(([key,value])=>!['createdAt','updatedAt','isPublished','isActive'].includes(key)&&value!==''&&value!=null).slice(0,3).map(([key,value])=>`${key}: ${displayValue(value)}`).join('　·　');
  return `<article class="record-row"><span class="record-symbol">${collectionMeta(collection).icon||'•'}</span><div class="record-copy"><strong>${escapeHTML(docTitle(data,id))}</strong><small>${escapeHTML(id)}${subtitle?'　·　'+escapeHTML(subtitle.slice(0,170)):''}</small></div><div class="record-actions">${collection==='schedule'?`<button data-subitems="${escapeHTML(id)}">管理小行程</button>`:''}<button data-edit="${escapeHTML(id)}">編輯</button><button class="danger" data-delete="${escapeHTML(id)}">刪除</button></div></article>`;
}
function renderTaskAdmin(records){
  let filtered=records;
  if(taskAdminView==='project'||taskAdminView==='personal')filtered=records;
  const grouped=new Map();
  for(const item of filtered){
    const linkedSchedule=scheduleOptions.find(x=>x.id===item.data.scheduleId);const keys=taskAdminView==='project'?[item.data.projectTitle||linkedSchedule?.title||item.data.scheduleId||'未指定專案']:taskAdminView==='personal'?(Array.isArray(item.data.ownerNames)&&item.data.ownerNames.length?item.data.ownerNames:(item.data.owner?String(item.data.owner).split(',').map(x=>x.trim()).filter(Boolean):['未指定負責人'])):['全部任務'];
    for(const key of keys){if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(item);}
  }
  return [...grouped.entries()].map(([label,items])=>`<section class="admin-record-group"><h3>${escapeHTML(label)}</h3>${items.sort((a,b)=>(a.data.sortOrder??0)-(b.data.sortOrder??0)).map(x=>recordRowMarkup(x.id,x.data,'tasks')).join('')}</section>`).join('')||'<div class="empty-state">此分類目前沒有任務。</div>';
}

function renderRecordRows(records,collection){
  const host=$('#recordList');$('#recordCount').textContent=String(records.length);
  if(!records.length){host.innerHTML='<div class="empty-state"><strong>目前沒有資料</strong>可以使用右上方「新增資料」建立第一筆。</div>';return;}
  if(collection==='schedule')host.innerHTML=renderScheduleAdmin(records);
  else if(collection==='tasks')host.innerHTML=renderTaskAdmin(records);
  else host.innerHTML=records.map(({id,data})=>{
    const subtitle=Object.entries(data).filter(([key,value])=>!['createdAt','updatedAt','isPublished','isActive'].includes(key)&&value!==''&&value!=null).slice(0,3).map(([key,value])=>`${key}: ${displayValue(value)}`).join('　·　');
    const readOnly=collection==='activityLogs';const progress=collection==='taskProgress';
    return `<article class="record-row"><span class="record-symbol">${collectionMeta(collection).icon||'•'}</span><div class="record-copy"><strong>${escapeHTML(docTitle(data,id))}</strong><small>${escapeHTML(id)}${subtitle?'　·　'+escapeHTML(subtitle.slice(0,170)):''}</small></div><div class="record-actions">${!readOnly?`<button data-edit="${escapeHTML(id)}">${progress?'調整進度':'編輯'}</button>`:''}${!readOnly&&!progress?`<button class="danger" data-delete="${escapeHTML(id)}">刪除</button>`:''}</div></article>`;
  }).join('');
  host.querySelectorAll('[data-edit]').forEach(button=>button.addEventListener('click',()=>{const found=records.find(record=>record.id===button.dataset.edit);openEditor(found.id,found.data);}));
  host.querySelectorAll('[data-delete]').forEach(button=>button.addEventListener('click',()=>deleteRecord(button.dataset.delete)));
  host.querySelectorAll('[data-subitems]').forEach(button=>button.addEventListener('click',()=>openSubItineraryManager(button.dataset.subitems)));
}
async function loadCollection(collection){
  activeCollection=collection;const meta=collectionMeta(collection);$('#collectionEyebrow').textContent=collection.toUpperCase();$('#collectionTitle').textContent=collection==='activityLogs'?'操作紀錄':meta.title;$('#collectionDescription').textContent=collection==='activityLogs'?'查看系統自動保存的重要資料異動紀錄。':meta.desc;
  $('#createButton').classList.toggle('hidden',['activityLogs','taskProgress'].includes(collection));
  let taskTabs=$('#taskAdminTabs');if(collection==='tasks'){if(!taskTabs){taskTabs=document.createElement('div');taskTabs.id='taskAdminTabs';taskTabs.className='task-admin-tabs';$('#recordList').before(taskTabs);}taskTabs.innerHTML=`<button data-task-admin-view="all" class="${taskAdminView==='all'?'active':''}">全部任務</button><button data-task-admin-view="project" class="${taskAdminView==='project'?'active':''}">依專案分類</button><button data-task-admin-view="personal" class="${taskAdminView==='personal'?'active':''}">依負責人分類</button>`;taskTabs.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{taskAdminView=b.dataset.taskAdminView;taskTabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));renderRecordRows(cachedRecords,'tasks');}));}else if(taskTabs)taskTabs.remove();
  $('#recordList').innerHTML='<div class="loading-state">載入資料中…</div>';
  try{if(['tasks','schedule'].includes(collection))await loadFormDependencies();const snap=await sdk.getDocs(sdk.collection(db,collection));cachedRecords=snap.docs.map(doc=>({id:doc.id,data:doc.data()}));if(collection==='schedule')cachedRecords.sort((a,b)=>String(a.data.date||'').localeCompare(String(b.data.date||''))||timeSortValue(a.data.startTime)-timeSortValue(b.data.startTime));if(collection==='accommodation')cachedRecords.sort((a,b)=>String(a.data.roomName||'').localeCompare(String(b.data.roomName||'')));renderRecordRows(cachedRecords,collection);}
  catch(error){console.error(error);cachedRecords=[];$('#recordList').innerHTML=`<div class="empty-state"><strong>讀取資料失敗</strong>${escapeHTML(error.message||'請檢查 Firestore Rules 與管理者權限。')}</div>`;$('#recordCount').textContent='—';}
}
let subitemParentId=''; let subitemParentTitle=''; let subitemRows=[];
async function openSubItineraryManager(parentId){
  const parent=scheduleOptions.find(x=>x.id===parentId)||cachedRecords.find(x=>x.id===parentId)?.data;
  subitemParentId=parentId;subitemParentTitle=parent?.title||'大行程';
  await loadFormDependencies();
  const snap=await sdk.getDocs(sdk.query(sdk.collection(db,'scheduleSubItems'),sdk.where('parentScheduleId','==',parentId)));
  subitemRows=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
  renderSubitemRows();$('#subItineraryAdminTitle').textContent=`${subitemParentTitle}｜小行程管理`;
  $('#subItineraryAdminDialog').showModal();
}
function renderSubitemRows(){
  const host=$('#subItineraryAdminRows');
  host.innerHTML=subitemRows.map((x,i)=>`<article class="subitem-admin-row" draggable="true" data-subitem-index="${i}"><div class="subitem-admin-grip" title="拖拉排序">⠿<div class="subitem-order-buttons"><button type="button" data-move="up" aria-label="上移">↑</button><button type="button" data-move="down" aria-label="下移">↓</button></div></div><div class="subitem-admin-fields"><label>時間<input type="time" data-key="time" value="${escapeHTML(x.time||'')}" placeholder="09:00 AM"></label><label>活動名稱<input data-key="activityName" value="${escapeHTML(x.activityName||'')}" placeholder="Activity name"></label><label class="wide">詳細內容<textarea data-key="description" placeholder="Detailed description">${escapeHTML(x.description||'')}</textarea></label><label>地點<input data-key="location" value="${escapeHTML(x.location||'')}" placeholder="Location"></label><label>負責人<select data-key="responsibleMemberId"><option value="">請選擇負責人</option>${memberOptions.map(m=>`<option value="${escapeHTML(m.id)}" ${x.responsibleMemberId===m.id?'selected':''}>${escapeHTML(m.name)}</option>`).join('')}</select></label></div><button type="button" class="subitem-remove" aria-label="刪除小行程">刪除</button></article>`).join('');
  host.querySelectorAll('.subitem-admin-row').forEach(row=>{
    row.querySelectorAll('[data-key]').forEach(input=>input.addEventListener('input',()=>{subitemRows[Number(row.dataset.subitemIndex)][input.dataset.key]=input.value;}));
    row.querySelector('.subitem-remove').addEventListener('click',()=>{subitemRows.splice(Number(row.dataset.subitemIndex),1);renderSubitemRows();});
    row.querySelectorAll('[data-move]').forEach(button=>button.addEventListener('click',()=>{const i=Number(row.dataset.subitemIndex),j=button.dataset.move==='up'?i-1:i+1;if(j<0||j>=subitemRows.length)return;const [item]=subitemRows.splice(i,1);subitemRows.splice(j,0,item);renderSubitemRows();}));
    row.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',row.dataset.subitemIndex);row.classList.add('dragging');});
    row.addEventListener('dragend',()=>row.classList.remove('dragging'));
    row.addEventListener('dragover',e=>e.preventDefault());
    row.addEventListener('drop',e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain')),to=Number(row.dataset.subitemIndex);if(from===to)return;const [moved]=subitemRows.splice(from,1);subitemRows.splice(to,0,moved);renderSubitemRows();});
  });
}
async function saveSubItineraryManager(){
  const rows=[...$('#subItineraryAdminRows').querySelectorAll('.subitem-admin-row')];
  rows.forEach((row,i)=>{const item=subitemRows[i];row.querySelectorAll('[data-key]').forEach(input=>item[input.dataset.key]=input.value.trim());item.parentScheduleId=subitemParentId;item.sortOrder=i;item.responsibleName=memberOptions.find(m=>m.id===item.responsibleMemberId)?.name||'';});
  const invalid=subitemRows.findIndex(x=>!x.time||!x.activityName||!x.responsibleMemberId);if(invalid>=0){showToast(`請完整填寫第 ${invalid+1} 筆小行程的時間、名稱與負責人。`);return;}
  const batch=sdk.writeBatch(db);const old=await sdk.getDocs(sdk.query(sdk.collection(db,'scheduleSubItems'),sdk.where('parentScheduleId','==',subitemParentId)));
  const retained=new Set(subitemRows.map(x=>x.id).filter(Boolean));old.docs.filter(d=>!retained.has(d.id)).forEach(d=>batch.delete(d.ref));
  subitemRows.forEach(item=>{const ref=item.id?sdk.doc(db,'scheduleSubItems',item.id):sdk.doc(sdk.collection(db,'scheduleSubItems'));const data={parentScheduleId:item.parentScheduleId,time:item.time,activityName:item.activityName,description:item.description||'',location:item.location||'',responsibleMemberId:item.responsibleMemberId,responsibleName:item.responsibleName,sortOrder:item.sortOrder,isPublished:true,updatedAt:sdk.serverTimestamp()};if(item.id)batch.set(ref,data,{merge:true});else batch.set(ref,{...data,createdAt:sdk.serverTimestamp()});});
  await batch.commit();$('#subItineraryAdminDialog').close();showToast('小行程已全部儲存');
}
function dateOptions(selected=''){
  const options=[];const start=new Date(`${missionDateRange.start}T00:00:00`);const end=new Date(`${missionDateRange.end}T00:00:00`);
  if(Number.isNaN(start.getTime())||Number.isNaN(end.getTime())||end<start)return selected?`<option value="${escapeHTML(selected)}" selected>${escapeHTML(selected)}</option>`:'';
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const value=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const day=Math.round((d-start)/86400000)+1;const label=`Day ${day} · ${value}`;
    options.push(`<option value="${value}" ${selected===value?'selected':''}>${label}</option>`);
  }
  if(selected&&!options.some(x=>x.includes(`value="${selected}"`)))options.unshift(`<option value="${escapeHTML(selected)}" selected>${escapeHTML(selected)}</option>`);
  return options.join('');
}
function timeParts(value){
  if(!value)return {hour:'9',minute:'00',ampm:'AM'};
  if(value?.toDate)value=value.toDate();
  if(value instanceof Date && !Number.isNaN(value.getTime())){
    const h=value.getHours();return {hour:String(h%12||12),minute:String(value.getMinutes()).padStart(2,'0'),ampm:h>=12?'PM':'AM'};
  }
  const match=String(value).match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if(!match)return {hour:'9',minute:'00',ampm:'AM'};
  let h=Number(match[1]),ampm=(match[3]||'').toUpperCase();
  if(!ampm){ampm=h>=12?'PM':'AM';h=h%12||12;}
  return {hour:String(h),minute:match[2],ampm};
}
function timeSelects(name,parts,withId=true){
  const hours=Array.from({length:12},(_,i)=>String(i+1));
  const minutes=Array.from({length:60},(_,i)=>String(i).padStart(2,'0'));
  return `<div class="time-select-group"><select ${withId?`id="field-${name}"`:""} name="${name}__ampm" aria-label="上午或下午"><option ${parts.ampm==='AM'?'selected':''}>AM</option><option ${parts.ampm==='PM'?'selected':''}>PM</option></select><select name="${name}__hour" aria-label="小時">${hours.map(v=>`<option value="${v}" ${parts.hour===v?'selected':''}>${v}</option>`).join('')}</select><span>:</span><select name="${name}__minute" aria-label="分鐘">${minutes.map(v=>`<option value="${v}" ${parts.minute===v?'selected':''}>${v}</option>`).join('')}</select></div>`;
}
function dateTimeParts(value){
  const date=value?.toDate?value.toDate():value?new Date(value):null;
  if(!date||Number.isNaN(date.getTime()))return {date:'',...timeParts('')};
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Vientiane',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',minute:'2-digit',hour12:true}).formatToParts(date);
  const get=t=>parts.find(p=>p.type===t)?.value||'';
  return {date:`${get('year')}-${get('month')}-${get('day')}`,hour:String(Number(get('hour'))),minute:get('minute'),ampm:get('dayPeriod').toUpperCase()};
}
function fieldControl(field,value){
  const id=`field-${field.key}`;const required=field.required?'required':'';const hint=field.hint?`<small class="hint">${escapeHTML(field.hint)}</small>`:'';
  if(field.type==='checkbox')return `<div class="field checkbox-field"><input id="${id}" name="${field.key}" type="checkbox" ${value===true?'checked':''}><label for="${id}">${escapeHTML(field.label)}</label></div>`;
  let control='';
  if(field.type==='memberSingle'){const selected=value??'';control=`<select id="${id}" name="${field.key}" ${required}><option value="">請選擇負責人</option>${memberOptions.map(m=>`<option value="${escapeHTML(m.id)}" ${selected===m.id?'selected':''}>${escapeHTML(m.name)}</option>`).join('')}</select>`;}
  else if(field.type==='members'){
    const selected=new Set(Array.isArray(value)?value:[]);
    const choices=memberOptions.length?memberOptions.map(member=>`<label class="member-choice"><input type="checkbox" name="${field.key}" value="${escapeHTML(member.id)}" ${selected.has(member.id)?'checked':''}><span><strong>${escapeHTML(member.name)}</strong><small>${escapeHTML([member.country,member.organization].filter(Boolean).join(' · '))}</small></span></label>`).join(''):'<p class="hint">請先到「團隊成員」新增成員，這裡就會出現可勾選名單。</p>';
    return `<fieldset class="field full-width member-picker"><legend>${escapeHTML(field.label)}${field.required?' *':''}</legend><div class="member-choice-grid">${choices}</div>${hint}</fieldset>`;
  }
  if(field.type==='time12'){control=timeSelects(field.key,timeParts(value));}
  else if(field.type==='datetime12'){const parts=dateTimeParts(value);control=`<input id="${id}" class="datetime-date" type="date" name="${field.key}__date" value="${escapeHTML(parts.date)}" aria-label="日期">${timeSelects(field.key,parts,false)}`;}
  else if(field.type==='scheduleItems'){const selected=value??'';control=`<select id="${id}" name="${field.key}"><option value="">未指定專案（一般任務）</option>${scheduleOptions.map(item=>`<option value="${escapeHTML(item.id)}" ${selected===item.id?'selected':''}>${escapeHTML(item.date||'未定日期')} · ${escapeHTML(item.title||'未命名行程')}</option>`).join('')}</select>`;}
  else if(field.type==='textarea')control=`<textarea id="${id}" name="${field.key}" ${required}>${escapeHTML(value??'')}</textarea>`;
  else if(field.type==='select'){const selected=value??field.default??'';control=`<select id="${id}" name="${field.key}" ${required}><option value="">請選擇</option>${(field.options||[]).map(option=>`<option value="${escapeHTML(option)}" ${String(selected)===option?'selected':''}>${escapeHTML(option)}</option>`).join('')}</select>`;}
  else if(field.type==='missionDate')control=`<select id="${id}" name="${field.key}" ${required}><option value="">請選擇 Mission 日期</option>${dateOptions(value||'')}</select>`;
  else {let val=value??field.default??'';if(field.type==='datetime')val=toDateInput(val);control=`<input id="${id}" name="${field.key}" type="${field.type==='datetime'?'datetime-local':field.type}" value="${escapeHTML(val)}" ${required} ${field.type==='number'?'step="1"':''}>`;}
  return `<div class="field ${field.full?'full-width':''}"><label for="${id}">${escapeHTML(field.label)}${field.required?' *':''}</label>${control}${hint}</div>`;
}
async function loadFormDependencies(){
  try{
    const [membersSnap,missionSnap,scheduleSnap]=await Promise.all([sdk.getDocs(sdk.collection(db,'members')),sdk.getDoc(sdk.doc(db,'mission','mission-03')),sdk.getDocs(sdk.collection(db,'schedule'))]);
    memberOptions=membersSnap.docs.map(doc=>({id:doc.id,name:doc.data().fullName||doc.id,country:doc.data().country||'',organization:doc.data().organization||''}));
    scheduleOptions=scheduleSnap.docs.map(doc=>({id:doc.id,...doc.data()})).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.startTime||'').localeCompare(String(b.startTime||'')));
    if(missionSnap.exists()){const m=missionSnap.data();missionDateRange={start:m.startDate||missionDateRange.start,end:m.endDate||missionDateRange.end};}
  }catch(error){console.warn('Form dependencies unavailable',error);}
}
async function openEditor(id='',data={}){
  editingId=id||null;originalRecord={...data};await loadFormDependencies();const schema=SCHEMAS[activeCollection]||[];
  if(activeCollection==='mission'&&!id)$('#dialogDescription').textContent='Mission 基本資料使用固定文件 ID mission-03。';
  else if(activeCollection==='accommodation')$('#dialogDescription').textContent='每筆資料代表一間房間。儲存後會公開顯示房號、入住成員及房間人數。';
  else $('#dialogDescription').textContent='公開內容請使用英文填寫；負責人員可從團隊成員名單複選。';
  $('#dialogTitle').textContent=editingId?'編輯資料':'新增資料';$('#dialogEyebrow').textContent=collectionMeta(activeCollection).title;
  $('#formFields').innerHTML=schema.map(field=>fieldControl(field,data[field.key])).join('');$('#dialogError').textContent='';$('#recordDialog').showModal();
}
function collectFormData(){
  const result={...originalRecord};
  for(const field of (SCHEMAS[activeCollection]||[])){
    let value;
    if(field.type==='members')value=[...document.querySelectorAll(`[name="${field.key}"]:checked`)].map(input=>input.value);
    else if(field.type==='time12'){const a=$(`[name="${field.key}__ampm"]`)?.value,h=$(`[name="${field.key}__hour"]`)?.value,m=$(`[name="${field.key}__minute"]`)?.value;value=a&&h&&m?`${h.padStart(2,'0')}:${m} ${a}`:'';}
    else if(field.type==='datetime12'){const d=$(`[name="${field.key}__date"]`)?.value,a=$(`[name="${field.key}__ampm"]`)?.value,h=Number($(`[name="${field.key}__hour"]`)?.value),m=Number($(`[name="${field.key}__minute"]`)?.value);if(!d)value=null;else{const hour=(h%12)+(a==='PM'?12:0);const [y,mo,day]=d.split('-').map(Number);value=new Date(Date.UTC(y,mo-1,day,hour-7,m));}}
    else {const input=$(`[name="${field.key}"]`);if(!input)continue;
      if(field.type==='checkbox')value=input.checked;
      else if(field.type==='number')value=input.value===''?0:Number(input.value);
      else if(field.type==='datetime'){if(!input.value)value=null;else{const [datePart,timePart]=input.value.split('T');const [year,month,day]=datePart.split('-').map(Number);const [hour,minute]=timePart.split(':').map(Number);value=new Date(Date.UTC(year,month-1,day,hour-7,minute));}}
      else value=input.value.trim();
    }
    if(value===null||value===''||(Array.isArray(value)&&!value.length))delete result[field.key];else result[field.key]=value;
  }
  if(activeCollection==='schedule'){delete result.kind;delete result.sortOrder;if(result.date){const start=new Date(`${missionDateRange.start}T00:00:00`);const chosen=new Date(`${result.date}T00:00:00`);result.dayNumber=Math.round((chosen-start)/86400000)+1;result.lead=memberOptions.filter(m=>result.leadMemberIds?.includes(m.id)).map(m=>m.name).join(', ');result.leadNames=memberOptions.filter(m=>result.leadMemberIds?.includes(m.id)).map(m=>m.name);}}

  if(activeCollection==='tasks'){delete result.group;delete result.sortOrder;result.owner=memberOptions.filter(m=>result.ownerMemberIds?.includes(m.id)).map(m=>m.name).join(', ');result.ownerNames=memberOptions.filter(m=>result.ownerMemberIds?.includes(m.id)).map(m=>m.name);const linked=scheduleOptions.find(item=>item.id===result.scheduleId);result.projectTitle=linked?.title||'';result.projectDate=linked?.date||'';}

  if(activeCollection==='flights'){delete result.flightCode;delete result.sortOrder;result.memberNames=memberOptions.filter(m=>result.memberIds?.includes(m.id)).map(m=>m.name);}
  if(activeCollection==='accommodation'){for(const key of ['hotelName','description','address','phone','websiteURL','mapURL','imageURL','checkInTime','checkOutTime','airportTransferEstimate','status','sortOrder'])delete result[key];result.memberNames=memberOptions.filter(m=>result.memberIds?.includes(m.id)).map(m=>m.name);result.isPublished=true;}
  return result;
}
async function saveRecord(event){
  event.preventDefault();$('#dialogError').textContent='';const save=$('#saveButton');save.disabled=true;save.textContent='儲存中…';
  try{
    const data=collectFormData();
    if(activeCollection==='accommodation' && (data.memberIds||[]).length>Number(data.roomCapacity||1)) throw new Error('入住成員人數不可超過房間設定人數。');
    for(const field of (SCHEMAS[activeCollection]||[]))if(field.required&&(data[field.key]===undefined||data[field.key]===''||(Array.isArray(data[field.key])&&!data[field.key].length)))throw new Error(`請填寫「${field.label}」。`);
    for(const field of (SCHEMAS[activeCollection]||[]))if(['datetime','datetime12'].includes(field.type)&&data[field.key] instanceof Date)data[field.key]=sdk.Timestamp.fromDate(data[field.key]);
    if(['mission','schedule','tasks','members','flights','accommodation','logistics'].includes(activeCollection))data.isPublished=true;
    if(activeCollection==='tasks')data.isActive=true;
    const fixedId=activeCollection==='mission'?'mission-03':activeCollection==='systemSettings'?'public':'';
    const id=editingId||fixedId;
    if(editingId)await sdk.updateDoc(sdk.doc(db,activeCollection,editingId),{...data,updatedAt:sdk.serverTimestamp()});
    else if(id)await sdk.setDoc(sdk.doc(db,activeCollection,id),{...data,createdAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()},{merge:true});
    else await sdk.addDoc(sdk.collection(db,activeCollection),{...data,createdAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()});
    $('#recordDialog').close();showToast('資料已儲存');await loadCollection(activeCollection);await loadDashboard();
  }catch(error){console.error(error);$('#dialogError').textContent=error.message||'儲存失敗，請稍後再試。';}
  finally{save.disabled=false;save.textContent='儲存資料';}
}
async function deleteRecord(id){if(!confirm(`確定刪除「${id}」？此操作無法復原。`))return;try{if(activeCollection==='schedule'){const children=await sdk.getDocs(sdk.query(sdk.collection(db,'scheduleSubItems'),sdk.where('parentScheduleId','==',id)));const batch=sdk.writeBatch(db);children.docs.forEach(d=>batch.delete(d.ref));batch.delete(sdk.doc(db,'schedule',id));await batch.commit();}else await sdk.deleteDoc(sdk.doc(db,activeCollection,id));showToast('資料已刪除');await loadCollection(activeCollection);await loadDashboard();}catch(error){console.error(error);showToast(`刪除失敗：${error.message}`);}}

$('#loginForm').addEventListener('submit',async event=>{event.preventDefault();setLoginError('');$('#loginButton').disabled=true;try{await sdk.signInWithEmailAndPassword(auth,$('#emailInput').value.trim(),$('#passwordInput').value);}catch(error){console.error(error);setLoginError('登入失敗，請確認 Email、密碼及帳號狀態。');}finally{$('#loginButton').disabled=false;}});
$('#logoutButton').addEventListener('click',()=>sdk.signOut(auth));$('#createButton').addEventListener('click',()=>openEditor());$('#recordForm').addEventListener('submit',saveRecord);
$('#closeDialog').addEventListener('click',()=>$('#recordDialog').close());$('#cancelButton').addEventListener('click',()=>$('#recordDialog').close());
$('#recordSearch').addEventListener('input',event=>{const query=event.target.value.toLowerCase();const filtered=cachedRecords.filter(({id,data})=>`${id} ${JSON.stringify(data)}`.toLowerCase().includes(query));renderRecordRows(filtered,activeCollection);});
$('#menuButton').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#addSubitemButton').addEventListener('click',()=>{subitemRows.push({});renderSubitemRows();});
$('#saveSubitemsButton').addEventListener('click',saveSubItineraryManager);
$('#closeSubitemsButton').addEventListener('click',()=>$('#subItineraryAdminDialog').close());
$('#cancelSubitemsButton').addEventListener('click',()=>$('#subItineraryAdminDialog').close());
initialise();
