import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url),'utf8');
describe('Mission 3 V15.3 requested changes',()=>{
  it('includes countdown and Daily Programme person selection',()=>{const html=read('index.html');expect(html).toContain('id="missionCountdown"');expect(html).toContain('id="programmePersonSelect"');expect(html).not.toContain('taskHighlightPerson');});
  it('opens sub-itinerary details from main activities',()=>{const pub=read('js/services/public-data.js');expect(pub).toContain('data-open-subitems');expect(pub).toContain("watch('scheduleSubItems'");expect(pub).toContain('sortOrder');});
  it('supports bulk sub-itinerary administration with individual owners and ordering',()=>{const admin=read('admin/js/admin-app.js');for(const x of ['openSubItineraryManager','addSubitemButton','responsibleMemberId','saveSubItineraryManager','data-move','writeBatch'])expect(admin).toContain(x);});
  it('removes Attire Guide from public, admin, and rules',()=>{const html=read('index.html'),admin=read('admin/js/admin-app.js'),rules=read('firestore.rules'),pub=read('js/services/public-data.js');expect(html).not.toContain('id="dress-code"');expect(html).not.toContain('ATTIRE GUIDE');expect(admin).not.toContain("id:'dressCode'");expect(rules).not.toContain('match /dressCode/');expect(pub).not.toContain("watch('dressCode'");});
  it('groups Team Tasks by project and person into responsive cards',()=>{const app=read('js/app.js'),css=read('assets/styles.css');expect(app).toContain('task-group-card');expect(css).toContain('.task-group-card');expect(css).toContain('repeat(auto-fit,minmax');});
  it('keeps existing progress writes and admin/public rules for sub-itineraries',()=>{const app=read('js/app.js'),rules=read('firestore.rules');expect(app).toContain('taskProgress');expect(rules).toContain('match /scheduleSubItems/{id}');expect(rules).toContain('allow write: if isAdmin()');});
});
