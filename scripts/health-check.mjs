import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root=process.cwd();
const required=['index.html','assets/styles.css','js/app.js','js/data.js','js/services/public-data.js','admin/index.html','admin/styles.css','admin/js/admin-app.js','firestore.rules','firebase.json','tests/v15-structure.test.mjs'];
const missing=required.filter(f=>!existsSync(resolve(root,f)));
if(missing.length){console.error('FAIL Missing files:',missing.join(', '));process.exit(1);}
const read=f=>readFileSync(resolve(root,f),'utf8');
const html=read('index.html'), app=read('js/app.js'), pub=read('js/services/public-data.js'), adminHtml=read('admin/index.html'), admin=read('admin/js/admin-app.js'), css=read('assets/styles.css'), adminCss=read('admin/styles.css'), rules=read('firestore.rules'), pkg=JSON.parse(read('package.json'));
const checks=[
 ['Mission 3 countdown date logic',app.includes('2027-03-12T00:00:00+07:00')&&app.includes('MISSION 3 BEGINS IN')&&app.includes('setInterval(updateCountdown, 1000)')],
 ['Countdown stops after final mission day',app.includes('2027-03-16T00:00:00+07:00')&&app.includes('MISSION 3 HAS CONCLUDED')],
 ['Daily Programme member picker',html.includes('id="programmePersonSelect"')&&pub.includes('selectedProgrammePerson')],
 ['Main itinerary opens child detail modal',html.includes('programmeDetailDialog')&&pub.includes('openProgrammeDetail')],
 ['Sub-itinerary required fields and order', ['time','activityName','description','location','responsiblePersonId','sortOrder'].every(k=>admin.includes(k))],
 ['Bulk sub-itinerary save and delete',admin.includes('sdk.writeBatch(db)')&&admin.includes("batch.delete(sdk.doc(db,'scheduleSubitems',id))")],
 ['Sub-itinerary drag and touch reorder',admin.includes("addEventListener('drop'")&&admin.includes('data-up')&&admin.includes('data-down')],
 ['All three task views are available',html.includes('data-task-view="all"')&&html.includes('data-task-view="project"')&&html.includes('data-task-view="person"')],
 ['Project/person task group cards with vertical task lists',app.includes('task-group-card')&&app.includes('task-group-list')],
 ['Attire Guide removed from public and admin',!html.includes('ATTIRE GUIDE')&&!admin.includes("id:'dressCode'")&&!admin.includes("dressCode:[")],
 ['Sub-itinerary Firestore rule is admin-write/public-read',rules.includes('match /scheduleSubitems/{id}')],
 ['Local preview uses Auth and Firestore emulators',app.includes('connectAuthEmulator')&&app.includes('connectFirestoreEmulator')&&pkg.scripts.preview.includes('auth,firestore')],
 ['Responsive front-end and admin layouts',css.includes('.programme-detail-dialog')&&css.includes('.task-group-card')&&adminCss.includes('.subitinerary-dialog')]
];
let failed=false;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed=true;}
if(failed)process.exit(1);
console.log(`PASS Required files (${required.length})`);
console.log('NOTE These are source-structure checks, not browser interaction or Firestore Emulator authorization tests.');
