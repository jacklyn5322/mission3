import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root=process.cwd();
const required=['index.html','assets/styles.css','js/app.js','js/data.js','js/services/public-data.js','admin/index.html','admin/js/admin-app.js','firestore.rules','firebase.json','tests/v15-structure.test.mjs'];
const missing=required.filter(file=>!existsSync(resolve(root,file)));if(missing.length){console.error('FAIL Missing files:',missing.join(', '));process.exit(1);}
const html=readFileSync(resolve(root,'index.html'),'utf8'),admin=readFileSync(resolve(root,'admin/js/admin-app.js'),'utf8'),rules=readFileSync(resolve(root,'firestore.rules'),'utf8'),pub=readFileSync(resolve(root,'js/services/public-data.js'),'utf8'),app=readFileSync(resolve(root,'js/app.js'),'utf8');
const checks=[
 ['Navigation views',['overview','schedule','tasks','travel','accommodation','logistics'].every(id=>html.includes(`data-page-view="${id}"`))],
 ['Mission countdown and personal programme picker',html.includes('id="missionCountdown"')&&html.includes('id="programmePersonSelect"')],
 ['Sub-itinerary public rendering',pub.includes("watch('scheduleSubItems'")&&pub.includes('data-open-subitems')],
 ['Bulk sub-itinerary editor',admin.includes('openSubItineraryManager')&&admin.includes('saveSubItineraryManager')&&admin.includes('responsibleMemberId')&&admin.includes('writeBatch')],
 ['Sub-itinerary Firestore access',rules.includes('match /scheduleSubItems/{id}')&&rules.includes('allow write: if isAdmin()')],
 ['Attire Guide removed',!html.includes('id="dress-code"')&&!admin.includes("id:'dressCode'")&&!rules.includes('match /dressCode/')&&!pub.includes("watch('dressCode'")],
 ['Team task grouping',app.includes('task-group-card')&&readFileSync(resolve(root,'assets/styles.css'),'utf8').includes('.task-group-card')]
];let failed=false;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed=true;}if(failed)process.exit(1);console.log(`PASS Required files (${required.length})`);console.log('NOTE Firestore authorization behavior still requires Emulator-based rules tests; no production data was written.');
