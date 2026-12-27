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
function renderSchedule(records) {
  const host = $('#scheduleContent'); if (!host) return;
  const activeTab = $('.day-tab.active')?.dataset.day || '1';
  const isPreparation = activeTab === 'before';
  const dayRecords = records
    .filter(item => String(item.dayNumber ?? item.day ?? '') === activeTab || (isPreparation && item.kind === 'preparation'))
    .sort((a,b)=>scheduleMinutes(a.startTime || a.time)-scheduleMinutes(b.startTime || b.time));

  if (!dayRecords.length) {
    host.innerHTML = `<div class="flow-heading"><div><h4>${isPreparation?'Preparation checkpoints':'Confirmed programme'}</h4><p>Latest information from the Mission 3 organiser</p></div><span class="flow-state">LIVE DATA</span></div><p class="flow-note">No published programme items for this date yet.</p>`;
    return;
  }

  const tableRows = dayRecords.map(item => `
    <tr>
      <td>${esc(item.startTime||item.time||item.date||'TBC')}${item.endTime?` – ${esc(item.endTime)}`:''}</td>
      <td>${esc(item.title||item.item||item.checkpoint||'')}</td>
      <td>${esc(item.description||item.details||'')}</td>
      <td>${esc(item.venue||item.address||'TBC')}<br><strong>${esc(item.lead||item.leadNames?.join(', ')||'')}</strong></td>
    </tr>`).join('');

  const mobileCards = dayRecords.map(item => {
    const time = isPreparation ? (item.date||item.startTime||item.time||'TBC') : `${item.startTime||item.time||'TBC'}${item.endTime?` – ${item.endTime}`:''}`;
    const title = item.title||item.item||item.checkpoint||'';
    const details = item.description||item.details||'';
    const venue = item.venue||item.address||'';
    const lead = item.lead||(Array.isArray(item.leadNames)?item.leadNames.join(', '):'');
    return `<article class="schedule-mobile-card">
      <div class="schedule-mobile-time">${esc(time)}</div>
      <h5>${esc(title)}</h5>
      ${details?`<p>${esc(details)}</p>`:''}
      ${!isPreparation && venue?`<div class="schedule-mobile-meta"><span>VENUE</span><strong>${esc(venue)}</strong></div>`:''}
      ${lead?`<div class="schedule-mobile-meta"><span>${isPreparation?'RESPONSIBLE LEAD':'LEAD'}</span><strong>${esc(lead)}</strong></div>`:''}
    </article>`;
  }).join('');

  host.innerHTML = `
    <div class="flow-heading"><div><h4>${isPreparation?'Preparation checkpoints':'Confirmed programme'}</h4><p>Latest information from the Mission 3 organiser</p></div><span class="flow-state">LIVE DATA</span></div>
    <div class="flow-table-wrap"><table class="flow-table"><thead><tr><th>${isPreparation?'DATE':'TIME'}</th><th>${isPreparation?'CHECKPOINT':'ACTIVITY'}</th><th>DETAILS</th><th>VENUE / LEAD</th></tr></thead><tbody>${tableRows}</tbody></table></div>
    <div class="schedule-mobile-list">${mobileCards}</div>`;
}

