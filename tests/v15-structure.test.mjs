import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
describe('Mission 3 V15.3 requested implementation',()=>{
 it('renders the live Mission 3 countdown and final-day stop state',()=>{const s=read('js/app.js');expect(s).toContain('2027-03-12T00:00:00+07:00');expect(s).toContain('2027-03-16T00:00:00+07:00');expect(s).toContain('MISSION 3 BEGINS IN');expect(s).toContain('MISSION 3 IS NOW IN PROGRESS');expect(s).toContain('MISSION 3 HAS CONCLUDED');expect(s).toContain('setInterval(updateCountdown, 1000)');});
 it('moves the member selector into Daily Programme',()=>{const h=read('index.html');expect(h).toContain('id="programmePersonSelect"');expect(h).not.toContain('id="taskHighlightPerson"');});
 it('opens a parent-only detail modal for child itinerary records',()=>{const h=read('index.html'),p=read('js/services/public-data.js');expect(h).toContain('programmeDetailDialog');expect(p).toContain('openProgrammeDetail');expect(p).toContain("watch('scheduleSubitems'");});
 it('supports bulk child CRUD and persistent ordering in admin',()=>{const a=read('admin/js/admin-app.js');for(const s of ['sdk.writeBatch(db)','activityName','responsiblePersonId','sortOrder','batch.delete','addSubitinerary'])expect(a).toContain(s);});
 it('groups tasks into one project/person card with vertical rows',()=>{const a=read('js/app.js'),h=read('index.html');expect(h).toContain('data-task-view="project"');expect(h).toContain('data-task-view="person"');expect(a).toContain('task-group-card');expect(a).toContain('task-group-list');});
 it('removes Attire Guide and its admin collection',()=>{const h=read('index.html'),a=read('admin/js/admin-app.js'),r=read('firestore.rules');expect(h).not.toContain('ATTIRE GUIDE');expect(a).not.toContain("id:'dressCode'");expect(r).not.toContain('match /dressCode/');});
 it('uses local emulators in preview and retains production isolation',()=>{const p=JSON.parse(read('package.json')),a=read('js/app.js'),ad=read('admin/js/admin-app.js');expect(p.scripts.preview).toContain('auth,firestore');expect(a).toContain('connectFirestoreEmulator');expect(ad).toContain('connectAuthEmulator');});
});


describe('Mission 3 V15.5 requested refinements',()=>{
 it('restores all three distinct task views',()=>{
  const h=read('index.html'),a=read('js/app.js');
  for(const view of ['all','project','person']) expect(h).toContain(`data-task-view="${view}"`);
  expect(a).toContain('selectedTaskView === "project" || selectedTaskView === "person"');
  expect(a.replace(/\s/g,'')).toContain('selectedTaskView=button.dataset.taskView');
 });
 it('removes Overview navigation and adds Team Members between Logistics and Admin',()=>{
  const h=read('index.html');
  expect(h).not.toContain('data-page-view="overview"');
  expect(h).toContain('data-page-view="team-members"');
  expect(h.indexOf('data-page-view="logistics"')).toBeLessThan(h.indexOf('data-page-view="team-members"'));
  expect(h.indexOf('data-page-view="team-members"')).toBeLessThan(h.indexOf('href="admin/"'));
 });
 it('keeps the Team Members section inside its own page',()=>{
  const h=read('index.html'),p=read('js/services/public-data.js');
  expect(h).toContain('id="team-members"');
  expect(p).toContain("$('#teamMembersContent')");
 });
 it('places arrival and departure flight records on Day 1 and Day 4',()=>{
  const p=read('js/services/public-data.js');
  expect(p).toContain("activeTab === '1' ? renderTravelMovement('arrival')");
  expect(p).toContain("activeTab === '4' ? renderTravelMovement('departure')");
  expect(p).toContain("watch('flights',records=>{renderFlights(records);renderSchedule(currentScheduleRecords);},false)");
 });
});
