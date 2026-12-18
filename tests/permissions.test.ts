import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canReadArticle, canSupervise, hasPermission} from '../lib/permissions.ts';
import type {Profile, ArticleAccess} from '../lib/permissions.ts';
const employee: Profile = {id:'demo',role:'employee',permissions:['kb.manage','employees.manage'],groups:['operations'],teamIds:[],active:true};
const restricted: ArticleAccess = {status:'published',visibility:'restricted',roles:[],groups:['finance']};
test('admin permission does not confer manager or restricted article access',()=>{assert.equal(canSupervise(employee,'ops'),false);assert.equal(canReadArticle(employee,restricted),false);assert.equal(hasPermission(employee,'kb.manage'),true);});
test('only published authorized articles are readable',()=>{assert.equal(canReadArticle(employee,{...restricted,groups:['operations']}),true);for(const status of ['draft','review','archived'] as const) assert.equal(canReadArticle(employee,{...restricted,groups:['operations'],status}),false);});
test('manager scope is bounded and inactive access denied',()=>{const manager:Profile={...employee,role:'manager',teamIds:['ops']};assert.equal(canSupervise(manager,'ops'),true);assert.equal(canSupervise(manager,'finance'),false);assert.equal(canReadArticle({...employee,active:false},{...restricted,visibility:'company'}),false);assert.equal(hasPermission({...employee,active:false},'kb.manage'),false);});

test('manager inherits employee-facing article eligibility',()=>{assert.equal(canReadArticle({...employee,role:'manager'},{...restricted,roles:['employee']}),true);});