function renderFlights(records) {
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
  const host = section.querySelector('.logistics-grid,.attire-panel,.risk-grid,.dynamic-content'); if(!host) return;
  if (!records.length) { host.innerHTML = '<p class="muted">Details will be published when confirmed.</p>'; return; }
  if(kind==='logistics') host.innerHTML=records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map((item,i)=>`<article class="logistics-card"><span class="logistics-index">${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><span class="card-status">${esc(item.status||'UPDATED')}</span></article>`).join('');
  if(kind==='dress') host.innerHTML=records.sort((a,b)=>(a.dayNumber??0)-(b.dayNumber??0)).map(item=>`<div class="attire-row"><span class="attire-day">${esc(item.dayNumber??'')}</span><div class="attire-title"><strong>${esc(item.title)}</strong><small>${esc(item.subtitle||item.styleTag||'')}</small></div><p>${esc(item.description)}</p><span class="attire-tag">${esc(item.styleTag||'GUIDE')}</span></div>`).join('');
  if(kind==='risk') host.innerHTML=records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map((item,i)=>`<article class="risk-card"><span>RISK ${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.responsePlan||item.description)}</p><small>RESPONSE LEAD · ${esc(item.responseLead||'TO BE ASSIGNED')}</small></article>`).join('');
}
function renderMembers(records) {
  const section=ensureExtraSection('team-members','Meet the Mission 3 team','09 / TEAM MEMBERS');
  section.querySelector('.dynamic-content').innerHTML=records.length?`<div class="logistics-grid">${records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map(item=>`<article class="logistics-card">${item.photoURL?`<img src="${esc(item.photoURL)}" alt="${esc(item.fullName)}" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px">`:''}<h3>${esc(item.fullName)}</h3><p>${esc([item.position,item.organization,item.country].filter(Boolean).join(' · '))}</p></article>`).join('')}</div>`:'<p class="muted">Team profiles will be published when confirmed.</p>';
}
function renderAnnouncements(records) {
  const section=ensureExtraSection('announcements','Latest Mission updates','10 / ANNOUNCEMENTS');
  const now=Date.now(); const visible=records.filter(item=>!item.expiresAt || new Date(item.expiresAt.toDate?item.expiresAt.toDate():item.expiresAt).getTime()>now).sort((a,b)=>(b.publishedAt?.seconds||0)-(a.publishedAt?.seconds||0));
  section.querySelector('.dynamic-content').innerHTML=visible.length?visible.map(item=>`<article class="surface-panel" style="padding:20px;margin:12px 0"><span class="panel-eyebrow">${esc(item.category||'MISSION UPDATE')}</span><h3>${esc(item.title)}</h3><p>${esc(item.content)}</p></article>`).join(''):'<p class="muted">There are no new announcements at the moment.</p>';
}
function renderTransportation(records) {
  const section=ensureExtraSection('transportation','Transportation arrangements','11 / TRANSPORTATION');
  section.querySelector('.dynamic-content').innerHTML=records.length?`<div class="responsive-table"><table class="data-table"><thead><tr><th>DATE</th><th>PICKUP</th><th>FROM</th><th>TO</th><th>VEHICLE</th><th>NOTES</th></tr></thead><tbody>${records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map(item=>`<tr><td>${esc(item.date||'')}</td><td>${esc(item.pickupTime||'')}</td><td>${esc(item.pickupLocation||'')}</td><td>${esc(item.dropoffLocation||'')}</td><td>${esc(item.vehicleType||'')}</td><td>${esc(item.notes||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Transportation details will be published when confirmed.</p>';
}

export function subscribePublicData(db, fs) {
  const unsubscribers=[];
  let scheduleTabsBound = false;
  let currentScheduleRecords = [];
  const watch=(name,callback,where=true)=>{
    const ref=fs.collection(db,name); const query=where?fs.query(ref,fs.where('isPublished','==',true)):ref;
    unsubscribers.push(fs.onSnapshot(query,snapshot=>callback(snapshot.docs.map(doc=>({id:doc.id,...doc.data()}))),error=>console.warn(`Public ${name} listener:`,error)));
  };
  watch('schedule',records=>{
    currentScheduleRecords = records;
    renderSchedule(currentScheduleRecords);
    if (!scheduleTabsBound) { $$('.day-tab').forEach(tab=>tab.addEventListener('click',()=>renderSchedule(currentScheduleRecords))); scheduleTabsBound = true; }
  },false);
  watch('flights',renderFlights,false);
  watch('accommodation',renderAccommodation,false);
  // Room assignments are part of the public team itinerary and are displayed below the hotel profile.
  watch('logistics',records=>renderCards('logistics',records,'logistics'),false);
  watch('dressCode',records=>renderCards('dress-code',records,'dress'),false);
  watch('contingencies',records=>renderCards('contingency',records,'risk'),false);
  watch('members',renderMembers,false);
  watch('announcements',renderAnnouncements,false);
  watch('transportation',renderTransportation,false);
  watch('mission',records=>{
    const item=records.find(x=>x.id==='mission-03')||records[0]; if(!item)return;
    const description=$('.hero-description'); if(description&&item.description)description.textContent=item.description;
    const slogan=$('.hero-slogan'); if(slogan&&item.slogan)slogan.textContent=item.slogan.toUpperCase();
    const title=document.querySelector('title'); if(title&&item.name)title.textContent=`${item.name} | Team Laos`;
  },false);
  return ()=>unsubscribers.forEach(unsubscribe=>unsubscribe());
}
function $$(selector){return [...document.querySelectorAll(selector)];}
