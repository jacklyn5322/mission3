const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel = value => {
  if (!value) return '';
  const date = value.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Vientiane',dateStyle:'medium',timeStyle:'short'}).format(date);
};
function ensureExtraSection(id, title, eyebrow) {
  let section = document.getElementById(id);
  if (section) return section;
  section = document.createElement('section'); section.id=id; section.className='content-section';
  section.innerHTML=`<div class="section-heading"><div><p class="overline"><span class="overline-mark"></span> ${esc(eyebrow)}</p><h2>${esc(title)}</h2></div></div><div class="dynamic-content"></div>`;
  document.querySelector('.site-footer')?.before(section);
  return section;
}
function scheduleMinutes(value){const m=String(value||'').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);if(!m)return 9999;let h=Number(m[1]);const ap=(m[3]||'').toUpperCase();if(ap){h=h%12+(ap==='PM'?12:0);}return h*60+Number(m[2]);}
let publicSubitems = [];
let publicFlights = [];
let selectedProgrammePerson = '';
let publicMembers = [];
function dateTimeParts(value) {
  if (!value) return { date: 'DATE TBC', time: 'TIME TBC' };
  const date = value.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return { date: String(value), time: '' };
  return {
    date: new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Vientiane', dateStyle: 'full' }).format(date),
    time: new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Vientiane', timeStyle: 'short' }).format(date)
  };
}
function renderTravelMovement(kind) {
  const arrival = kind === 'arrival';
  const rows = publicFlights.filter(item => arrival ? item.arrivalAt : item.departureAt);
  const title = arrival ? 'Team arrivals' : 'Team departures';
  const intro = arrival ? 'Arrival information for the delegation.' : 'Departure information for the delegation.';
  return `<section class="programme-travel-block ${arrival ? 'arrival-block' : 'departure-block'}">
    <div class="programme-travel-heading"><div><span>${arrival ? 'WELCOME TO VIENTIANE' : 'SAFE TRAVELS'}</span><h4>${title}</h4><p>${intro}</p></div><strong>${rows.length} ${rows.length === 1 ? 'RECORD' : 'RECORDS'}</strong></div>
    ${rows.length ? `<div class="programme-travel-list">${rows.map(item => { const parts = dateTimeParts(arrival ? item.arrivalAt : item.departureAt); return `<article class="programme-travel-row"><div><strong>${esc((item.memberNames || []).join(', ') || 'Team member')}</strong><small>${arrival ? 'ARRIVAL' : 'DEPARTURE'}</small></div><time><span class="programme-travel-date">${esc(parts.date)}</span>${parts.time ? `<span class="programme-travel-time">${esc(parts.time)}</span>` : ''}</time></article>`; }).join('')}</div>` : `<p class="programme-travel-empty">Flight ${arrival ? 'arrival' : 'departure'} details will appear here when confirmed in the admin dashboard.</p>`}
  </section>`;
}
function renderSchedule(records) {
  const host = $('#scheduleContent'); if (!host) return;
  const activeTab = $('.day-tab.active')?.dataset.day || '1';
  const isPreparation = activeTab === 'before';
  const people = [...document.querySelectorAll('#programmePersonSelect option')].filter(o=>o.value);
  const personSelect=$('#programmePersonSelect');
  if(personSelect){const keep=personSelect.value;personSelect.innerHTML='<option value="">Select your name</option>'+people.map(o=>`<option value="${esc(o.value)}">${esc(o.textContent)}</option>`).join('');personSelect.value=selectedProgrammePerson||keep;}
  const dayRecords=records.filter(item=>String(item.dayNumber??item.day??'')===activeTab||(isPreparation&&item.kind==='preparation')).sort((a,b)=>scheduleMinutes(a.startTime||a.time)-scheduleMinutes(b.startTime||b.time));
  const cards=dayRecords.map((item,index)=>{
    const time=isPreparation?(item.date||item.startTime||item.time||'DATE TBC'):`${item.startTime||item.time||'TIME TBC'}${item.endTime?` – ${item.endTime}`:''}`;
    const title=item.title||item.item||item.checkpoint||'Untitled activity';
    const subs=publicSubitems.filter(x=>x.parentId===item.id).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
    const ownerIds=item.leadMemberIds||[];
    const mine=selectedProgrammePerson && (ownerIds.includes(selectedProgrammePerson) || publicSubitems.some(child=>child.parentId===item.id && child.responsiblePersonId===selectedProgrammePerson));
    return `<button type="button" class="programme-parent-card ${mine?'programme-person-match':''}" data-open-programme="${esc(item.id)}"><span class="programme-parent-time">${esc(time)}</span><span class="programme-parent-copy"><small>MAIN ACTIVITY · ${subs.length} DETAILS</small><strong>${esc(title)}</strong><span>${esc(item.description||'Open to view the detailed activity plan.')}</span>${item.dressCode?`<span class="programme-dress-code"><strong>DRESS CODE</strong> ${esc(item.dressCode)}</span>`:''}</span><span class="programme-open-indicator">VIEW DETAILS ↗</span></button>`;
  }).join('');
  host.innerHTML=`<div class="flow-heading"><div><h4>${isPreparation?'Preparation checkpoints':'Main activities'}</h4><p>Select a main activity to view its sub-itinerary.</p></div><span class="flow-state">LIVE DATA</span></div>${cards?`<div class="programme-parent-list">${cards}</div>`:`<div class="programme-empty-state"><h5>${isPreparation?'Preparation plan in progress':'Programme details are being prepared'}</h5><p>No main activities have been published for this date yet.</p></div>`}${activeTab === '1' ? renderTravelMovement('arrival') : ''}${activeTab === '4' ? renderTravelMovement('departure') : ''}`;
  host.querySelectorAll('[data-open-programme]').forEach(button=>button.addEventListener('click',()=>openProgrammeDetail(button.dataset.openProgramme,records)));
}
function openProgrammeDetail(parentId, records){
  const parent=records.find(x=>x.id===parentId); if(!parent)return;
  const dialog=$('#programmeDetailDialog'); if(!dialog)return;
  const subs=publicSubitems.filter(x=>x.parentId===parentId).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
  $('#programmeDetailTitle').textContent=parent.title||'Programme details';
  const personSelect=$('#programmeDetailPersonSelect');
  if(personSelect){
    const current=personSelect.value || selectedProgrammePerson;
    personSelect.innerHTML='<option value="">Select your name</option>'+publicMembers.map(member=>`<option value="${esc(member.id)}">${esc(member.fullName||member.id)}</option>`).join('');
    personSelect.value=current;
  }
  const renderDetails=(personId='')=>{
    const selected=publicMembers.find(member=>member.id===personId);
    const selectedName=selected?.fullName||'';
    const filtered=subs.filter(item=>!personId || item.responsiblePersonId===personId || (selectedName && item.responsiblePerson===selectedName));
    $('#programmeDetailBody').innerHTML=`${parent.dressCode?`<div class="programme-parent-dress-code"><strong>MAIN ACTIVITY DRESS CODE</strong><span>${esc(parent.dressCode)}</span></div>`:''}${filtered.length?`<div class="programme-detail-list">${filtered.map(x=>`<article class="programme-detail-item ${personId && (x.responsiblePersonId===personId || (selectedName && x.responsiblePerson===selectedName))?'programme-person-match':''}"><div class="programme-detail-time">${esc(x.time||'TIME TBC')}</div><div><h3>${esc(x.activityName||x.title||'Activity')}</h3>${x.description?`<p>${esc(x.description)}</p>`:''}<dl>${x.location?`<div><dt>LOCATION</dt><dd>${esc(x.location)}</dd></div>`:''}${x.dressCode?`<div><dt>DRESS CODE</dt><dd>${esc(x.dressCode)}</dd></div>`:''}${x.responsiblePerson?`<div><dt>RESPONSIBLE PERSON</dt><dd>${esc(x.responsiblePerson)}</dd></div>`:''}</dl></div></article>`).join('')}</div>`:`<p class="programme-empty-state">${subs.length?'No activities are assigned to this team member.':'Detailed sub-itinerary has not been added yet.'}</p>`}`;
  };
  renderDetails(personSelect?.value||selectedProgrammePerson);
  if(personSelect) personSelect.onchange=()=>renderDetails(personSelect.value);
  if(!dialog.open)dialog.showModal();
}

