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

  const cards = dayRecords.map((item,index) => {
    const time = isPreparation ? (item.date || item.startTime || item.time || 'DATE TBC') : `${item.startTime || item.time || 'TIME TBC'}${item.endTime ? ` – ${item.endTime}` : ''}`;
    const title = item.title || item.item || item.checkpoint || 'Untitled activity';
    const description = item.description || item.details || '';
    const steps = String(item.flow || '').split(/\r?\n/).map(step=>step.trim()).filter(Boolean);
    const venue = item.venue || item.address || '';
    const lead = item.lead || (Array.isArray(item.leadNames) ? item.leadNames.join(', ') : '');
    return `<article class="programme-activity-card">
      <div class="programme-activity-time"><span>${String(index+1).padStart(2,'0')}</span><strong>${esc(time)}</strong></div>
      <div class="programme-activity-main">
        <div class="programme-activity-heading"><div><span class="programme-activity-kicker">${isPreparation ? 'PREPARATION CHECKPOINT' : 'MAIN ACTIVITY'}</span><h5>${esc(title)}</h5></div><span class="programme-activity-dot" aria-hidden="true"></span></div>
        ${description ? `<p class="programme-activity-description">${esc(description)}</p>` : ''}
        ${steps.length ? `<div class="programme-subactivities"><div class="programme-subactivities-label">ACTIVITY FLOW <span>${steps.length} STEPS</span></div><ol>${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></div>` : ''}
        ${item.dressCode ? `<div class="programme-dress-code"><span>ATTIRE</span><strong>${esc(item.dressCode)}</strong></div>` : ''}
        ${(venue || lead) ? `<div class="programme-activity-meta">${venue ? `<div><span>VENUE</span><strong>${esc(venue)}</strong></div>` : ''}${lead ? `<div><span>${isPreparation?'RESPONSIBLE LEAD':'LEAD'}</span><strong>${esc(lead)}</strong></div>` : ''}</div>` : ''}
      </div>
    </article>`;
  }).join('');

  host.innerHTML = `
    <div class="flow-heading"><div><h4>${isPreparation?'Preparation checkpoints':'Confirmed programme'}</h4><p>Each main activity is followed by its own step-by-step flow.</p></div><span class="flow-state">LIVE DATA</span></div>
    ${cards ? `<div class="programme-activity-list">${cards}</div>` : `<div class="programme-empty-state"><span class="programme-empty-icon">＋</span><h5>${isPreparation?'Preparation plan in progress':'Programme details are being prepared'}</h5><p>No activities have been published for this date yet. Confirmed main activities and their sub-steps will appear here.</p></div>`}`;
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
