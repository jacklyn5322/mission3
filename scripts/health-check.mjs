import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = process.cwd();
const required = [
  'index.html','assets/styles.css','js/app.js','js/data.js',
  'js/services/public-data.js','admin/index.html','admin/js/admin-app.js',
  'firestore.rules','firebase.json','tests/v15-structure.test.mjs'
];
const missing = required.filter(file => !existsSync(resolve(root,file)));
if (missing.length) { console.error('FAIL Missing files:', missing.join(', ')); process.exit(1); }
const html=readFileSync(resolve(root,'index.html'),'utf8');
const admin=readFileSync(resolve(root,'admin/js/admin-app.js'),'utf8');
const rules=readFileSync(resolve(root,'firestore.rules'),'utf8');
const checks = [
  ['Navigation views', ['overview','schedule','tasks','travel','accommodation','logistics'].every(id=>html.includes(`data-page-view="${id}"`))],
  ['Removed public sections', !/id="(announcements|personal-checklist|contingencies|transportation)"/i.test(html)],
  ['Removed admin collections', !/id:'(announcements|transportation|contingencies)'/.test(admin)],
  ['Removed obsolete Firestore access', !/match \/(announcements|transportation|contingencies|personalChecklists)\//.test(rules)],
  ['Programme attire choices', ['Business Suit','APDC Pink Polo Shirt','Team Polo Shirt','Team Party Outfit','Casual Attire'].every(x=>admin.includes(x))],
  ['Nested programme flow field', admin.includes("F('flow','活動流程（每行一個步驟）'")]
];
let failed=false;
for (const [label,ok] of checks) { console.log(`${ok?'PASS':'FAIL'} ${label}`); if(!ok)failed=true; }
if(failed)process.exit(1);
console.log(`PASS Required files (${required.length})`);
console.log('NOTE Firestore authorization behavior still requires Emulator-based rules tests; this check does not write to production.');