function renderFlights(records) {
  publicFlights = records || [];
  const tbody = $('#travel .data-table tbody'); if (!tbody) return;
  tbody.innerHTML = records.length ? records.map(item=>`<tr><td>${esc((item.memberNames||[]).join(', ')||'—')}</td><td>${esc(dateLabel(item.arrivalAt)||'—')}</td><td>${esc(dateLabel(item.departureAt)||'—')}</td></tr>`).join('') : '<tr><td colspan="3" class="empty-cell">Travel information will be published after confirmation.</td></tr>';
  const head = $('#travel .data-table thead'); if(head) head.innerHTML='<tr><th>TEAM MEMBER(S)</th><th>ARRIVAL TIME</th><th>DEPARTURE TIME</th></tr>';
}
function renderAccommodation(records) {
  // Hotel details are intentionally kept as the static, curated content in index.html.
  // Room assignments are a separate public list managed from the admin dashboard.
  const feature = $('#accommodation .hotel-feature');
  if (feature) feature.hidden = false;

  const host = $('#roomAssignments');
  if (!host) return;

  const rooms = records
    .sort((a,b) => String(a.roomName || '').localeCompare(String(b.roomName || ''), 'en', {numeric:true}));

  if (!rooms.length) {
    host.innerHTML = '<p class="muted room-assignment-empty">Room assignments will be published when confirmed.</p>';
    return;
  }

  host.innerHTML = `<div class="room-assignment-grid">${rooms.map(item => {
    const names = Array.isArray(item.memberNames) ? item.memberNames : [];
    const capacity = Number(item.roomCapacity || names.length || 1);
    return `<article class="room-assignment-card">
      <div class="room-assignment-card-top"><span class="panel-eyebrow">ROOM ASSIGNMENT</span><span class="room-capacity">${names.length}/${capacity} GUEST${capacity===1?'':'S'}</span></div>
      <h3>${esc(item.roomName || 'Room')}</h3>
      <ul>${(names.length ? names : ['To be assigned']).map(name => `<li>${esc(name)}</li>`).join('')}</ul>
    </article>`;
  }).join('')}</div>`;
}
function renderCards(sectionId, records, kind) {
  const section = document.getElementById(sectionId); if(!section) return;
  const host = section.querySelector('.logistics-grid,.risk-grid,.dynamic-content'); if(!host) return;
  if (!records.length) { host.innerHTML = '<p class="muted">Details will be published when confirmed.</p>'; return; }
  if(kind==='logistics') host.innerHTML=records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map((item,i)=>`<article class="logistics-card"><span class="logistics-index">${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><span class="card-status">${esc(item.status||'UPDATED')}</span></article>`).join('');
  if(kind==='risk') host.innerHTML=records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map((item,i)=>`<article class="risk-card"><span>RISK ${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.responsePlan||item.description)}</p><small>RESPONSE LEAD · ${esc(item.responseLead||'TO BE ASSIGNED')}</small></article>`).join('');
}
function renderMembers(records) {
  const host = $('#teamMembersContent');
  if (!host) return;
  const members = [...records].sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
  host.innerHTML = members.length ? `<div class="team-member-grid">${members.map(item => `<article class="team-member-card">
    ${item.photoURL ? `<img src="${esc(item.photoURL)}" alt="${esc(item.fullName || 'Team member')}" loading="lazy">` : `<div class="team-member-placeholder" aria-hidden="true">${esc((item.fullName || '?').trim().charAt(0).toUpperCase())}</div>`}
    <div class="team-member-copy"><span class="panel-eyebrow">${esc(item.country || 'APDC TEAM')}</span><h3>${esc(item.fullName || 'Team member')}</h3><p>${esc([item.position,item.organization].filter(Boolean).join(' · ') || 'Mission 3 delegation')}</p></div>
  </article>`).join('')}</div>` : '<p class="muted">Team profiles will be published when confirmed.</p>';
}
export function subscribePublicData(db, fs) {
  const unsubscribers=[];
  let scheduleTabsBound = false;
  let currentScheduleRecords = [];
  const watch=(name,callback,where=true)=>{
    const ref=fs.collection(db,name); const query=where?fs.query(ref,fs.where('isPublished','==',true)):ref;
    unsubscribers.push(fs.onSnapshot(query,snapshot=>callback(snapshot.docs.map(doc=>({id:doc.id,...doc.data()}))),error=>console.warn(`Public ${name} listener:`,error)));
  };
  watch('schedule',records=>{currentScheduleRecords=records;renderSchedule(currentScheduleRecords);if(!scheduleTabsBound){$$('.day-tab').forEach(tab=>tab.addEventListener('click',()=>renderSchedule(currentScheduleRecords)));scheduleTabsBound=true;}},false);
  watch('scheduleSubitems',records=>{publicSubitems=records;renderSchedule(currentScheduleRecords);},false);
  watch('members',records=>{publicMembers=records.slice().sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));const select=$('#programmePersonSelect');if(select){const current=selectedProgrammePerson;select.innerHTML='<option value="">Select your name</option>'+records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map(m=>`<option value="${esc(m.id)}">${esc(m.fullName||m.id)}</option>`).join('');select.value=current;}renderSchedule(currentScheduleRecords);},false);
  $('#programmePersonSelect')?.addEventListener('change',e=>{selectedProgrammePerson=e.target.value;renderSchedule(currentScheduleRecords);});
  $('#closeProgrammeDetail')?.addEventListener('click',()=>$('#programmeDetailDialog')?.close());
  $('#programmeDetailDialog')?.addEventListener('click',e=>{if(e.target.id==='programmeDetailDialog')e.target.close();});
  watch('flights',records=>{renderFlights(records);renderSchedule(currentScheduleRecords);},false);
  watch('accommodation',renderAccommodation,false);
  // Room assignments are part of the public team itinerary and are displayed below the hotel profile.
  watch('logistics',records=>renderCards('logistics',records,'logistics'),false);
  watch('members',renderMembers,false);
  watch('mission',records=>{
    const item=records.find(x=>x.id==='mission-03')||records[0]; if(!item)return;
    const description=$('.hero-description'); if(description&&item.description)description.textContent=item.description;
    const slogan=$('.hero-slogan'); if(slogan&&item.slogan)slogan.textContent=item.slogan.toUpperCase();
    const title=document.querySelector('title'); if(title&&item.name)title.textContent=`${item.name} | Team Laos`;
  },false);
  return ()=>unsubscribers.forEach(unsubscribe=>unsubscribe());
}
function $$(selector){return [...document.querySelectorAll(selector)];}
