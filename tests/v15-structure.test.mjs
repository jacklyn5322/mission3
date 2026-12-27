import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url),'utf8');
describe('Mission 3 V15.1 requested changes',()=>{
  it('provides page navigation and removes the four requested sections',()=>{
    const html=read('index.html');
    for(const id of ['overview','schedule','tasks','travel','accommodation','logistics']) expect(html).toContain(`data-page-view="${id}"`);
    for(const id of ['announcements','personal-checklist','contingencies','transportation']) expect(html).not.toMatch(new RegExp(`id=["']${id}["']`,'i'));
  });
  it('keeps nested flow and all five attire options in admin schedule form',()=>{
    const admin=read('admin/js/admin-app.js');
    expect(admin).toContain("F('flow','活動流程（每行一個步驟）'");
    for(const option of ['Business Suit','APDC Pink Polo Shirt','Team Polo Shirt','Team Party Outfit','Casual Attire']) expect(admin).toContain(option);
  });
  it('removes retired collections and personal checklist from Firestore rules',()=>{
    const rules=read('firestore.rules');
    for(const collection of ['announcements','transportation','contingencies','personalChecklists']) expect(rules).not.toContain(`match /${collection}/`);
    expect(rules).toContain('match /taskProgress/{taskId}');
  });
  it('uses a compact Team Tasks list layout',()=>{
    const css=read('assets/styles.css');
    expect(css).toContain('#tasks .task-card{display:grid');
    expect(css).toContain('#tasks .task-grid,#tasks .task-grid-inner{display:grid;grid-template-columns:1fr');
  });
});
