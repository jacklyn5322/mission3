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
function renderSchedule(records) {
  const host = $('#scheduleContent'); if (!host) return;
  const activeTab = $('.day-tab.active')?.dataset.day || '1';
  const dayRecords = records.filter(item => String(item.dayNumber ?? item.day ?? '') === activeTab || (activeTab === 'before' && item.kind === 'preparation'))
    .sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
  if (!dayRecords.length) { host.innerHTML = '<p class="flow-note">No published programme items for this date yet.</p>'; return; }
  host.innerHTML = `<div class="flow-heading"><div><h4>${activeTab==='before'?'Preparation checkpoints':'Confirmed programme'}</h4><p>Latest information from the Mission 3 organiser</p></div><span class="flow-state">LIVE DATA</span></div><div class="flow-table-wrap"><table class="flow-table"><thead><tr><th>TIME</th><th>ACTIVITY</th><th>DETAILS</th><th>VENUE / LEAD</th></tr></thead><tbody>${dayRecords.map(item=>`<tr><td>${esc(item.startTime||item.time||item.date||'TBC')}${item.endTime?` – ${esc(item.endTime)}`:''}</td><td>${esc(item.title||item.item||'')}</td><td>${esc(item.description||'')}</td><td>${esc(item.venue||item.address||'TBC')}<br><strong>${esc(item.lead||'')}</strong></td></tr>`).join('')}</tbody></table></div>`;
}
function renderFlights(records) {
  const tbody = $('#travel .data-table tbody'); if (!tbody) return;
  tbody.innerHTML = records.length ? records.sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map(item=>`<tr><td>${esc(item.flightCode||'—')}</td><td>${esc(dateLabel(item.arrivalAt)||'—')}</td><td>${esc(dateLabel(item.departureAt)||'—')}</td></tr>`).join('') : '<tr><td colspan="3" class="empty-cell">Flight information will be published after confirmation.</td></tr>';
  const head = $('#travel .data-table thead'); if(head) head.innerHTML='<tr><th>FLIGHT CODE</th><th>ARRIVAL TIME</th><th>DEPARTURE TIME</th></tr>';
}
function renderAccommodation(records) {
  const section = $('#accommodation');
  const feature = $('#accommodation .hotel-feature');
  let empty = $('#accommodation .accommodation-empty');
  if (!records.length) {
    if (feature) feature.hidden = true;
    if (section && !empty) { empty = document.createElement('p'); empty.className='muted accommodation-empty'; empty.textContent='Accommodation information will be published when confirmed.'; section.append(empty); }
    return;
  }
  if (empty) empty.remove();
  if (feature) feature.hidden = false;
  const item = records[0];
  const title = $('#accommodation .hotel-main-copy h3'); if(title) title.textContent=item.hotelName||'Accommodation details';
  const description = $('#accommodation .hotel-description'); if(description) description.textContent=item.description||'';
  const photo = $('#accommodation .hotel-photo'); if(photo && item.imageURL) photo.src=item.imageURL;
  const website = $('#accommodation .hotel-actions .button'); if(website && item.websiteURL) website.href=item.websiteURL;
  const map = $('#accommodation .hotel-map-link'); if(map && item.mapURL) map.href=item.mapURL;
  const facts = $('#accommodation .hotel-facts');
  if(facts) facts.innerHTML=[['ADDRESS',item.address],['PHONE',item.phone],['CHECK-IN',item.checkInTime],['CHECK-OUT',item.checkOutTime],['AIRPORT TRANSFER',item.airportTransferEstimate]].filter(x=>x[1]).map(([k,v])=>`<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('');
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
  });
  watch('flights',renderFlights);
  watch('accommodation',renderAccommodation);
  watch('logistics',records=>renderCards('logistics',records,'logistics'));
  watch('dressCode',records=>renderCards('dress-code',records,'dress'));
  watch('contingencies',records=>renderCards('contingency',records,'risk'));
  watch('members',renderMembers);
  watch('announcements',renderAnnouncements);
  watch('transportation',renderTransportation);
  watch('mission',records=>{
    const item=records.find(x=>x.id==='mission-03')||records[0]; if(!item)return;
    const description=$('.hero-description'); if(description&&item.description)description.textContent=item.description;
    const slogan=$('.hero-slogan'); if(slogan&&item.slogan)slogan.textContent=item.slogan.toUpperCase();
    const title=document.querySelector('title'); if(title&&item.name)title.textContent=`${item.name} | Team Laos`;
  });
  return ()=>unsubscribers.forEach(unsubscribe=>unsubscribe());
}
function $$(selector){return [...document.querySelectorAll(selector)];}
